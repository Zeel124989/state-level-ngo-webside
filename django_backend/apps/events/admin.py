"""SevaSetu — Events Admin"""
from django.contrib import admin
from .models import Event, EventMedia

class EventMediaInline(admin.TabularInline):
    model = EventMedia
    extra = 0

@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ['title', 'posted_by', 'status', 'district', 'date', 'is_highlighted']
    list_filter = ['status', 'district', 'is_highlighted', 'is_upcoming']
    search_fields = ['title', 'description']
    inlines = [EventMediaInline]
    ordering = ['-created_at']
