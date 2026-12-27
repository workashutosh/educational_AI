"""Courses API: teachers draft/edit/publish, students follow a lesson path."""
from __future__ import annotations

from django.db import transaction
from django.db.models import Count, Q, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from config.queue import enqueue
from ingestion.api_utils import accessible_buckets, bucket_for, bucket_students, display_name, is_staff
from ingestion.permissions import IsSchoolMember, IsStaffMember

from .models import Course, CourseCompletion, Lesson, LessonCard, LessonProgress, LessonQuestion
from .serializers import (
    CourseCreateSerializer,
    CourseUpdateSerializer,
    LessonCheckSerializer,
    LessonCompleteSerializer,
    LessonUpdateSerializer,
)
from .services import CourseError, complete_lesson, done_lesson_ids, learner_stats, publish, unlocked_ids
from .tasks import generate_course_task


def _visible(member):
    qs = Course.objects.filter(bucket__in=accessible_buckets(member)).select_related("bucket")
    if not is_staff(member):
        qs = qs.filter(status=Course.STATUS_PUBLISHED)
    return qs


def _course_for(member, pk, *, edit: bool = False) -> Course:
    course = get_object_or_404(_visible(member), pk=pk)
    if edit and not is_staff(member):
        raise PermissionDenied("Only teachers can change courses.")
    return course


def _lesson_for(course: Course, lesson_id) -> Lesson:
    return get_object_or_404(Lesson.objects.prefetch_related("questions", "cards"), pk=lesson_id, course=course)


def _course_row(course: Course, member, *, lesson_count: int, done: int = 0, xp: int = 0, completed: bool = False) -> dict:
    row = {
        "id": course.id,
        "title": course.title,
        "description": course.description,
        "bucket": {"id": course.bucket_id, "name": course.bucket.name},
        "status": course.status,
        "style": course.style,
        "kind": course.kind,
        "exam_date": course.exam_date,
        "days_to_exam": (course.exam_date - timezone.localdate()).days if course.exam_date else None,
        "show_leaderboard": course.show_leaderboard,
        "locked_path": course.locked_path,
        "lesson_count": lesson_count,
        "created_at": course.created_at,
        "published_at": course.published_at,
    }
    if is_staff(member):
        row.update(
            prompt=course.prompt,
            progress_message=course.progress_message,
            error_message=course.error_message,
        )
    else:
        row.update(lessons_done=done, xp_earned=xp, completed=completed)
    return row


def _lesson_payload(lesson: Lesson, *, staff: bool) -> dict:
    questions = []
    for q in lesson.questions.all():
        item = {"id": q.id, "prompt": q.prompt, "options": q.options}
        if staff:
            item.update(correct_index=q.correct_index, explanation=q.explanation)
        questions.append(item)
    return {
        "id": lesson.id,
        "order": lesson.order,
        "title": lesson.title,
        "explanation": lesson.explanation,
        "key_points": lesson.key_points,
        "sources": lesson.sources,
        "xp": lesson.xp,
        "questions": questions,
        "cards": [{"id": c.id, "front": c.front, "back": c.back} for c in lesson.cards.all()],
    }


def _require_unlocked(member, course: Course, lesson: Lesson) -> None:
    if is_staff(member):
        return
    lessons = list(course.lessons.all())
    if lesson.id not in unlocked_ids(course, lessons, done_lesson_ids(member, course)):
        raise PermissionDenied("Finish the earlier lessons first.")


class CourseListCreateView(APIView):
    permission_classes = [IsSchoolMember]

    @extend_schema(parameters=[OpenApiParameter("bucket_id", int)])
    def get(self, request):
        member = request.member
        qs = _visible(member).annotate(n_lessons=Count("lessons"))
        if request.query_params.get("bucket_id"):
            qs = qs.filter(bucket_id=request.query_params["bucket_id"])
        courses = list(qs[:200])
        if is_staff(member):
            return Response([_course_row(c, member, lesson_count=c.n_lessons) for c in courses])

        ids = [c.id for c in courses]
        done = dict(
            LessonProgress.objects.filter(member=member, lesson__course_id__in=ids)
            .values_list("lesson__course_id")
            .annotate(n=Count("id"))
        )
        xp: dict[int, int] = {}
        for cid, earned in LessonProgress.objects.filter(member=member, lesson__course_id__in=ids).values_list(
            "lesson__course_id", "xp_earned"
        ):
            xp[cid] = xp.get(cid, 0) + earned
        completed = set(CourseCompletion.objects.filter(member=member, course_id__in=ids).values_list("course_id", flat=True))
        return Response(
            [
                _course_row(
                    c, member, lesson_count=c.n_lessons, done=done.get(c.id, 0), xp=xp.get(c.id, 0), completed=c.id in completed
                )
                for c in courses
            ]
        )

    @extend_schema(request=CourseCreateSerializer)
    def post(self, request):
        member = request.member
        if not is_staff(member):
            raise PermissionDenied("Only teachers can create courses.")
        ser = CourseCreateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        vd = ser.validated_data
        bucket = bucket_for(member, vd["bucket_id"])
        course = Course.objects.create(
            school=bucket.school,
            bucket=bucket,
            created_by=member,
            title=vd["title"].strip(),
            prompt=vd["prompt"].strip(),
            lesson_count=vd["lesson_count"],
            locked_path=vd["locked_path"],
            style=vd["style"],
            kind=vd["kind"],
            exam_date=vd["exam_date"],
            show_leaderboard=vd["show_leaderboard"],
            progress_message="Queued…",
        )
        enqueue(generate_course_task, course.id)
        return Response(_course_row(course, member, lesson_count=0), status=status.HTTP_201_CREATED)


