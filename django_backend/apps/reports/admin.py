from django.contrib import admin
from .models import Report

@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['month', 'year', 'total_events', 'total_volunteers', 'generated_at']
    ordering = ['-year', '-month']
