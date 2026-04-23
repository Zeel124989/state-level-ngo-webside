"""SevaSetu — Notification Views"""
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from core.response import success_response
from core.pagination import StandardPagination
from .models import Notification
from .serializers import NotificationSerializer

class NotificationListView(APIView):
    """GET /api/v1/notifications/ — user ki notifications"""
    permission_classes = [IsAuthenticated]
    def get(self, request):
        qs = Notification.objects.filter(recipient=request.user)
        paginator = StandardPagination()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(NotificationSerializer(page, many=True).data)

class MarkReadView(APIView):
    """PATCH /api/v1/notifications/:id/read/ — notification read mark karo"""
    permission_classes = [IsAuthenticated]
    def patch(self, request, pk=None):
        if pk:
            Notification.objects.filter(pk=pk, recipient=request.user).update(is_read=True)
        else:
            Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True)
        return success_response(message='Notifications marked as read')

class UnreadCountView(APIView):
    """GET /api/v1/notifications/unread-count/ — unread notifications count"""
    permission_classes = [IsAuthenticated]
    def get(self, request):
        count = Notification.objects.filter(recipient=request.user, is_read=False).count()
        return success_response(data={'count': count})
