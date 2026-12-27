from unittest import mock

from django.test import TestCase

from engagement.models import StudentStreak
from ingestion.testing import client_for, grant, make_bucket, make_member, make_school

from .models import Course, CourseCompletion, Lesson, LessonProgress, LessonQuestion

NODES = [{"chunk_id": None, "document_id": 1, "section_title": "Partnership", "page_ref": "page 1", "text": "A partnership is ..."}]
OUTLINE = {
    "title": "Partnership basics",
    "description": "Learn how partnerships work.",
    "lessons": [{"title": "What is a partnership", "focus": "definition"}, {"title": "The deed", "focus": "deed"}],
}


def lesson_json(n_questions=4):
    return {
        "explanation": "A partnership is an agreement to share profits.",
        "key_points": ["Agreement", "Profit sharing", "Mutual agency"],
        "questions": [
            {"prompt": f"Q{i}?", "options": ["a", "b", "c", "d"], "correct_index": i % 4, "explanation": "because"}
            for i in range(n_questions)
        ],
        "cards": [{"front": "Partner", "back": "Member of a firm"}, {"front": "Partner", "back": "dup"}],
    }


class CourseGenerationTests(TestCase):
    def setUp(self):
        self.school = make_school()
        self.bucket = make_bucket(self.school)
        self.teacher = make_member(self.school, "teacher")
        self.student = make_member(self.school, "student")
        for m in (self.teacher, self.student):
            grant(m, self.bucket)

    @mock.patch("courses.services.retrieve", return_value=NODES)
    @mock.patch("courses.services.llm_json")
    def test_teacher_generates_edits_and_publishes(self, llm, _retrieve):
        llm.side_effect = [OUTLINE, lesson_json(), {"questions": []}, lesson_json(3)]
        tc = client_for(self.teacher)
        res = tc.post(
            "/api/courses/",
            {"bucket_id": self.bucket.id, "prompt": "Partnership", "lesson_count": 2, "style": "minimal", "locked_path": False},
            format="json",
        )
        self.assertEqual(res.status_code, 201, res.content)
        course = Course.objects.get(pk=res.json()["id"])
        self.assertEqual((course.status, course.title, course.style), ("draft", "Partnership basics", "minimal"))
        lessons = list(course.lessons.all())
        self.assertEqual([l.title for l in lessons], ["What is a partnership", "The deed"])
        self.assertEqual(lessons[0].questions.count(), 4)
        self.assertEqual(lessons[0].cards.count(), 1)  # duplicate card dropped
        self.assertEqual(lessons[1].questions.count(), 3)  # retried after an empty answer

        # Drafts are invisible to students.
        sc = client_for(self.student)
        self.assertEqual(sc.get("/api/courses/").json(), [])
        self.assertEqual(sc.get(f"/api/courses/{course.id}/").status_code, 404)

        edit = tc.patch(
            f"/api/courses/{course.id}/lessons/{lessons[1].id}/",
            {"title": "Deed", "questions": [{"prompt": "Ratio?", "options": ["x", "y"], "correct_index": 1}]},
            format="json",
        )
        self.assertEqual(edit.status_code, 200, edit.content)
        self.assertEqual(edit.json()["questions"][0]["correct_index"], 1)
        bad = tc.patch(
            f"/api/courses/{course.id}/lessons/{lessons[1].id}/",
            {"questions": [{"prompt": "?", "options": ["x", "y"], "correct_index": 5}]},
            format="json",
        )
        self.assertEqual(bad.status_code, 400)

        self.assertEqual(tc.post(f"/api/courses/{course.id}/publish/").status_code, 200)
        self.assertEqual(len(sc.get("/api/courses/").json()), 1)
        self.assertEqual(sc.post(f"/api/courses/{course.id}/publish/").status_code, 403)

    @mock.patch("courses.services.retrieve", return_value=[])
    def test_no_notes_fails_with_message(self, _retrieve):
        res = client_for(self.teacher).post("/api/courses/", {"bucket_id": self.bucket.id}, format="json")
        course = Course.objects.get(pk=res.json()["id"])
        self.assertEqual(course.status, "failed")
        self.assertIn("no indexed notes", course.error_message)

    def test_students_cannot_create(self):
        res = client_for(self.student).post("/api/courses/", {"bucket_id": self.bucket.id}, format="json")
        self.assertEqual(res.status_code, 403)


