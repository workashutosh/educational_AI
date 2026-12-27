"""
Short courses: a teacher drafts a course from an AI Bucket's notes (AI writes
the lessons), edits it, and publishes it to the bucket's students. Each lesson
is one bite: a short explanation, a few quick questions, a few flashcards.
"""
from __future__ import annotations

from django.db import models

from ingestion.models import School, SchoolMembership, SubjectBucket


class Course(models.Model):
    STATUS_GENERATING = "generating"
    STATUS_DRAFT = "draft"
    STATUS_PUBLISHED = "published"
    STATUS_FAILED = "failed"
    STATUS_CHOICES = [
        (STATUS_GENERATING, "Generating"),
        (STATUS_DRAFT, "Draft"),
        (STATUS_PUBLISHED, "Published"),
        (STATUS_FAILED, "Failed"),
    ]

    KIND_COURSE = "course"
    KIND_PREP_KIT = "prep_kit"
    KIND_CHOICES = [(KIND_COURSE, "Course"), (KIND_PREP_KIT, "Prep kit")]

    STYLE_PLAYFUL = "playful"
    STYLE_MINIMAL = "minimal"
    STYLE_CHOICES = [(STYLE_PLAYFUL, "Playful"), (STYLE_MINIMAL, "Minimal")]

    school = models.ForeignKey(School, on_delete=models.CASCADE, related_name="courses")
    bucket = models.ForeignKey(SubjectBucket, on_delete=models.CASCADE, related_name="courses")
    created_by = models.ForeignKey(
        SchoolMembership, on_delete=models.SET_NULL, null=True, blank=True, related_name="+"
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")
    prompt = models.TextField(blank=True, default="", help_text="What the teacher asked the AI for.")
    lesson_count = models.PositiveSmallIntegerField(default=5)
    locked_path = models.BooleanField(
        default=True, help_text="Students must finish lessons in order."
    )
    style = models.CharField(max_length=16, choices=STYLE_CHOICES, default=STYLE_PLAYFUL)
    kind = models.CharField(max_length=16, choices=KIND_CHOICES, default=KIND_COURSE)
    exam_date = models.DateField(null=True, blank=True, help_text="Prep kits: the exam this kit prepares for.")
    show_leaderboard = models.BooleanField(default=False, help_text="Students see an XP ranking (ranks only, no names).")
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default=STATUS_GENERATING)
    progress_message = models.CharField(max_length=200, blank=True, default="")
    error_message = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["bucket", "status"])]

    def __str__(self):
        return self.title


class Lesson(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="lessons")
    order = models.PositiveSmallIntegerField(default=0)
    title = models.CharField(max_length=200)
    explanation = models.TextField(blank=True, default="", help_text="Markdown; short.")
    key_points = models.JSONField(default=list, blank=True)
    sources = models.JSONField(default=list, blank=True)  # [{document_id, filename, page_start, page_end}]
    xp = models.PositiveSmallIntegerField(default=10)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"{self.course.title} · {self.title}"


class LessonQuestion(models.Model):
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="questions")
    order = models.PositiveSmallIntegerField(default=0)
    prompt = models.TextField()
    options = models.JSONField(default=list)
    correct_index = models.PositiveSmallIntegerField(default=0)
    explanation = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["order", "id"]


class LessonCard(models.Model):
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="cards")
    order = models.PositiveSmallIntegerField(default=0)
    front = models.TextField()
    back = models.TextField()

    class Meta:
        ordering = ["order", "id"]


class LessonProgress(models.Model):
    """One row per student per completed lesson (best score kept)."""

    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="progress")
    member = models.ForeignKey(SchoolMembership, on_delete=models.CASCADE, related_name="lesson_progress")
    correct = models.PositiveSmallIntegerField(default=0)
    total = models.PositiveSmallIntegerField(default=0)
    xp_earned = models.PositiveSmallIntegerField(default=0)
    attempts = models.PositiveSmallIntegerField(default=1)
    completed_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["lesson", "member"], name="uniq_lesson_progress")
        ]


class CourseCompletion(models.Model):
    """Badge: the student finished every lesson of a course."""

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="completions")
    member = models.ForeignKey(SchoolMembership, on_delete=models.CASCADE, related_name="course_completions")
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["course", "member"], name="uniq_course_completion")
        ]
