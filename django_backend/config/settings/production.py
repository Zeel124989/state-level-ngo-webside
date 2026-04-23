"""
Production Settings — Live server ke liye
PostgreSQL, SMTP email, Redis cache, security headers ON
"""

from .base import *  # noqa: F401, F403

# Debug OFF in production — sensitive data leak nahi hoga
DEBUG = False

# PostgreSQL required in production
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': env('DB_NAME', default='sevasetu_db'),
        'USER': env('DB_USER', default='postgres'),
        'PASSWORD': env('DB_PASSWORD', default=''),
        'HOST': env('DB_HOST', default='localhost'),
        'PORT': env('DB_PORT', default='5432'),
    }
}

# SMTP Email — production me actual email bhejega
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'

# Security headers — production me strict security zaroori hai
SECURE_SSL_REDIRECT = env.bool('SECURE_SSL_REDIRECT', default=True)
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000  # 1 year
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

# Redis caching — production me performance ke liye zaroori
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.redis.RedisCache',
        'LOCATION': env('REDIS_URL', default='redis://localhost:6379/1'),
        'TIMEOUT': 300,
    }
}

# Static files
STATIC_ROOT = BASE_DIR / 'staticfiles'
