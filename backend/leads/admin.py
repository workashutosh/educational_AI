from django.contrib import admin

from .models import DemoRequest


@admin.register(DemoRequest)
class DemoRequestAdmin(admin.ModelAdmin):
    list_display = ("created_at", "institution", "institution_type", "name", "role", "phone", "email", "city", "students", "contacted")
    list_filter = ("contacted", "institution_type", "role")
    search_fields = ("institution", "name", "email", "phone", "city")
    list_editable = ("contacted",)
    readonly_fields = ("created_at", "source_path")
