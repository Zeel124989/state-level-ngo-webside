"""
SevaSetu — Email Tasks (Celery)
Ye Celery tasks background me email bhejte hain — server block nahi hota.
"""
import logging
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings

logger = logging.getLogger('apps')


@shared_task(name='tasks.email_tasks.send_verification_email')
def send_verification_email(user_id, token):
    """
    Ye Celery task background me verification email bhejta hai.
    Signup ke baad user ko email me verification link jaata hai.
    """
    from apps.accounts.models import User
    try:
        user = User.objects.get(id=user_id)
        verification_url = f"{settings.FRONTEND_URL}/verify-email?token={token}"

        send_mail(
            subject='🌿 SevaSetu — Verify Your Email',
            message=f'Hi {user.name},\n\nPlease verify your email by clicking:\n{verification_url}\n\nTeam SevaSetu',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
        logger.info(f"Verification email sent to {user.email}")
    except Exception as e:
        logger.error(f"Failed to send verification email: {e}")


@shared_task(name='tasks.email_tasks.send_event_notification_email')
def send_event_notification_email(user_id, event_id, action):
    """
    Event approve/reject hone pe volunteer ko email bhejta hai.
    Ye background task hai — main API response delay nahi hota.
    """
    from apps.accounts.models import User
    from apps.events.models import Event
    try:
        user = User.objects.get(id=user_id)
        event = Event.objects.get(id=event_id)

        if not user.email:
            return

        if action == 'approve':
            subject = f'🎉 Event Approved: {event.title}'
            message = f'Hi {user.name},\n\nYour event "{event.title}" has been approved!\n\nTeam SevaSetu'
        else:
            reason = event.rejection_reason or 'Not specified'
            subject = f'❌ Event Rejected: {event.title}'
            message = f'Hi {user.name},\n\nYour event "{event.title}" was rejected.\nReason: {reason}\n\nTeam SevaSetu'

        send_mail(
            subject=subject, message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email], fail_silently=False,
        )
        logger.info(f"Event notification email sent to {user.email}")
    except Exception as e:
        logger.error(f"Failed to send event notification email: {e}")


@shared_task(name='tasks.email_tasks.send_welcome_email')
def send_welcome_email(user_id):
    """Naye volunteer ko welcome email bhejta hai"""
    from apps.accounts.models import User
    try:
        user = User.objects.get(id=user_id)
        if not user.email:
            return
        send_mail(
            subject='🌿 Welcome to SevaSetu!',
            message=f'Hi {user.name},\n\nWelcome to SevaSetu NGO Platform!\nStart making an impact.\n\nTeam SevaSetu',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email], fail_silently=False,
        )
    except Exception as e:
        logger.error(f"Failed to send welcome email: {e}")
