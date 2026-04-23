"""
SevaSetu — Notification Services
In-app + email notification create aur send karta hai.
"""
import logging
from .models import Notification

logger = logging.getLogger('apps')

def send_event_notification(event, action):
    """
    Event approve/reject hone pe volunteer ko notification bhejta hai.
    In-app notification + email (async via Celery).
    """
    if action == 'approve':
        title = '🎉 Event Approved!'
        message = f'Your event "{event.title}" has been approved and is now live.'
        notif_type = 'event_approved'
    else:
        title = '❌ Event Rejected'
        reason = event.rejection_reason or 'No reason provided'
        message = f'Your event "{event.title}" was rejected. Reason: {reason}'
        notif_type = 'event_rejected'

    # In-app notification create karo
    Notification.objects.create(
        recipient=event.posted_by,
        title=title,
        message=message,
        notification_type=notif_type,
        related_event=event,
    )

    # Email notification async bhejo (Celery task)
    try:
        from tasks.email_tasks import send_event_notification_email
        send_event_notification_email.delay(event.posted_by.id, event.id, action)
    except Exception:
        logger.warning("Celery not available, skipping async email notification")

    logger.info(f"Notification sent to {event.posted_by.name}: {title}")

def send_welcome_notification(user):
    """Naye user ko welcome notification bhejo"""
    Notification.objects.create(
        recipient=user,
        title='🌿 Welcome to SevaSetu!',
        message=f'Welcome {user.name}! Start making an impact by posting your first event.',
        notification_type='welcome',
    )

def send_whatsapp_notification(phone, message):
    """
    WhatsApp notification ka placeholder — future integration ke liye.
    Abhi sirf log karta hai, actual WhatsApp API integration baad me.
    """
    logger.info(f"[WhatsApp Placeholder] To: {phone}, Message: {message}")
    # TODO: Integrate with WhatsApp Business API (Twilio/Meta)
