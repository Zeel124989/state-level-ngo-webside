"""
SevaSetu — Analytics Services
Aggregated queries for dashboard stats, district breakdown, monthly trends.
Yaha annotations aur Redis caching use hoti hai performance ke liye.
"""
from django.db.models import Count, Q
from django.db.models.functions import TruncMonth
from django.core.cache import cache
from apps.events.models import Event
from apps.accounts.models import User

def get_overview_stats():
    """
    Overview stats — total volunteers, events, districts.
    Yaha Redis caching lagayi gayi hai performance improve karne ke liye.
    """
    cached = cache.get('overview_stats')
    if cached:
        return cached

    stats = {
        'total_volunteers': User.objects.filter(role='volunteer', is_active=True).count(),
        'total_events': Event.objects.count(),
        'approved_events': Event.objects.filter(status='approved').count(),
        'pending_events': Event.objects.filter(status='pending').count(),
        'total_districts': Event.objects.filter(status='approved').values('district').distinct().count(),
    }
    cache.set('overview_stats', stats, timeout=300)
    return stats

def get_district_stats():
    """District-wise event breakdown — annotations use karke optimized"""
    cached = cache.get('district_stats')
    if cached:
        return cached

    stats = list(
        Event.objects.filter(status='approved')
        .values('district')
        .annotate(event_count=Count('id'))
        .order_by('-event_count')
    )
    cache.set('district_stats', stats, timeout=300)
    return stats

def get_monthly_trends():
    """Monthly event trends — last 12 months ka data, charts ke liye"""
    cached = cache.get('monthly_trends')
    if cached:
        return cached

    from django.utils import timezone
    from datetime import timedelta
    twelve_months_ago = timezone.now() - timedelta(days=365)

    trends = list(
        Event.objects.filter(created_at__gte=twelve_months_ago)
        .annotate(month=TruncMonth('created_at'))
        .values('month')
        .annotate(count=Count('id'))
        .order_by('month')
    )
    # Datetime to string convert karo
    for t in trends:
        t['month'] = t['month'].strftime('%Y-%m')

    cache.set('monthly_trends', trends, timeout=300)
    return trends

def get_top_volunteers(limit=10):
    """Top performing volunteers — sabse zyada approved events"""
    return list(
        User.objects.filter(role='volunteer', is_active=True)
        .annotate(event_count=Count('events', filter=Q(events__status='approved')))
        .order_by('-event_count')
        .values('id', 'name', 'volunteer_id', 'district', 'event_count')[:limit]
    )
