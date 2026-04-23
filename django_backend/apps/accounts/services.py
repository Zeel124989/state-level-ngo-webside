"""
SevaSetu — Account Services
Business logic layer — views thin rakhne ke liye saari logic yahan hai.
"""

import uuid
import logging
from django.utils import timezone
from .models import User, ActivityLog

logger = logging.getLogger('apps')
activity_logger = logging.getLogger('activity')


def generate_email_verification_token(user):
    """
    Email verification ke liye unique token generate karta hai.
    User ko email me ye token bheja jaata hai.
    """
    token = uuid.uuid4().hex
    user.email_verification_token = token
    user.save(update_fields=['email_verification_token'])
    logger.info(f"Email verification token generated for user: {user.email}")
    return token


def verify_email_token(token):
    """
    Email verification token validate karta hai.
    Token match hone pe email_verified = True set karta hai.
    """
    try:
        user = User.objects.get(email_verification_token=token, email_verified=False)
        user.email_verified = True
        user.email_verification_token = None
        user.save(update_fields=['email_verified', 'email_verification_token'])
        logger.info(f"Email verified for user: {user.email}")
        return user
    except User.DoesNotExist:
        logger.warning(f"Invalid email verification token: {token}")
        return None


def update_last_login(user):
    """
    User ka last login timestamp update karta hai.
    """
    user.last_login = timezone.now()
    user.save(update_fields=['last_login'])


def log_activity(user, action, target_model=None, target_id=None, details=None, ip_address=None):
    """
    Admin action ka log create karta hai — audit trail ke liye.
    Important actions jaise user approval, event creation track hote hain.
    """
    ActivityLog.objects.create(
        user=user,
        action=action,
        target_model=target_model,
        target_id=str(target_id) if target_id else None,
        details=details,
        ip_address=ip_address,
    )
    activity_logger.info(f"[{user}] {action} -> {target_model}:{target_id}")


def get_client_ip(request):
    """
    Request se client ka IP address nikalta hai.
    Proxy/load balancer ke peeche bhi kaam karta hai.
    """
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')
