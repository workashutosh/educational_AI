from __future__ import annotations

from rest_framework import serializers

from .models import Course
from .services import MAX_LESSONS, MIN_LESSONS


class CourseCreateSerializer(serializers.Serializer):
    bucket_id = serializers.IntegerField()
    prompt = serializers.CharField(max_length=2000, allow_blank=True, required=False, default="")
    title = serializers.CharField(max_length=200, allow_blank=True, required=False, default="")
    lesson_count = serializers.IntegerField(min_value=MIN_LESSONS, max_value=MAX_LESSONS, default=5)
    locked_path = serializers.BooleanField(default=True)
    style = serializers.ChoiceField(choices=Course.STYLE_CHOICES, default=Course.STYLE_PLAYFUL)
    kind = serializers.ChoiceField(choices=Course.KIND_CHOICES, default=Course.KIND_COURSE)
    exam_date = serializers.DateField(required=False, allow_null=True, default=None)
    show_leaderboard = serializers.BooleanField(default=False)


class CourseUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200, required=False)
    description = serializers.CharField(max_length=1000, allow_blank=True, required=False)
    locked_path = serializers.BooleanField(required=False)
    style = serializers.ChoiceField(choices=Course.STYLE_CHOICES, required=False)
    exam_date = serializers.DateField(required=False, allow_null=True)
    show_leaderboard = serializers.BooleanField(required=False)


class QuestionInputSerializer(serializers.Serializer):
    prompt = serializers.CharField(max_length=2000)
    options = serializers.ListField(child=serializers.CharField(max_length=500), min_length=2, max_length=6)
    correct_index = serializers.IntegerField(min_value=0)
    explanation = serializers.CharField(max_length=1000, allow_blank=True, required=False, default="")

    def validate(self, attrs):
        if attrs["correct_index"] >= len(attrs["options"]):
            raise serializers.ValidationError("correct_index must point at one of the options.")
        return attrs


class CardInputSerializer(serializers.Serializer):
    front = serializers.CharField(max_length=1000)
    back = serializers.CharField(max_length=2000)


class LessonUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200, required=False)
    explanation = serializers.CharField(max_length=6000, allow_blank=True, required=False)
    key_points = serializers.ListField(child=serializers.CharField(max_length=300), max_length=8, required=False)
    questions = QuestionInputSerializer(many=True, required=False)
    cards = CardInputSerializer(many=True, required=False)


class LessonCompleteSerializer(serializers.Serializer):
    answers = serializers.DictField(child=serializers.IntegerField(allow_null=True), default=dict)


class LessonCheckSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    choice = serializers.IntegerField(min_value=0)
