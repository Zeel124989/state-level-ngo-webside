"""
SevaSetu — Event Serializers
List, Detail, Create, Review, Highlight ke liye alag-alag serializers.
"""

from rest_framework import serializers
from .models import Event, EventMedia
from apps.accounts.serializers import UserSerializer


class EventMediaSerializer(serializers.ModelSerializer):
    """Event media (images) ka data serialize karta hai"""
    url = serializers.SerializerMethodField()

    class Meta:
        model = EventMedia
        fields = ['id', 'url', 'public_id', 'media_type', 'filename', 'uploaded_at']

    def get_url(self, obj):
        """Media URL return karo — local file ya cloud URL"""
        return obj.media_url


class EventListSerializer(serializers.ModelSerializer):
    """
    Event list view ke liye — basic info + poster by user data.
    Admin dashboard aur volunteer dashboard dono me use hota hai.
    """
    posted_by = UserSerializer(read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.name', read_only=True, default=None)
    media = EventMediaSerializer(many=True, read_only=True)

    # Location ko nested format me bhejo (frontend compatibility)
    location = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id', 'title', 'description', 'location', 'date',
            'posted_by', 'status', 'rejection_reason', 'platforms',
            'media', 'is_highlighted', 'is_upcoming',
            'approved_by_name', 'approved_at', 'views', 'tags',
            'created_at', 'updated_at',
        ]

    def get_location(self, obj):
        """Frontend ke expected format: { taluka, district }"""
        return {
            'taluka': obj.taluka,
            'district': obj.district,
        }


class EventDetailSerializer(EventListSerializer):
    """
    Event detail view — list se zyada detailed data.
    Single event page ke liye use hota hai.
    """
    approved_by = UserSerializer(read_only=True)

    class Meta(EventListSerializer.Meta):
        fields = EventListSerializer.Meta.fields + ['approved_by']


class EventCreateSerializer(serializers.ModelSerializer):
    """
    Event create serializer — volunteer naya event submit karta hai.
    Multipart form data handle karta hai (images ke saath).
    """
    platforms = serializers.JSONField(required=False, default=list)

    class Meta:
        model = Event
        fields = ['title', 'description', 'taluka', 'district', 'date', 'platforms', 'is_upcoming']

    def create(self, validated_data):
        """Event create karo with pending status"""
        validated_data['status'] = 'pending'
        return super().create(validated_data)


class EventUpdateSerializer(serializers.ModelSerializer):
    """Event update serializer — partial updates allowed"""
    platforms = serializers.JSONField(required=False)

    class Meta:
        model = Event
        fields = ['title', 'description', 'taluka', 'district', 'date', 'platforms', 'is_upcoming']


class EventReviewSerializer(serializers.Serializer):
    """
    Event review serializer — admin approve ya reject karta hai.
    Action required hai, rejection_reason optional.
    """
    action = serializers.ChoiceField(choices=['approve', 'reject'])
    rejection_reason = serializers.CharField(required=False, allow_blank=True)
    is_highlighted = serializers.BooleanField(required=False, default=False)

    def validate(self, data):
        if data['action'] == 'reject' and not data.get('rejection_reason'):
            # Rejection reason optional hai but recommended
            pass
        return data
