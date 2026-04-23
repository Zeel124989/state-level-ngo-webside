"""
SevaSetu — Account Views
Auth (login, register, me, password) + Volunteer CRUD views.
Views thin hain — business logic services.py me hai.
"""

import logging
from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Q

from core.response import success_response, error_response, created_response, not_found_response
from core.pagination import StandardPagination
from .models import User
from .serializers import (
    LoginSerializer, RegisterSerializer, UserSerializer,
    UserDetailSerializer, CreateVolunteerSerializer,
    UpdateVolunteerSerializer, ProfileUpdateSerializer,
    ChangePasswordSerializer,
)
from .services import update_last_login, log_activity, get_client_ip, generate_email_verification_token
from .permissions import IsAdmin

logger = logging.getLogger('apps')


# ============================================================
# AUTH VIEWS — Login, Register, Me, Password Change
# ============================================================

class LoginView(APIView):
    """
    Ye API user ko login karta hai aur JWT token return karta hai.
    Email ya phone number dono se login ho sakta hai.
    POST /api/v1/auth/login/
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data['user']

        # JWT token pair generate karo (access + refresh)
        refresh = RefreshToken.for_user(user)

        # Last login update karo
        update_last_login(user)

        # Activity log me record karo
        log_activity(user, 'LOGIN', ip_address=get_client_ip(request))

        return success_response(
            data={
                'token': str(refresh.access_token),
                'refresh': str(refresh),
                'user': UserSerializer(user).data,
            },
            message=f'Welcome back, {user.name}!'
        )


class RegisterView(APIView):
    """
    Naya volunteer account create karta hai.
    Email verification token bhi generate karta hai.
    POST /api/v1/auth/register/
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        # Email verification token generate karo
        if user.email:
            token = generate_email_verification_token(user)
            # Celery task se async email bhejo (agar configured hai)
            try:
                from tasks.email_tasks import send_verification_email
                send_verification_email.delay(user.id, token)
            except Exception:
                logger.warning("Celery not available, skipping async email")

        # JWT token generate karo
        refresh = RefreshToken.for_user(user)

        log_activity(user, 'REGISTER', ip_address=get_client_ip(request))

        return created_response(
            data={
                'token': str(refresh.access_token),
                'refresh': str(refresh),
                'user': UserSerializer(user).data,
            },
            message='Account created successfully'
        )


class VerifyEmailView(APIView):
    """
    Email verification link pe click karne pe ye API call hoti hai.
    Token verify karke email_verified = True set karta hai.
    GET /api/v1/auth/verify-email/?token=xxx
    """
    permission_classes = [AllowAny]

    def get(self, request):
        from .services import verify_email_token

        token = request.query_params.get('token')
        if not token:
            return error_response('Verification token missing')

        user = verify_email_token(token)
        if user:
            return success_response(message='Email verified successfully')
        return error_response('Invalid or expired verification token')


class MeView(APIView):
    """
    Current logged-in user ka data return karta hai.
    GET /api/v1/auth/me/
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return success_response(data=UserSerializer(request.user).data)


class ChangePasswordView(APIView):
    """
    User apna password change kar sakta hai.
    Current password verify karke naya password set karta hai.
    PUT /api/v1/auth/update-password/
    """
    permission_classes = [IsAuthenticated]

    def put(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)

        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()

        log_activity(request.user, 'PASSWORD_CHANGED', ip_address=get_client_ip(request))

        return success_response(message='Password updated successfully')


# ============================================================
# VOLUNTEER MANAGEMENT VIEWS — Admin ke liye CRUD
# ============================================================

class VolunteerListCreateView(APIView):
    """
    Admin ke liye volunteer list aur create API.
    GET  /api/v1/users/          — paginated list with search & filter
    POST /api/v1/users/          — create new volunteer
    """
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        """Saare volunteers ki paginated list with search aur filter"""
        queryset = User.objects.filter(role='volunteer')

        # District filter
        district = request.query_params.get('district')
        if district:
            queryset = queryset.filter(district=district)

        # Taluka filter
        taluka = request.query_params.get('taluka')
        if taluka:
            queryset = queryset.filter(taluka=taluka)

        # Search — name, email, phone, volunteer_id me search karo
        search = request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(email__icontains=search) |
                Q(phone__icontains=search) |
                Q(volunteer_id__icontains=search)
            )

        # Pagination apply karo
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = UserSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    def post(self, request):
        """Naya volunteer create karo"""
        serializer = CreateVolunteerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        log_activity(
            request.user, 'VOLUNTEER_CREATED',
            target_model='User', target_id=user.id,
            details=f'Created volunteer: {user.name}',
            ip_address=get_client_ip(request)
        )

        return created_response(
            data=UserSerializer(user).data,
            message='Volunteer created successfully'
        )


class VolunteerDetailView(APIView):
    """
    Single volunteer ka detail, update, delete.
    GET    /api/v1/users/:id/
    PUT    /api/v1/users/:id/
    DELETE /api/v1/users/:id/
    """
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        try:
            return User.objects.get(pk=pk)
        except User.DoesNotExist:
            return None

    def get(self, request, pk):
        """Volunteer detail with event stats"""
        user = self.get_object(pk)
        if not user:
            return not_found_response('User not found')

        # Event stats aggregate karo
        from apps.events.models import Event
        from django.db.models import Count

        events = Event.objects.filter(posted_by=user).order_by('-date')[:10]
        event_stats_qs = Event.objects.filter(posted_by=user).values('status').annotate(count=Count('id'))

        event_stats = {'total': 0, 'approved': 0, 'pending': 0, 'rejected': 0}
        for stat in event_stats_qs:
            event_stats[stat['status']] = stat['count']
            event_stats['total'] += stat['count']

        from apps.events.serializers import EventListSerializer
        return success_response(data={
            'user': UserDetailSerializer(user).data,
            'events': EventListSerializer(events, many=True).data,
            'eventStats': event_stats,
        })

    def put(self, request, pk):
        """Volunteer update karo"""
        user = self.get_object(pk)
        if not user:
            return not_found_response('User not found')

        serializer = UpdateVolunteerSerializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        log_activity(
            request.user, 'VOLUNTEER_UPDATED',
            target_model='User', target_id=user.id,
            details=f'Updated volunteer: {user.name}',
            ip_address=get_client_ip(request)
        )

        return success_response(data=UserSerializer(user).data, message='Volunteer updated')

    def delete(self, request, pk):
        """Volunteer delete karo (admin cannot delete admin)"""
        user = self.get_object(pk)
        if not user:
            return not_found_response('User not found')

        if user.role == 'admin':
            return error_response('Cannot delete admin user')

        log_activity(
            request.user, 'VOLUNTEER_DELETED',
            target_model='User', target_id=user.id,
            details=f'Deleted volunteer: {user.name}',
            ip_address=get_client_ip(request)
        )

        user.delete()
        return success_response(message='Volunteer deleted')


class ProfileView(APIView):
    """
    Logged-in user apna profile dekh aur update kar sakta hai.
    GET /api/v1/users/profile/
    PUT /api/v1/users/profile/
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return success_response(data=UserSerializer(request.user).data)

    def put(self, request):
        serializer = ProfileUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return success_response(data=UserSerializer(user).data)
