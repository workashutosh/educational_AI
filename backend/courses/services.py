"""
Course generation (AI drafts lessons from a bucket's notes) and student
progress (grading, XP, streaks, completion badges).
"""
from __future__ import annotations

import logging
import re

from django.db import transaction
from django.db.models import Sum
from django.utils import timezone

from billing.services.usage import AIQuotaExceeded
from ingestion.models import Document, SchoolMembership
from ingestion.services.llm_errors import LLMProviderError
from ingestion.services.llm_json import LLMJSONError, llm_json
from rag_harness.context_builder import build_context
from rag_harness.retriever import retrieve

from .models import Course, CourseCompletion, Lesson, LessonCard, LessonProgress, LessonQuestion

logger = logging.getLogger(__name__)

MIN_LESSONS, MAX_LESSONS = 2, 12
QUESTIONS_PER_LESSON = 4
CARDS_PER_LESSON = 3


class CourseError(RuntimeError):
    """User-facing generation problem."""


# ---------------------------------------------------------------------------
# Generation
# ---------------------------------------------------------------------------

_OUTLINE_SYSTEM = (
    "You design short, engaging school courses strictly from the teacher's notes "
    "provided. Return JSON: {\"title\": str, \"description\": str (one friendly "
    "sentence), \"lessons\": [{\"title\": str (max 8 words), \"focus\": str (what "
    "the lesson covers, used to search the notes)}]}. Order lessons from basics to "
    "harder ideas. Use only topics present in the notes. Produce exactly the "
    "requested number of lessons."
)

_LESSON_SYSTEM = (
    "You write one bite-sized lesson for students, strictly from the note excerpts "
    "given. Return JSON: {\"explanation\": str (markdown, 120-200 words, simple "
    "language, one short example; LaTeX with $...$ for maths), \"key_points\": "
    "[3 short strings], \"questions\": [{\"prompt\": str, \"options\": [4 short "
    "strings], \"correct_index\": 0-3, \"explanation\": str (one sentence why)}], "
    "\"cards\": [{\"front\": str (max 15 words), \"back\": str (max 40 words)}]}. "
    f"Exactly {QUESTIONS_PER_LESSON} questions and {CARDS_PER_LESSON} cards. Exactly "
    "one correct option per question; vary which position is correct. Never invent "
    "facts that are not in the excerpts. The lesson is one part of a course: cover "
    "only this lesson's scope, and do not reuse the examples, numbers or questions "
    "of earlier lessons (they are listed for you)."
)


def _set_progress(course: Course, message: str) -> None:
    Course.objects.filter(pk=course.pk).update(progress_message=message[:200])


def _notes(course: Course, query: str, top_k: int) -> list[dict]:
    return retrieve(course.bucket, query=query, top_k=top_k, kinds=[Document.KIND_NOTES])


def _outline(course: Course) -> dict:
    from question_bank.models import Topic

    focus = course.prompt.strip() or f"Key ideas of {course.bucket.name}"
    nodes = _notes(course, focus, 10)
    prep = course.kind == Course.KIND_PREP_KIT
    if not nodes:
        raise CourseError("This AI Bucket has no indexed notes yet. Upload notes first.")
    topics = list(
        Topic.objects.filter(bucket=course.bucket).order_by("order", "name").values_list("name", flat=True)[:60]
    )
    user = (
        f"Note excerpts:\n{build_context(nodes)}\n\n"
        + (f"Topics found in the notes: {', '.join(topics)}\n\n" if topics else "")
        + f"Teacher's request: {focus}\nMake exactly {course.lesson_count} lessons."
        + (
            "\nThis is an exam prep kit: each lesson is a revision unit on the most "
            "exam-relevant ideas, ordered so the most important come first."
            if prep
            else ""
        )
    )
    data = llm_json(_OUTLINE_SYSTEM, user, max_tokens=1500)
    lessons = [
        {"title": str(l.get("title") or "").strip()[:200], "focus": str(l.get("focus") or l.get("title") or "").strip()}
        for l in (data.get("lessons") or [])
        if isinstance(l, dict) and (l.get("title") or l.get("focus"))
    ]
    if not lessons:
        raise CourseError("The AI could not outline a course from these notes. Try a more specific request.")
    data["lessons"] = lessons[: course.lesson_count]
    return data


