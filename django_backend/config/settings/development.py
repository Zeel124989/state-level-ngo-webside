"""
Development Settings — Local development ke liye
SQLite database, console email, debug mode ON
"""

from .base import *  # noqa: F401, F403

# Debug mode ON for development
DEBUG = True

# SQLite use karo development me — PostgreSQL install karne ki zaroorat nahi
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Email console pe dikhao — actual email nahi bhejega
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# CORS — development me sab allow karo
CORS_ALLOW_ALL_ORIGINS = True

# Caching — development me local memory cache use karo (Redis optional)
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
        'LOCATION': 'sevasetu-dev-cache',
    }
}

# Throttling development me loose rakho
REST_FRAMEWORK_THROTTLE = {
    'anon': '100/minute',
    'user': '500/minute',
}

# Media files local store karo
STORAGE_MODE = 'local'
