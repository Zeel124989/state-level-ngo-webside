"""
SevaSetu — Event Services
Business logic — event creation, review, stats, media processing.
Views thin rakhne ke liye saari heavy logic yahan hai.
"""

import logging
from django.db.models import Count, Q
from django.utils import timezone
from django.core.cache import cache

from .models import Event, EventMedia
from apps.accounts.models import User
from core.media_utils import validate_file, compress_image

logger = logging.getLogger('apps')


def create_event_with_media(user, validated_data, files=None):
    """
    Event create karo with media files.
    Files validate aur compress hoti hain upload se pehle.
    """
    event = Event.objects.create(posted_by=user, **validated_data)

    # Media files process karo
    if files:
        for f in files[:5]:  # Max 5 files
            try:
                validate_file(f)
                # Image compress karo before saving
                compressed = compress_image(f)

                media = EventMedia(
                    event=event,
                    filename=f.name,
                    media_type='image',
                )
                media.file.save(f.name, compressed, save=True)
                logger.info(f"Media uploaded for event {event.id}: {f.name}")
            except Exception as e:
                logger.error(f"Media upload failed: {e}")

    return event


def review_event(event, reviewer, action, rejection_reason=None, is_highlighted=False):
    """
    Ye function event ko approve ya reject karta hai.
    Approve hone pe approvedBy aur approvedAt set hota hai.
    Reject hone pe rejectionReason save hota hai.
    """
    if action == 'approve':
        event.status = 'approved'
        event.approved_by = reviewer
        event.approved_at = timezone.now()
        event.is_highlighted = is_highlighted
    else:
        event.status = 'rejected'
        event.rejection_reason = rejection_reason

    event.save()

    # Cache invalidate karo — public events data change hua hai
    cache.delete('public_events')
    cache.delete('dashboard_stats')

    # Notification bhejo volunteer ko
    try:
        from apps.notifications.services import send_event_notification
        send_event_notification(event, action)
    except Exception as e:
        logger.warning(f"Failed to send notification: {e}")

    logger.info(f"Event {event.id} {action}d by {reviewer.name}")
    return event


def get_dashboard_stats():
    """
    Dashboard statistics — admin dashboard ke liye.
    Yaha Redis caching lagayi gayi hai performance improve karne ke liye.
    """
    # Cache check karo — 5 minutes TTL
    cached = cache.get('dashboard_stats')
    if cached:
        return cached

    now = timezone.now()
    start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    # Optimized queries with single DB roundtrip jahan possible
    stats = Event.objects.aggregate(
        total=Count('id'),
        pending=Count('id', filter=Q(status='pending')),
        approved=Count('id', filter=Q(status='approved')),
        this_month=Count('id', filter=Q(created_at__gte=start_of_month)),
    )

    # District-wise breakdown — top 5
    by_district = list(
        Event.objects.filter(status='approved')
        .values('district')
        .annotate(count=Count('id'))
        .order_by('-count')[:5]
    )

    # Format to match existing API: { _id: district, count: N }
    stats['byDistrict'] = [
        {'_id': item['district'], 'count': item['count']}
        for item in by_district
    ]

    # Cache mein save karo — 5 min TTL
    cache.set('dashboard_stats', stats, timeout=300)

    return stats


def get_public_events():
    """
    Homepage ke liye public events — highlighted, upcoming, gallery.
    Yaha Redis caching lagayi gayi hai performance improve karne ke liye.
    """
    cached = cache.get('public_events')
    if cached:
        return cached

    now = timezone.now().date()

    highlighted = Event.objects.filter(
        status='approved', is_highlighted=True
    ).select_related('posted_by').order_by('-date')[:6]

    upcoming = Event.objects.filter(
        status='approved', is_upcoming=True, date__gte=now
    ).select_related('posted_by').order_by('date')[:6]

    gallery = Event.objects.filter(
        status='approved'
    ).prefetch_related('media').filter(
        media__isnull=False
    ).distinct().order_by('-date')[:12]

    data = {
        'highlighted': highlighted,
        'upcoming': upcoming,
        'gallery': gallery,
    }

    # 2 min cache
    cache.set('public_events', data, timeout=120)
    return data