class CourseProgressTests(TestCase):
    def setUp(self):
        self.school = make_school()
        self.bucket = make_bucket(self.school)
        self.teacher = make_member(self.school, "teacher")
        self.student = make_member(self.school, "student")
        self.outsider = make_member(self.school, "student")
        for m in (self.teacher, self.student):
            grant(m, self.bucket)
        self.course = Course.objects.create(
            school=self.school, bucket=self.bucket, title="C", status=Course.STATUS_PUBLISHED, locked_path=True
        )
        self.lessons = []
        for i in range(2):
            lesson = Lesson.objects.create(course=self.course, order=i, title=f"L{i}", explanation="e", xp=10)
            for j in range(2):
                LessonQuestion.objects.create(lesson=lesson, order=j, prompt="?", options=["a", "b"], correct_index=1)
            self.lessons.append(lesson)

    def url(self, lesson, action=""):
        return f"/api/courses/{self.course.id}/lessons/{lesson.id}/{action}"

    def test_locked_path_xp_streak_and_badge(self):
        sc = client_for(self.student)
        detail = sc.get(f"/api/courses/{self.course.id}/").json()
        self.assertEqual([l["unlocked"] for l in detail["lessons"]], [True, False])
        self.assertNotIn("correct_index", sc.get(self.url(self.lessons[0])).json()["questions"][0])
        self.assertEqual(sc.get(self.url(self.lessons[1])).status_code, 403)
        self.assertEqual(sc.post(self.url(self.lessons[1], "complete/"), {"answers": {}}, format="json").status_code, 403)

        q0, q1 = self.lessons[0].questions.all()
        check = sc.post(self.url(self.lessons[0], "check/"), {"question_id": q0.id, "choice": 0}, format="json").json()
        self.assertEqual((check["correct"], check["correct_index"]), (False, 1))

        # 1/2 correct → half XP for finishing + quarter for accuracy = 8 (rounded).
        res = sc.post(self.url(self.lessons[0], "complete/"), {"answers": {str(q0.id): 1, str(q1.id): 0}}, format="json").json()
        self.assertEqual((res["correct"], res["xp_earned"], res["xp_gained"], res["course_completed"]), (1, 8, 8, False))
        self.assertEqual(res["next_lesson_id"], self.lessons[1].id)
        self.assertEqual(StudentStreak.objects.get(member=self.student).current_streak, 1)

        # Retrying with a better score only adds the difference.
        res = sc.post(self.url(self.lessons[0], "complete/"), {"answers": {str(q0.id): 1, str(q1.id): 1}}, format="json").json()
        self.assertEqual((res["xp_earned"], res["xp_gained"], res["first_completion"]), (10, 2, False))
        self.assertEqual(LessonProgress.objects.get(member=self.student, lesson=self.lessons[0]).attempts, 2)

        ids = [q.id for q in self.lessons[1].questions.all()]
        res = sc.post(self.url(self.lessons[1], "complete/"), {"answers": {str(i): 1 for i in ids}}, format="json").json()
        self.assertTrue(res["course_completed"])
        self.assertIsNone(res["next_lesson_id"])
        self.assertEqual(res["stats"]["total_xp"], 20)
        self.assertEqual(res["stats"]["badges"], 1)
        self.assertTrue(CourseCompletion.objects.filter(member=self.student, course=self.course).exists())

        listing = sc.get("/api/courses/").json()[0]
        self.assertEqual((listing["lessons_done"], listing["xp_earned"], listing["completed"]), (2, 20, True))
        roster = client_for(self.teacher).get(f"/api/courses/{self.course.id}/progress/").json()
        self.assertEqual(roster["students"][0]["completed"], True)

    def test_open_path_and_access(self):
        self.course.locked_path = False
        self.course.save()
        sc = client_for(self.student)
        self.assertEqual([l["unlocked"] for l in sc.get(f"/api/courses/{self.course.id}/").json()["lessons"]], [True, True])
        self.assertEqual(client_for(self.outsider).get(f"/api/courses/{self.course.id}/").status_code, 404)
        self.assertEqual(
            client_for(self.teacher).post(self.url(self.lessons[0], "complete/"), {"answers": {}}, format="json").status_code, 400
        )


class LeaderboardAndPrepKitTests(TestCase):
    def setUp(self):
        self.school = make_school()
        self.bucket = make_bucket(self.school)
        self.teacher = make_member(self.school, "teacher")
        self.a = make_member(self.school, "student")
        self.b = make_member(self.school, "student")
        for m in (self.teacher, self.a, self.b):
            grant(m, self.bucket)
        self.course = Course.objects.create(school=self.school, bucket=self.bucket, title="C", status=Course.STATUS_PUBLISHED)
        self.lesson = Lesson.objects.create(course=self.course, order=0, title="L", explanation="e", xp=10)
        LessonProgress.objects.create(lesson=self.lesson, member=self.a, correct=1, total=2, xp_earned=8)
        LessonProgress.objects.create(lesson=self.lesson, member=self.b, correct=2, total=2, xp_earned=10)

    def test_leaderboard_is_opt_in_and_hides_names_from_students(self):
        url = f"/api/courses/{self.course.id}/leaderboard/"
        self.assertEqual(client_for(self.a).get(url).status_code, 403)
        self.course.show_leaderboard = True
        self.course.save()
        data = client_for(self.a).get(url).json()
        self.assertEqual([(r["rank"], r["display_name"], r["xp"]) for r in data["rows"]], [(1, "#1", 10), (2, "You", 8)])
        self.assertEqual(data["you"]["rank"], 2)
        staff = client_for(self.teacher).get(url).json()
        self.assertEqual(staff["rows"][0]["display_name"], self.b.user.username)

    @mock.patch("courses.services.retrieve", return_value=NODES)
    @mock.patch("courses.services.llm_json")
    def test_prep_kit_prompts_and_countdown(self, llm, _retrieve):
        import datetime

        from django.utils import timezone

        llm.side_effect = [OUTLINE, lesson_json(), lesson_json()]
        exam = timezone.localdate() + datetime.timedelta(days=9)
        res = client_for(self.teacher).post(
            "/api/courses/",
            {"bucket_id": self.bucket.id, "kind": "prep_kit", "exam_date": exam.isoformat(), "lesson_count": 2},
            format="json",
        )
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual((res.json()["kind"], res.json()["days_to_exam"]), ("prep_kit", 9))
        outline_prompt = llm.call_args_list[0].args[1]
        lesson_prompt = llm.call_args_list[1].args[1]
        self.assertIn("exam prep kit", outline_prompt)
        self.assertIn("exam-style questions", lesson_prompt)
