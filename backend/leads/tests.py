from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient

from .models import DemoRequest

GOOD = {
    "name": "Asha Rao", "email": "asha@example.com", "phone": "+91 98765 43210",
    "institution": "Sunrise Public School", "institution_type": "school", "role": "principal",
    "city": "Pune", "students": "800", "message": "Class 9-12",
}


class DemoRequestTests(TestCase):
    def setUp(self):
        cache.clear()
        self.c = APIClient(HTTP_HOST="127.0.0.1")

    def test_creates_lead_without_login(self):
        r = self.c.post("/api/leads/demo/", GOOD, format="json")
        self.assertEqual(r.status_code, 201, r.content)
        self.assertEqual(DemoRequest.objects.get().institution, "Sunrise Public School")

    def test_rejects_bad_phone_and_drops_bots(self):
        self.assertEqual(self.c.post("/api/leads/demo/", {**GOOD, "phone": "123"}, format="json").status_code, 400)
        self.assertEqual(self.c.post("/api/leads/demo/", {**GOOD, "website": "spam.example"}, format="json").status_code, 201)
        self.assertEqual(DemoRequest.objects.count(), 0)

    def test_throttled_after_five(self):
        codes = [self.c.post("/api/leads/demo/", GOOD, format="json").status_code for _ in range(6)]
        self.assertEqual(codes[-1], 429)