class LearnerStatsView(APIView):
    permission_classes = [IsSchoolMember]

    def get(self, request):
        return Response(learner_stats(request.member))


class CourseDetailView(APIView):
    permission_classes = [IsSchoolMember]

    def get(self, request, pk):
        member = request.member
        course = _course_for(member, pk)
        lessons = list(course.lessons.prefetch_related("questions", "cards"))
        staff = is_staff(member)
        data = _course_row(course, member, lesson_count=len(lessons))
        if staff:
            data["lessons"] = [_lesson_payload(l, staff=True) for l in lessons]
            return Response(data)

        progress = {
            p.lesson_id: p
            for p in LessonProgress.objects.filter(member=member, lesson__course=course)
        }
        unlocked = unlocked_ids(course, lessons, set(progress))
        data["lessons"] = [
            {
                "id": l.id,
                "order": l.order,
                "title": l.title,
                "xp": l.xp,
                "question_count": len(l.questions.all()),
                "unlocked": l.id in unlocked,
                "done": l.id in progress,
                "correct": progress[l.id].correct if l.id in progress else None,
                "total": progress[l.id].total if l.id in progress else None,
                "xp_earned": progress[l.id].xp_earned if l.id in progress else 0,
            }
            for l in lessons
        ]
        data.update(
            lessons_done=len(progress),
            xp_earned=sum(p.xp_earned for p in progress.values()),
            completed=CourseCompletion.objects.filter(member=member, course=course).exists(),
        )
        return Response(data)

    @extend_schema(request=CourseUpdateSerializer)
    def patch(self, request, pk):
        course = _course_for(request.member, pk, edit=True)
        ser = CourseUpdateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        for field, value in ser.validated_data.items():
            setattr(course, field, value.strip() if isinstance(value, str) else value)
        course.save()
        return Response(_course_row(course, request.member, lesson_count=course.lessons.count()))

    def delete(self, request, pk):
        _course_for(request.member, pk, edit=True).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CoursePublishView(APIView):
    permission_classes = [IsStaffMember]

    def post(self, request, pk):
        course = _course_for(request.member, pk, edit=True)
        if course.status == Course.STATUS_GENERATING:
            return Response({"detail": "The course is still being written."}, status=status.HTTP_409_CONFLICT)
        try:
            publish(course)
        except CourseError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(_course_row(course, request.member, lesson_count=course.lessons.count()))


class CourseUnpublishView(APIView):
    permission_classes = [IsStaffMember]

    def post(self, request, pk):
        course = _course_for(request.member, pk, edit=True)
        if course.status == Course.STATUS_PUBLISHED:
            course.status = Course.STATUS_DRAFT
            course.save(update_fields=["status", "updated_at"])
        return Response(_course_row(course, request.member, lesson_count=course.lessons.count()))


class CourseRegenerateView(APIView):
    """POST — rewrite all lessons (e.g. after a failure or new notes)."""

    permission_classes = [IsStaffMember]

    def post(self, request, pk):
        course = _course_for(request.member, pk, edit=True)
        if course.status == Course.STATUS_GENERATING:
            return Response({"detail": "The course is already being written."}, status=status.HTTP_409_CONFLICT)
        course.status = Course.STATUS_GENERATING
        course.error_message = ""
        course.progress_message = "Queued…"
        course.save(update_fields=["status", "error_message", "progress_message", "updated_at"])
        enqueue(generate_course_task, course.id)
        return Response(_course_row(course, request.member, lesson_count=0), status=status.HTTP_202_ACCEPTED)


class CourseProgressView(APIView):
    """GET — teacher roster: how far each student has got."""

    permission_classes = [IsStaffMember]

    def get(self, request, pk):
        course = _course_for(request.member, pk, edit=True)
        total = course.lessons.count()
        students = bucket_students(course.bucket).annotate(
            done=Count("lesson_progress", filter=Q(lesson_progress__lesson__course=course))
        )
        rows = sorted(
            (
                {"student_id": s.id, "name": display_name(s), "lessons_done": s.done, "completed": total > 0 and s.done >= total}
                for s in students
            ),
            key=lambda r: (-r["lessons_done"], r["name"].lower()),
        )
        return Response({"lesson_count": total, "students": rows})


