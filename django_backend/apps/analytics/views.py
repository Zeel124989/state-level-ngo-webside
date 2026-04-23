"""SevaSetu — Analytics Views"""
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsAdmin
from core.response import success_response
from .services import get_overview_stats, get_district_stats, get_monthly_trends, get_top_volunteers

class OverviewStatsView(APIView):
    """GET /api/v1/analytics/overview/ — total volunteers, events, districts"""
    permission_classes = [IsAuthenticated, IsAdmin]
    def get(self, request):
        return success_response(data=get_overview_stats())

class DistrictStatsView(APIView):
    """GET /api/v1/analytics/districts/ — district-wise event breakdown"""
    permission_classes = [IsAuthenticated, IsAdmin]
    def get(self, request):
        return success_response(data=get_district_stats())

class MonthlyTrendView(APIView):
    """GET /api/v1/analytics/trends/ — monthly event trends"""
    permission_classes = [IsAuthenticated, IsAdmin]
    def get(self, request):
        return success_response(data=get_monthly_trends())

class VolunteerPerformanceView(APIView):
    """GET /api/v1/analytics/top-volunteers/ — top volunteers"""
    permission_classes = [IsAuthenticated, IsAdmin]
    def get(self, request):
        limit = int(request.query_params.get('limit', 10))
        return success_response(data=get_top_volunteers(limit))
