"""
SevaSetu — Media Tasks (Celery)
Image compression aur processing background me hoti hai.
"""
import logging
from celery import shared_task

logger = logging.getLogger('apps')


@shared_task(name='tasks.media_tasks.process_image')
def process_image(media_id):
    """
    Ye Celery task background me image compress aur optimize karega.
    Upload ke baad async processing hoti hai.
    """
    from apps.events.models import EventMedia
    from core.media_utils import compress_image

    try:
        media = EventMedia.objects.get(id=media_id)
        if media.file:
            compressed = compress_image(media.file)
            media.file.save(media.filename, compressed, save=True)
            logger.info(f"Image processed: {media.filename}")
    except EventMedia.DoesNotExist:
        logger.error(f"Media not found: {media_id}")
    except Exception as e:
        logger.error(f"Image processing failed: {e}")
