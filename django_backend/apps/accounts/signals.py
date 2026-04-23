"""
SevaSetu — Account Signals
User save hone pe automatically volunteer ID generate karta hai.
"""

from django.db.models.signals import pre_save
from django.dispatch import receiver
from .models import User
import logging

logger = logging.getLogger('apps')


@receiver(pre_save, sender=User)
def generate_volunteer_id(sender, instance, **kwargs):
    """
    Naya user create hone pe auto volunteer ID generate karo.
    Admin ke liye: ADM-001, ADM-002...
    Volunteer ke liye: VOL-001, VOL-002...
    """
    if not instance.pk and not instance.volunteer_id:
        prefix = 'ADM' if instance.role == 'admin' else 'VOL'
        count = User.objects.filter(role=instance.role).count()
        instance.volunteer_id = f"{prefix}-{str(count + 1).zfill(3)}"
        logger.info(f"Generated volunteer ID: {instance.volunteer_id} for {instance.name}")
