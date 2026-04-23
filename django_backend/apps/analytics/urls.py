"""SevaSetu — Analytics URLs"""
from django.urls import path
from .views import OverviewStatsView, DistrictStatsView, MonthlyTrendView, VolunteerPerformanceView

urlpatterns = [
    path('overview/', OverviewStatsView.as_view(), name='analytics-overview'),
    path('districts/', DistrictStatsView.as_view(), name='analytics-districts'),
    path('trends/', MonthlyTrendView.as_view(), name='analytics-trends'),
    path('top-volunteers/', VolunteerPerformanceView.as_view(), name='analytics-top-volunteers'),
]
