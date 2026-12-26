from django.contrib import admin

from .models import Course, CourseCompletion, Lesson, LessonProgress


class LessonInline(admin.TabularInline):
    model = Lesson
    fields = ("order", "title", "xp")
    extra = 0


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ("title", "bucket", "status", "style", "locked_path", "created_at")
    list_filter = ("status", "style")
    inlines = [LessonInline]


admin.site.register(LessonProgress)
admin.site.register(CourseCompletion)
