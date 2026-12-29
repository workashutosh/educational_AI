from django.urls import path

from . import views

urlpatterns = [path("demo/", views.DemoRequestView.as_view(), name="leads-demo")]
