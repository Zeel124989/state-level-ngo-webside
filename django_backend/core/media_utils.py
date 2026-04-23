"""
SevaSetu — Media Utilities
File validation, image compression, aur cloud upload ke liye reusable utilities.
"""

import os
import io
import uuid
import logging
from PIL import Image
from django.conf import settings
from django.core.exceptions import ValidationError

logger = logging.getLogger('apps')


def validate_file(file):
    """
    File type aur size validate karta hai.
    Sirf allowed image types aur max size tak allow karega.
    """
    # File size check karo — 10MB limit
    if file.size > settings.MAX_UPLOAD_SIZE:
        max_mb = settings.MAX_UPLOAD_SIZE / (1024 * 1024)
        raise ValidationError(f'File too large. Maximum size is {max_mb}MB')

    # File type check karo — sirf images allowed hain
    if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
        allowed = ', '.join(settings.ALLOWED_IMAGE_TYPES)
        raise ValidationError(f'Invalid file type. Allowed types: {allowed}')

    return True


def compress_image(image_file, quality=85, max_width=1200, max_height=900):
    """
    Image ko compress karta hai upload se pehle.
    Size reduce hota hai bina quality kharab kiye.

    Args:
        image_file: Django UploadedFile object
        quality: JPEG compression quality (1-100)
        max_width: Maximum width in pixels
        max_height: Maximum height in pixels

    Returns:
        io.BytesIO: Compressed image buffer
    """
    try:
        img = Image.open(image_file)

        # EXIF orientation fix karo (mobile photos ke liye zaroori)
        try:
            from PIL import ImageOps
            img = ImageOps.exif_transpose(img)
        except Exception:
            pass

        # Resize karo agar bahut bada hai
        img.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)

        # RGBA to RGB convert karo (JPEG ke liye zaroori)
        if img.mode in ('RGBA', 'P'):
            img = img.convert('RGB')

        # Compressed image ko buffer me save karo
        buffer = io.BytesIO()
        img.save(buffer, format='JPEG', quality=quality, optimize=True)
        buffer.seek(0)

        logger.info(f"Image compressed: {image_file.name} -> {buffer.getbuffer().nbytes} bytes")
        return buffer

    except Exception as e:
        logger.error(f"Image compression failed: {e}")
        # Compression fail hone pe original file return karo
        image_file.seek(0)
        return image_file


def generate_unique_filename(original_name):
    """
    Unique filename generate karta hai collision avoid karne ke liye.
    Format: uuid_originalname.ext
    """
    ext = os.path.splitext(original_name)[1].lower()
    unique_name = f"{uuid.uuid4().hex[:12]}{ext}"
    return unique_name


def get_upload_path(instance, filename):
    """
    Dynamic upload path generate karta hai.
    Format: uploads/events/2024/01/unique_filename.jpg
    """
    from django.utils import timezone
    now = timezone.now()
    new_filename = generate_unique_filename(filename)
    return f"uploads/events/{now.year}/{now.month:02d}/{new_filename}"
