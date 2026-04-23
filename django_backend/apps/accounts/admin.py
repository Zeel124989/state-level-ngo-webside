"""SevaSetu — Accounts Admin Configuration"""

from django.contrib import admin
from .models import User, ActivityLog


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'phone', 'role', 'volunteer_id', 'district', 'is_active']
    list_filter = ['role', 'district', 'is_active', 'email_verified']
    search_fields = ['name', 'email', 'phone', 'volunteer_id']
    ordering = ['-created_at']


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'action', 'target_model', 'timestamp', 'ip_address']
    list_filter = ['action', 'target_model']
    search_fields = ['user__name', 'action', 'details']
    ordering = ['-timestamp']
    readonly_fields = ['user', 'action', 'target_model', 'target_id', 'details', 'ip_address', 'timestamp']
