import logging

from django.conf import settings
from django.core.mail import send_mail
from rest_framework import serializers, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import DemoRequest

log = logging.getLogger(__name__)


class DemoRequestThrottle(AnonRateThrottle):
    rate = "5/hour"


class DemoRequestSerializer(serializers.ModelSerializer):
    # Honeypot: real people never see or fill this field.
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = DemoRequest
        fields = ["name", "email", "phone", "institution", "institution_type", "role", "city", "students", "message", "source_path", "website"]

    def validate_phone(self, value: str) -> str:
        digits = "".join(ch for ch in value if ch.isdigit())
        if len(digits) < 10:
            raise serializers.ValidationError("Enter a valid phone number.")
        return value.strip()


class DemoRequestView(APIView):
    """POST /api/leads/demo/ - public "Book a demo" form."""

    permission_classes = [AllowAny]
    authentication_classes: list = []
    throttle_classes = [DemoRequestThrottle]

    def post(self, request):
        ser = DemoRequestSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = dict(ser.validated_data)
        if data.pop("website", ""):
            return Response({"ok": True}, status=status.HTTP_201_CREATED)  # bot; pretend success
        lead = DemoRequest.objects.create(**data)
        to = getattr(settings, "DEMO_REQUEST_EMAIL", "")
        if to:
            try:
                send_mail(
                    f"Demo request: {lead.institution}",
                    f"{lead.name} ({lead.get_role_display()}) from {lead.institution}, {lead.city}\n"
                    f"{lead.get_institution_type_display()}, about {lead.students or '?'} students\n"
                    f"Phone: {lead.phone}\nEmail: {lead.email}\n\n{lead.message}",
                    None,
                    [to],
                    fail_silently=True,
                )
            except Exception:  # noqa: BLE001 - never fail the form because of email
                log.exception("demo request email failed")
        return Response({"ok": True}, status=status.HTTP_201_CREATED)
