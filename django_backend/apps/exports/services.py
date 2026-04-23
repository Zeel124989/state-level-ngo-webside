"""
SevaSetu — Export Services
CSV aur Excel file generate karta hai — volunteers, events data export ke liye.
"""
import csv
import io
from openpyxl import Workbook
from apps.accounts.models import User
from apps.events.models import Event

def export_volunteers_csv():
    """Volunteers ka CSV file generate karta hai"""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(['ID', 'Name', 'Email', 'Phone', 'Volunteer ID', 'District', 'Taluka', 'Status', 'Created'])

    for user in User.objects.filter(role='volunteer').order_by('volunteer_id'):
        writer.writerow([
            user.id, user.name, user.email or '', user.phone or '',
            user.volunteer_id, user.district, user.taluka,
            'Active' if user.is_active else 'Inactive',
            user.created_at.strftime('%Y-%m-%d'),
        ])
    return output.getvalue()

def export_events_csv(status_filter=None):
    """Events ka CSV file generate karta hai"""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(['ID', 'Title', 'Volunteer', 'District', 'Taluka', 'Date', 'Status', 'Platforms', 'Views'])

    qs = Event.objects.select_related('posted_by').order_by('-date')
    if status_filter:
        qs = qs.filter(status=status_filter)

    for event in qs:
        writer.writerow([
            event.id, event.title, event.posted_by.name,
            event.district, event.taluka, event.date.strftime('%Y-%m-%d'),
            event.status, ', '.join(event.platforms or []), event.views,
        ])
    return output.getvalue()

def export_volunteers_xlsx():
    """Volunteers ka Excel file generate karta hai"""
    wb = Workbook()
    ws = wb.active
    ws.title = 'Volunteers'
    ws.append(['ID', 'Name', 'Email', 'Phone', 'Volunteer ID', 'District', 'Taluka', 'Status', 'Created'])

    for user in User.objects.filter(role='volunteer').order_by('volunteer_id'):
        ws.append([
            user.id, user.name, user.email or '', user.phone or '',
            user.volunteer_id, user.district, user.taluka,
            'Active' if user.is_active else 'Inactive',
            user.created_at.strftime('%Y-%m-%d'),
        ])

    output = io.BytesIO()
    wb.save(output)
    return output.getvalue()

def export_events_xlsx(status_filter=None):
    """Events ka Excel file generate karta hai"""
    wb = Workbook()
    ws = wb.active
    ws.title = 'Events'
    ws.append(['ID', 'Title', 'Volunteer', 'District', 'Taluka', 'Date', 'Status', 'Platforms', 'Views'])

    qs = Event.objects.select_related('posted_by').order_by('-date')
    if status_filter:
        qs = qs.filter(status=status_filter)

    for event in qs:
        ws.append([
            event.id, event.title, event.posted_by.name,
            event.district, event.taluka, event.date.strftime('%Y-%m-%d'),
            event.status, ', '.join(event.platforms or []), event.views,
        ])

    output = io.BytesIO()
    wb.save(output)
    return output.getvalue()