class CourseLeaderboardView(APIView):
    """GET — XP ranking for one course. Students see ranks only (their own row named)."""

    permission_classes = [IsSchoolMember]

    def get(self, request, pk):
        member = request.member
        course = _course_for(member, pk)
        staff = is_staff(member)
        if not staff and not course.show_leaderboard:
            raise PermissionDenied("The leaderboard is off for this course.")
        rows = list(
            LessonProgress.objects.filter(lesson__course=course, member__is_active=True)
            .values("member_id")
            .annotate(xp=Sum("xp_earned"), lessons=Count("id"))
            .order_by("-xp", "-lessons", "member_id")[:50]
        )
        names = {}
        if staff:
            names = {
                m.id: display_name(m)
                for m in course.bucket.school.memberships.filter(id__in=[r["member_id"] for r in rows]).select_related("user")
            }
        out, mine = [], None
        for i, r in enumerate(rows, start=1):
            is_you = r["member_id"] == member.id
            row = {
                "rank": i,
                "xp": r["xp"] or 0,
                "lessons_done": r["lessons"],
                "is_you": is_you,
                "display_name": names.get(r["member_id"]) if staff else ("You" if is_you else f"#{i}"),
            }
            out.append(row)
            if is_you:
                mine = row
        return Response({"enabled": course.show_leaderboard, "rows": out[:10], "you": mine})


class LessonDetailView(APIView):
    permission_classes = [IsSchoolMember]

    def get(self, request, pk, lesson_id):
        member = request.member
        course = _course_for(member, pk)
        lesson = _lesson_for(course, lesson_id)
        _require_unlocked(member, course, lesson)
        return Response(_lesson_payload(lesson, staff=is_staff(member)))

    @extend_schema(request=LessonUpdateSerializer)
    def patch(self, request, pk, lesson_id):
        course = _course_for(request.member, pk, edit=True)
        lesson = _lesson_for(course, lesson_id)
        ser = LessonUpdateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        vd = ser.validated_data
        with transaction.atomic():
            for field in ("title", "explanation", "key_points"):
                if field in vd:
                    setattr(lesson, field, vd[field])
            lesson.save()
            if "questions" in vd:
                lesson.questions.all().delete()
                LessonQuestion.objects.bulk_create(
                    [LessonQuestion(lesson=lesson, order=i, **q) for i, q in enumerate(vd["questions"])]
                )
            if "cards" in vd:
                lesson.cards.all().delete()
                LessonCard.objects.bulk_create(
                    [LessonCard(lesson=lesson, order=i, **c) for i, c in enumerate(vd["cards"])]
                )
        return Response(_lesson_payload(_lesson_for(course, lesson.id), staff=True))

    def delete(self, request, pk, lesson_id):
        course = _course_for(request.member, pk, edit=True)
        _lesson_for(course, lesson_id).delete()
        for i, lesson in enumerate(course.lessons.all()):
            if lesson.order != i:
                Lesson.objects.filter(pk=lesson.pk).update(order=i)
        return Response(status=status.HTTP_204_NO_CONTENT)


class LessonCheckView(APIView):
    """POST — instant feedback on one answer while the student works."""

    permission_classes = [IsSchoolMember]

    @extend_schema(request=LessonCheckSerializer)
    def post(self, request, pk, lesson_id):
        member = request.member
        course = _course_for(member, pk)
        lesson = _lesson_for(course, lesson_id)
        _require_unlocked(member, course, lesson)
        ser = LessonCheckSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        q = get_object_or_404(LessonQuestion, pk=ser.validated_data["question_id"], lesson=lesson)
        return Response(
            {
                "correct": ser.validated_data["choice"] == q.correct_index,
                "correct_index": q.correct_index,
                "explanation": q.explanation,
            }
        )


class LessonCompleteView(APIView):
    permission_classes = [IsSchoolMember]

    @extend_schema(request=LessonCompleteSerializer)
    def post(self, request, pk, lesson_id):
        member = request.member
        if is_staff(member):
            return Response({"detail": "Only students earn progress. Use preview to try lessons."}, status=status.HTTP_400_BAD_REQUEST)
        course = _course_for(member, pk)
        lesson = _lesson_for(course, lesson_id)
        _require_unlocked(member, course, lesson)
        ser = LessonCompleteSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        result = complete_lesson(member, lesson, ser.validated_data["answers"])
        lessons = list(course.lessons.all())
        idx = next((i for i, l in enumerate(lessons) if l.id == lesson.id), -1)
        result["next_lesson_id"] = lessons[idx + 1].id if 0 <= idx < len(lessons) - 1 else None
        return Response(result)
