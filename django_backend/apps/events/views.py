"""
SevaSetu — Event Views
Public events, CRUD, approval workflow, highlighting, dashboard stats.
"""
import json
import logging
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from django.db.models import Q, F

from core.response import success_response, error_response, created_response, not_found_response, forbidden_response
from core.pagination import StandardPagination
from apps.accounts.permissions import IsAdmin
from apps.accounts.services import log_activity, get_client_ip
from .models import Event, EventMedia
from .serializers import (
    EventListSerializer, EventDetailSerializer,
    EventCreateSerializer, EventUpdateSerializer, EventReviewSerializer,
)
from .services import create_event_with_media, review_event, get_dashboard_stats, get_public_events

logger = logging.getLogger('apps')


class PublicEventView(APIView):
    """GET /api/v1/events/public/ — homepage ke liye public events"""
    permission_classes = [AllowAny]

    def get(self, request):
        data = get_public_events()
        return success_response(data={
            'highlighted': EventListSerializer(data['highlighted'], many=True).data,
            'upcoming': EventListSerializer(data['upcoming'], many=True).data,
            'gallery': EventListSerializer(data['gallery'], many=True).data,
        })


class EventListView(APIView):
    """GET /api/v1/events/ — admin ke liye saare events with filters"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        qs = Event.objects.select_related('posted_by', 'approved_by').prefetch_related('media')
        status_filter = request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        district = request.query_params.get('district')
        if district:
            qs = qs.filter(district=district)
        taluka = request.query_params.get('taluka')
        if taluka:
            qs = qs.filter(taluka=taluka)
        volunteer = request.query_params.get('volunteer')
        if volunteer:
            qs = qs.filter(posted_by_id=volunteer)
        search = request.query_params.get('search')
        if search:
            qs = qs.filter(Q(title__icontains=search) | Q(description__icontains=search))
        qs = qs.order_by('-created_at')
        paginator = StandardPagination()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(EventListSerializer(page, many=True).data)


class MyEventsView(APIView):
    """GET /api/v1/events/my-events/ — volunteer ke apne events"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        events = Event.objects.filter(posted_by=request.user).select_related('approved_by').prefetch_related('media').order_by('-created_at')
        return success_response(data=EventListSerializer(events, many=True).data)


class EventCreateView(APIView):
    """POST /api/v1/events/ — naya event create karo"""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = EventCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        platforms = request.data.get('platforms')
        if isinstance(platforms, str):
            try:
                serializer.validated_data['platforms'] = json.loads(platforms)
            except (json.JSONDecodeError, TypeError):
                serializer.validated_data['platforms'] = []
        is_upcoming = request.data.get('isUpcoming')
        if isinstance(is_upcoming, str):
            serializer.validated_data['is_upcoming'] = is_upcoming.lower() == 'true'
        files = request.FILES.getlist('media')
        event = create_event_with_media(user=request.user, validated_data=serializer.validated_data, files=files)
        log_activity(request.user, 'EVENT_CREATED', target_model='Event', target_id=event.id, ip_address=get_client_ip(request))
        event.refresh_from_db()
        return created_response(data=EventDetailSerializer(event).data, message='Event submitted for approval')


class EventDetailView(APIView):
    """GET/PUT/DELETE /api/v1/events/:id/"""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_object(self, pk):
        try:
            return Event.objects.select_related('posted_by', 'approved_by').prefetch_related('media').get(pk=pk)
        except Event.DoesNotExist:
            return None

    def get(self, request, pk):
        event = self.get_object(pk)
        if not event:
            return not_found_response('Event not found')
        if request.user.role == 'volunteer' and event.posted_by != request.user:
            return forbidden_response('Not authorized')
        Event.objects.filter(pk=pk).update(views=F('views') + 1)
        return success_response(data=EventDetailSerializer(event).data)

    def put(self, request, pk):
        event = self.get_object(pk)
        if not event:
            return not_found_response('Event not found')
        if request.user.role == 'volunteer':
            if event.posted_by != request.user:
                return forbidden_response('Not authorized')
            if event.status != 'pending':
                return error_response('Cannot edit approved/rejected event')
        serializer = EventUpdateSerializer(event, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        event = serializer.save()
        return success_response(data=EventDetailSerializer(event).data)

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return forbidden_response('Admin access required')
        event = self.get_object(pk)
        if not event:
            return not_found_response('Event not found')
        log_activity(request.user, 'EVENT_DELETED', target_model='Event', target_id=event.id, ip_address=get_client_ip(request))
        event.delete()
        return success_response(message='Event deleted')


class EventReviewView(APIView):
    """PATCH /api/v1/events/:id/review/ — approve ya reject"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def patch(self, request, pk):
        try:
            event = Event.objects.select_related('posted_by').get(pk=pk)
        except Event.DoesNotExist:
            return not_found_response('Event not found')
        serializer = EventReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        action = serializer.validated_data['action']
        event = review_event(
            event=event, reviewer=request.user, action=action,
            rejection_reason=serializer.validated_data.get('rejection_reason'),
            is_highlighted=serializer.validated_data.get('is_highlighted', False),
        )
        log_activity(request.user, f'EVENT_{action.upper()}D', target_model='Event', target_id=event.id, ip_address=get_client_ip(request))
        return success_response(data=EventDetailSerializer(event).data, message=f'Event {event.status} successfully')


class EventHighlightView(APIView):
    """PATCH /api/v1/events/:id/highlight/ — toggle highlight"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def patch(self, request, pk):
        try:
            event = Event.objects.get(pk=pk)
        except Event.DoesNotExist:
            return not_found_response('Event not found')
        if event.status != 'approved':
            return error_response('Only approved events can be highlighted')
        event.is_highlighted = not event.is_highlighted
        event.save(update_fields=['is_highlighted'])
        from django.core.cache import cache
        cache.delete('public_events')
        return success_response(data=EventDetailSerializer(event).data)


class DashboardStatsView(APIView):
    """GET /api/v1/events/stats/ — admin dashboard statistics"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        return success_response(data=get_dashboard_stats())
