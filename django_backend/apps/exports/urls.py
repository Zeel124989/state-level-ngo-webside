"""SevaSetu — Export URLs"""
from django.urls import path
from .views import ExportVolunteersView, ExportEventsView

urlpatterns = [
    path('volunteers/', ExportVolunteersView.as_view(), name='export-volunteers'),
    path('events/', ExportEventsView.as_view(), name='export-events'),
]
