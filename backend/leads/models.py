from django.db import models


class DemoRequest(models.Model):
    """A "Book a demo" request from the public website."""

    ROLE_CHOICES = [
        ("principal", "Principal / Director"),
        ("admin", "School administrator"),
        ("teacher", "Teacher"),
        ("owner", "Coaching institute owner"),
        ("other", "Other"),
    ]
    TYPE_CHOICES = [
        ("school", "School"),
        ("coaching", "Coaching institute"),
        ("college", "College"),
        ("tutor", "Independent tutor"),
    ]

    name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    institution = models.CharField(max_length=200)
    institution_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    city = models.CharField(max_length=80, blank=True)
    students = models.CharField(max_length=20, blank=True, help_text="Approximate number of students")
    message = models.TextField(blank=True, max_length=2000)
    source_path = models.CharField(max_length=200, blank=True)
    contacted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.institution} ({self.name})"
