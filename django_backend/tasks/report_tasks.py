"""
SevaSetu — Report Tasks (Celery)
Ye Celery task background me PDF generate karega.
Monthly report auto-generation Celery Beat se hota hai.
"""
import logging
from celery import shared_task

logger = logging.getLogger('apps')


@shared_task(name='tasks.report_tasks.generate_monthly_report_task')
def generate_monthly_report_task(month=None, year=None):
    """
    Ye Celery task har mahine ki 1 tarikh ko auto report generate karta hai.
    Celery Beat schedule se trigger hota hai.
    """
    from django.utils import timezone
    from apps.reports.services import generate_monthly_report

    if not month or not year:
        now = timezone.now()
        # Previous month ka report generate karo
        if now.month == 1:
            month, year = 12, now.year - 1
        else:
            month, year = now.month - 1, now.year

    logger.info(f"⏰ Auto-generating report for {month}/{year}")
    try:
        report = generate_monthly_report(month, year)
        logger.info(f"✅ Monthly report generated: {month}/{year}")
        return f"Report generated for {month}/{year}"
    except Exception as e:
        logger.error(f"❌ Report generation failed: {e}")
        raise
