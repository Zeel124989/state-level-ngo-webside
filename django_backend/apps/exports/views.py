"""SevaSetu — Export Views — CSV/Excel download endpoints"""
import logging
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsAdmin
from apps.accounts.services import log_activity, get_client_ip
from .services import export_volunteers_csv, export_events_csv, export_volunteers_xlsx, export_events_xlsx

logger = logging.getLogger('apps')

class ExportVolunteersView(APIView):
    """GET /api/v1/exports/volunteers/?format=csv|xlsx"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        fmt = request.query_params.get('format', 'csv')
        log_activity(request.user, 'EXPORT_VOLUNTEERS', details=f'Format: {fmt}', ip_address=get_client_ip(request))

        if fmt == 'xlsx':
            data = export_volunteers_xlsx()
            response = HttpResponse(data, content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            response['Content-Disposition'] = 'attachment; filename="volunteers.xlsx"'
        else:
            data = export_volunteers_csv()
            response = HttpResponse(data, content_type='text/csv')
            response['Content-Disposition'] = 'attachment; filename="volunteers.csv"'
        return response

class ExportEventsView(APIView):
    """GET /api/v1/exports/events/?format=csv|xlsx&status=approved"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        fmt = request.query_params.get('format', 'csv')
        status_filter = request.query_params.get('status')
        log_activity(request.user, 'EXPORT_EVENTS', details=f'Format: {fmt}, Status: {status_filter}', ip_address=get_client_ip(request))

        if fmt == 'xlsx':
            data = export_events_xlsx(status_filter)
            response = HttpResponse(data, content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            response['Content-Disposition'] = 'attachment; filename="events.xlsx"'
        else:
            data = export_events_csv(status_filter)
            response = HttpResponse(data, content_type='text/csv')
            response['Content-Disposition'] = 'attachment; filename="events.csv"'
        return response
