"""
SevaSetu — Event URL Patterns
"""
from django.urls import path
from .views import (
    PublicEventView, EventListView, MyEventsView,
    EventCreateView, EventDetailView, EventReviewView,
    EventHighlightView, DashboardStatsView,
)

urlpatterns = [
    path('public/', PublicEventView.as_view(), name='events-public'),
    path('my-events/', MyEventsView.as_view(), name='events-my'),
    path('stats/', DashboardStatsView.as_view(), name='events-stats'),
    path('', EventListView.as_view(), name='events-list'),
    path('create/', EventCreateView.as_view(), name='events-create'),
    path('<int:pk>/', EventDetailView.as_view(), name='events-detail'),
    path('<int:pk>/review/', EventReviewView.as_view(), name='events-review'),
    path('<int:pk>/highlight/', EventHighlightView.as_view(), name='events-highlight'),
]
