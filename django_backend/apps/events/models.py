"""
SevaSetu — Event & EventMedia Models
Event model volunteer ke activities track karta hai.
EventMedia model event ke images/posters store karta hai.
"""

from django.db import models
from django.conf import settings
from core.constants import EVENT_STATUS_CHOICES, MEDIA_TYPE_CHOICES, DISTRICT_CHOICES
from core.media_utils import get_upload_path


class Event(models.Model):
    """
    Event model — volunteer ki activity/event ka record.
    Admin approve/reject karta hai, highlighted events homepage pe dikhte hain.
    """

    title = models.CharField(max_length=100, verbose_name='Event Title')
    description = models.TextField(max_length=2000)

    # Location — Gujarat ka taluka aur district
    taluka = models.CharField(max_length=100)
    district = models.CharField(max_length=100, choices=DISTRICT_CHOICES)

    date = models.DateField(verbose_name='Event Date')

    # Kis volunteer ne post kiya
    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='events',
        verbose_name='Posted By'
    )

    # Approval workflow
    status = models.CharField(max_length=20, choices=EVENT_STATUS_CHOICES, default='pending')
    rejection_reason = models.TextField(null=True, blank=True)
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='approved_events'
    )
    approved_at = models.DateTimeField(null=True, blank=True)

    # Social media platforms jahan post kiya
    platforms = models.JSONField(default=list, blank=True,
                                help_text='List of platforms: instagram, facebook, whatsapp')

    # Feature flags
    is_highlighted = models.BooleanField(default=False, help_text='Homepage pe featured event')
    is_upcoming = models.BooleanField(default=False, help_text='Upcoming event flag')

    # Engagement tracking
    views = models.PositiveIntegerField(default=0)
    tags = models.JSONField(default=list, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'events'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', '-date']),
            models.Index(fields=['district', 'taluka']),
            models.Index(fields=['posted_by', '-created_at']),
        ]

    def __str__(self):
        return f"{self.title} — {self.posted_by.name}"


class EventMedia(models.Model):
    """
    Event ke images/posters — ek event me max 5 images ho sakti hain.
    Local storage ya Cloudinary pe store hoti hain.
    """

    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='media')
    file = models.ImageField(upload_to=get_upload_path, null=True, blank=True)
    url = models.URLField(max_length=500, null=True, blank=True, help_text='Cloudinary/S3 URL')
    public_id = models.CharField(max_length=200, null=True, blank=True)
    media_type = models.CharField(max_length=20, choices=MEDIA_TYPE_CHOICES, default='image')
    filename = models.CharField(max_length=200, null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'event_media'
        ordering = ['uploaded_at']

    def __str__(self):
        return f"Media for {self.event.title}"

    @property
    def media_url(self):
        """Media ka accessible URL return karta hai — local ya cloud"""
        if self.url:
            return self.url
        if self.file:
            return self.file.url
        return None
