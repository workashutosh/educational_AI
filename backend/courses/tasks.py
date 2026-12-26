from __future__ import annotations

from celery import shared_task


@shared_task(name="courses.generate_course", max_retries=0)
def generate_course_task(course_id: int) -> dict:
    from billing.services.usage import usage_scope

    from .models import Course
    from .services import generate_course

    row = Course.objects.filter(pk=course_id).values("school_id", "created_by_id").first()
    if not row:
        return {"ok": False, "error": "missing"}
    with usage_scope(school_id=row["school_id"], member_id=row["created_by_id"], feature="courses"):
        course = generate_course(course_id)
    return {"ok": course.status != Course.STATUS_FAILED, "status": course.status}
