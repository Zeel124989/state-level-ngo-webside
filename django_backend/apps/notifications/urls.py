"""SevaSetu — Notification URLs"""
from django.urls import path
from .views import NotificationListView, MarkReadView, UnreadCountView

urlpatterns = [
    path('', NotificationListView.as_view(), name='notifications-list'),
    path('unread-count/', UnreadCountView.as_view(), name='notifications-unread'),
    path('mark-all-read/', MarkReadView.as_view(), name='notifications-mark-all'),
    path('<int:pk>/read/', MarkReadView.as_view(), name='notifications-mark-read'),
]
