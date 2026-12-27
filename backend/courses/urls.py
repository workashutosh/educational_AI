from django.urls import path

from . import views

urlpatterns = [
    path("", views.CourseListCreateView.as_view(), name="courses"),
    path("stats/", views.LearnerStatsView.as_view(), name="course-stats"),
    path("<int:pk>/", views.CourseDetailView.as_view(), name="course-detail"),
    path("<int:pk>/publish/", views.CoursePublishView.as_view(), name="course-publish"),
    path("<int:pk>/unpublish/", views.CourseUnpublishView.as_view(), name="course-unpublish"),
    path("<int:pk>/regenerate/", views.CourseRegenerateView.as_view(), name="course-regenerate"),
    path("<int:pk>/progress/", views.CourseProgressView.as_view(), name="course-progress"),
    path("<int:pk>/leaderboard/", views.CourseLeaderboardView.as_view(), name="course-leaderboard"),
    path("<int:pk>/lessons/<int:lesson_id>/", views.LessonDetailView.as_view(), name="lesson-detail"),
    path("<int:pk>/lessons/<int:lesson_id>/check/", views.LessonCheckView.as_view(), name="lesson-check"),
    path("<int:pk>/lessons/<int:lesson_id>/complete/", views.LessonCompleteView.as_view(), name="lesson-complete"),
]