def _clean_questions(raw_list) -> list[dict]:
    out = []
    for raw in raw_list or []:
        if not isinstance(raw, dict):
            continue
        prompt = str(raw.get("prompt") or "").strip()
        options = [str(o).strip() for o in (raw.get("options") or []) if str(o).strip()]
        try:
            correct = int(raw.get("correct_index"))
        except (TypeError, ValueError):
            continue
        if not prompt or len(options) < 2 or not 0 <= correct < len(options):
            continue
        out.append(
            {
                "prompt": prompt[:2000],
                "options": [o[:500] for o in options[:6]],
                "correct_index": correct,
                "explanation": str(raw.get("explanation") or "").strip()[:1000],
            }
        )
    return out[:QUESTIONS_PER_LESSON]


def _clean_cards(raw_list) -> list[dict]:
    out, seen = [], set()
    for raw in raw_list or []:
        if not isinstance(raw, dict):
            continue
        front, back = str(raw.get("front") or "").strip(), str(raw.get("back") or "").strip()
        key = re.sub(r"\W+", " ", front.lower()).strip()
        if not front or not back or key in seen:
            continue
        seen.add(key)
        out.append({"front": front[:1000], "back": back[:2000]})
    return out[:CARDS_PER_LESSON]


def _sources(nodes: list[dict]) -> list[dict]:
    from ingestion.models import Chunk

    ids = [n["chunk_id"] for n in nodes if n.get("chunk_id")]
    rows = Chunk.objects.filter(pk__in=ids).values(
        "id", "document_id", "document__original_filename", "page_start", "page_end"
    )
    seen, out = set(), []
    for r in sorted(rows, key=lambda r: ids.index(r["id"])):
        key = (r["document_id"], r["page_start"])
        if key in seen:
            continue
        seen.add(key)
        out.append(
            {
                "document_id": r["document_id"],
                "filename": r["document__original_filename"],
                "page_start": r["page_start"],
                "page_end": r["page_end"],
            }
        )
    return out[:4]


def _write_lesson(
    course: Course, order: int, title: str, focus: str, *, outline: list[dict], earlier: list[str]
) -> Lesson | None:
    nodes = _notes(course, focus or title, 5)
    if not nodes:
        return None
    plan = "\n".join(
        f"{i + 1}. {item['title']}" + ("  <- this lesson" if item["title"] == title else "")
        for i, item in enumerate(outline)
    )
    user = (
        f"Note excerpts:\n{build_context(nodes)}\n\n"
        f"Course plan:\n{plan}\n\n"
        + (f"Already taught (do not repeat):\n" + "\n".join(f"- {e}" for e in earlier) + "\n\n" if earlier else "")
        + f"Lesson title: {title}\nCovers: {focus}"
        + (
            "\nExam prep: keep the explanation to a crisp revision summary and write "
            "exam-style questions (numericals where the notes have them)."
            if course.kind == Course.KIND_PREP_KIT
            else ""
        )
    )
    data = None
    for attempt in range(2):
        try:
            data = llm_json(_LESSON_SYSTEM, user, max_tokens=2500)
            if _clean_questions(data.get("questions")):
                break
        except LLMJSONError:
            data = None
        logger.info("Course %s lesson %s: retrying generation (attempt %s)", course.pk, order, attempt + 1)
    if not data:
        return None
    questions = _clean_questions(data.get("questions"))
    explanation = str(data.get("explanation") or "").strip()
    if not questions or not explanation:
        return None
    with transaction.atomic():
        lesson = Lesson.objects.create(
            course=course,
            order=order,
            title=title or f"Lesson {order + 1}",
            explanation=explanation[:6000],
            key_points=[str(p).strip()[:300] for p in (data.get("key_points") or []) if str(p).strip()][:5],
            sources=_sources(nodes),
        )
        LessonQuestion.objects.bulk_create(
            [LessonQuestion(lesson=lesson, order=i, **q) for i, q in enumerate(questions)]
        )
        LessonCard.objects.bulk_create(
            [LessonCard(lesson=lesson, order=i, **c) for i, c in enumerate(_clean_cards(data.get("cards")))]
        )
    return lesson


