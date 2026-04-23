"""
SevaSetu — Report Services
Ye Celery task background me monthly report generate karega.
"""
import logging
from django.db.models import Count
from django.utils import timezone
from .models import Report
from apps.events.models import Event
from apps.accounts.models import User

logger = logging.getLogger('apps')

def generate_monthly_report(month, year):
    """
    Monthly report generate karta hai — events, top volunteers, district breakdown.
    Same logic as existing Node.js reportController.
    """
    from datetime import date
    import calendar

    last_day = calendar.monthrange(year, month)[1]
    start_date = date(year, month, 1)
    end_date = date(year, month, last_day)

    # Approved events for this month
    events = Event.objects.filter(
        status='approved', date__gte=start_date, date__lte=end_date
    ).select_related('posted_by')

    # Top volunteers — sabse zyada events post karne wale
    volunteer_data = {}
    for e in events:
        vid = e.posted_by_id
        if vid not in volunteer_data:
            volunteer_data[vid] = {
                'volunteer': vid, 'name': e.posted_by.name,
                'eventCount': 0, 'districts': set()
            }
        volunteer_data[vid]['eventCount'] += 1
        volunteer_data[vid]['districts'].add(e.district)

    top_volunteers = sorted(volunteer_data.values(), key=lambda x: -x['eventCount'])[:5]
    for v in top_volunteers:
        v['districts'] = list(v['districts'])

    # District breakdown
    district_data = events.values('district').annotate(eventCount=Count('id'))
    district_breakdown = [{'district': d['district'], 'eventCount': d['eventCount']} for d in district_data]

    # Highlighted events with media
    highlighted = list(
        events.filter(media__isnull=False).distinct().values_list('id', 'title')[:6]
    )
    highlighted_events = [{'event': h[0], 'title': h[1]} for h in highlighted]

    total_volunteers = User.objects.filter(role='volunteer', is_active=True).count()
    pending = Event.objects.filter(status='pending', date__gte=start_date, date__lte=end_date).count()

    report, _ = Report.objects.update_or_create(
        month=month, year=year,
        defaults={
            'total_events': events.count(),
            'approved_events': events.count(),
            'pending_events': pending,
            'total_volunteers': total_volunteers,
            'top_volunteers': top_volunteers,
            'district_breakdown': district_breakdown,
            'highlighted_events': highlighted_events,
        }
    )
    logger.info(f"Report generated for {month}/{year}")
    return report
