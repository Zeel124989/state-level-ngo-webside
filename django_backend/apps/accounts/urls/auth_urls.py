"""
SevaSetu — Auth URL Patterns
Login, Register, Me, Password, Email Verification
"""

from django.urls import path
from apps.accounts.views import (
    LoginView, RegisterView, VerifyEmailView,
    MeView, ChangePasswordView,
)

urlpatterns = [
    # POST /api/v1/auth/login/
    path('login/', LoginView.as_view(), name='auth-login'),

    # POST /api/v1/auth/register/
    path('register/', RegisterView.as_view(), name='auth-register'),

    # GET /api/v1/auth/verify-email/?token=xxx
    path('verify-email/', VerifyEmailView.as_view(), name='auth-verify-email'),

    # GET /api/v1/auth/me/
    path('me/', MeView.as_view(), name='auth-me'),

    # PUT /api/v1/auth/update-password/
    path('update-password/', ChangePasswordView.as_view(), name='auth-update-password'),
]
