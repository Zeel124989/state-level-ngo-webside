"""
SevaSetu — Notification Model
In-app notifications — event approval, rejection, system messages.
"""
from django.db import models
from django.conf import settings
from core.constants import NOTIFICATION_TYPE_CHOICES

class Notification(models.Model):
    """
    In-app notification — user ko event approve/reject hone pe dikhti hai.
    Email notification bhi trigger hoti hai saath me.
    """
    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=30, choices=NOTIFICATION_TYPE_CHOICES, default='system')
    related_event = models.ForeignKey('events.Event', on_delete=models.SET_NULL, null=True, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} -> {self.recipient.name}"
