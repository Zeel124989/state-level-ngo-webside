"""SevaSetu — Report Views"""
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsAdmin
from core.response import success_response
from .models import Report
from .serializers import ReportSerializer
from .services import generate_monthly_report
from django.utils import timezone

class ReportListView(APIView):
    """GET /api/v1/reports/ — last 12 months ke reports"""
    permission_classes = [IsAuthenticated, IsAdmin]
    def get(self, request):
        reports = Report.objects.all()[:12]
        return success_response(data=ReportSerializer(reports, many=True).data)

class ReportDetailView(APIView):
    """GET /api/v1/reports/:year/:month/ — specific month ka report"""
    permission_classes = [IsAuthenticated, IsAdmin]
    def get(self, request, year, month):
        try:
            report = Report.objects.get(year=year, month=month)
        except Report.DoesNotExist:
            report = generate_monthly_report(int(month), int(year))
        return success_response(data=ReportSerializer(report).data)

class GenerateReportView(APIView):
    """POST /api/v1/reports/generate/ — manually trigger report"""
    permission_classes = [IsAuthenticated, IsAdmin]
    def post(self, request):
        now = timezone.now()
        month = request.data.get('month', now.month)
        year = request.data.get('year', now.year)
        report = generate_monthly_report(int(month), int(year))
        return success_response(data=ReportSerializer(report).data, message='Report generated successfully')
