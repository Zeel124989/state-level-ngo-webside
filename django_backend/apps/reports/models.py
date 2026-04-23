"""
SevaSetu — Report Model
Monthly reports ka data store karta hai — events, volunteers, district breakdown.
"""
from django.db import models

class Report(models.Model):
    """Monthly aggregated report — har mahine ki summary"""
    month = models.PositiveIntegerField()  # 1-12
    year = models.PositiveIntegerField()
    total_events = models.PositiveIntegerField(default=0)
    approved_events = models.PositiveIntegerField(default=0)
    pending_events = models.PositiveIntegerField(default=0)
    total_volunteers = models.PositiveIntegerField(default=0)
    # JSON fields for complex nested data
    top_volunteers = models.JSONField(default=list, blank=True)
    district_breakdown = models.JSONField(default=list, blank=True)
    highlighted_events = models.JSONField(default=list, blank=True)
    generated_at = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'reports'
        unique_together = ['month', 'year']
        ordering = ['-year', '-month']

    def __str__(self):
        return f"Report {self.month}/{self.year}"
