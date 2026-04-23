"""SevaSetu — Report URLs"""
from django.urls import path
from .views import ReportListView, ReportDetailView, GenerateReportView

urlpatterns = [
    path('', ReportListView.as_view(), name='reports-list'),
    path('generate/', GenerateReportView.as_view(), name='reports-generate'),
    path('<int:year>/<int:month>/', ReportDetailView.as_view(), name='reports-detail'),
]