def generate_course(course_id: int) -> Course:
    course = Course.objects.select_related("bucket").get(pk=course_id)
    try:
        _set_progress(course, "Planning lessons…")
        outline = _outline(course)
        if not course.title.strip():
            course.title = str(outline.get("title") or course.title or "New course").strip()[:200]
        if not course.description:
            course.description = str(outline.get("description") or "").strip()[:1000]
        course.save(update_fields=["title", "description"])

        course.lessons.all().delete()
        lessons = outline["lessons"]
        made = 0
        earlier: list[str] = []
        for i, item in enumerate(lessons):
            _set_progress(course, f"Writing lesson {i + 1}/{len(lessons)}…")
            lesson = _write_lesson(course, made, item["title"], item["focus"], outline=lessons, earlier=earlier)
            if lesson:
                made += 1
                first_q = lesson.questions.first()
                earlier.append(
                    f"{lesson.title}: " + "; ".join(lesson.key_points[:3])
                    + (f" (example question: {first_q.prompt[:160]})" if first_q else "")
                )
        if not made:
            raise CourseError("The AI could not write lessons from these notes. Try again or narrow the topic.")
        course.status = Course.STATUS_DRAFT
        course.error_message = ""
    except (CourseError, LLMProviderError, AIQuotaExceeded) as exc:
        # All three carry a message that is safe to show the teacher.
        course.status = Course.STATUS_FAILED
        course.error_message = str(exc)
    except Exception:
        logger.exception("Course generation failed course=%s", course_id)
        course.status = Course.STATUS_FAILED
        course.error_message = "Something went wrong while writing the course. Please try again."
    course.progress_message = ""
    course.save(update_fields=["status", "error_message", "progress_message", "updated_at"])
    return course


# ---------------------------------------------------------------------------
# Student progress
# ---------------------------------------------------------------------------


def done_lesson_ids(member: SchoolMembership, course: Course) -> set[int]:
    return set(
        LessonProgress.objects.filter(member=member, lesson__course=course).values_list("lesson_id", flat=True)
    )


def unlocked_ids(course: Course, lessons: list[Lesson], done: set[int]) -> set[int]:
    if not course.locked_path:
        return {l.id for l in lessons}
    out: set[int] = set()
    for i, lesson in enumerate(lessons):
        if i == 0 or lessons[i - 1].id in done:
            out.add(lesson.id)
        else:
            break
    return out | done


def xp_for(lesson: Lesson, correct: int, total: int) -> int:
    """Half the lesson's XP for finishing, the rest scaled by accuracy."""
    if total <= 0:
        return lesson.xp
    return round(lesson.xp * (0.5 + 0.5 * correct / total))


def complete_lesson(member: SchoolMembership, lesson: Lesson, answers: dict) -> dict:
    questions = list(lesson.questions.all())
    correct = 0
    review = []
    for q in questions:
        raw = answers.get(str(q.id), answers.get(q.id))
        try:
            choice = int(raw)
        except (TypeError, ValueError):
            choice = None
        ok = choice == q.correct_index
        correct += int(ok)
        review.append(
            {"question_id": q.id, "choice": choice, "correct": ok, "correct_index": q.correct_index, "explanation": q.explanation}
        )
    total = len(questions)
    earned = xp_for(lesson, correct, total)

    with transaction.atomic():
        progress, created = LessonProgress.objects.select_for_update().get_or_create(
            lesson=lesson,
            member=member,
            defaults={"correct": correct, "total": total, "xp_earned": earned},
        )
        xp_gained = earned if created else max(0, earned - progress.xp_earned)
        if not created:
            progress.attempts += 1
            if correct > progress.correct:
                progress.correct, progress.total = correct, total
            progress.xp_earned = max(progress.xp_earned, earned)
            progress.save(update_fields=["attempts", "correct", "total", "xp_earned", "updated_at"])

        course = lesson.course
        badge = False
        lesson_ids = set(course.lessons.values_list("id", flat=True))
        if lesson_ids and lesson_ids <= done_lesson_ids(member, course):
            _, badge = CourseCompletion.objects.get_or_create(course=course, member=member)

    try:
        from engagement.models import EngagementActivity
        from engagement.services.activity import record_activity

        record_activity(
            member=member, kind=EngagementActivity.KIND_COURSE_LESSON, bucket=course.bucket, ref_id=f"lesson:{lesson.id}"
        )
    except Exception:
        logger.exception("Failed to record course activity lesson=%s", lesson.id)

    return {
        "correct": correct,
        "total": total,
        "xp_earned": earned,
        "xp_gained": xp_gained,
        "first_completion": created,
        "course_completed": badge,
        "review": review,
        "stats": learner_stats(member),
    }


def learner_stats(member: SchoolMembership) -> dict:
    from engagement.models import StudentStreak

    streak = StudentStreak.objects.filter(member=member).first()
    return {
        "total_xp": LessonProgress.objects.filter(member=member).aggregate(s=Sum("xp_earned"))["s"] or 0,
        "lessons_done": LessonProgress.objects.filter(member=member).count(),
        "badges": CourseCompletion.objects.filter(member=member).count(),
        "current_streak": streak.current_streak if streak else 0,
    }


def publish(course: Course) -> Course:
    if not course.lessons.exists():
        raise CourseError("Add at least one lesson before publishing.")
    course.status = Course.STATUS_PUBLISHED
    course.published_at = course.published_at or timezone.now()
    course.save(update_fields=["status", "published_at", "updated_at"])
    return course
