"""
SevaSetu — Celery Configuration
Background tasks ke liye Celery app setup — emails, reports, image processing
"""

import os
from celery import Celery
from celery.schedules import crontab

# Django settings module set karo
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

# Celery app create karo
app = Celery('sevasetu')

# Django settings se Celery config load karo
app.config_from_object('django.conf:settings', namespace='CELERY')

# Saare apps ke tasks automatically discover karo
app.autodiscover_tasks(['tasks'])

# ============================================================
# CELERY BEAT SCHEDULE — Periodic tasks
# Har mahine ki 1 tarikh ko report generate hoga
# ============================================================
app.conf.beat_schedule = {
    'generate-monthly-report': {
        'task': 'tasks.report_tasks.generate_monthly_report_task',
        'schedule': crontab(hour=0, minute=0, day_of_month=1),
    },
}


@app.task(bind=True)
def debug_task(self):
    """Debug task — testing ke liye"""
    print(f'Request: {self.request!r}')
