"""
SevaSetu — Root URL Configuration
Saare API endpoints /api/v1/ ke under organized hain
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

# API v1 ke saare URL patterns
api_v1_patterns = [
    path('auth/', include('apps.accounts.urls.auth_urls')),
    path('users/', include('apps.accounts.urls.user_urls')),
    path('events/', include('apps.events.urls')),
    path('reports/', include('apps.reports.urls')),
    path('notifications/', include('apps.notifications.urls')),
    path('analytics/', include('apps.analytics.urls')),
    path('exports/', include('apps.exports.urls')),
]

urlpatterns = [
    # Django admin panel
    path('admin/', admin.site.urls),

    # API v1 — versioned endpoints
    path('api/v1/', include(api_v1_patterns)),

    # Health check endpoint — monitoring ke liye
    path('api/health/', lambda request: __import__('django.http', fromlist=['JsonResponse']).JsonResponse({
        'status': 'OK',
        'timestamp': __import__('django.utils.timezone', fromlist=['now']).now().isoformat(),
    })),
]

# Development me media files serve karo
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
