"""
SevaSetu — Account Serializers
Login, Register, User CRUD, Profile update ke liye serializers.
"""

from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, ActivityLog


class LoginSerializer(serializers.Serializer):
    """
    Login serializer — email ya phone number se login.
    Existing Node.js API ke 'identifier' field ko match karta hai.
    """
    identifier = serializers.CharField(help_text='Email ya phone number')
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        identifier = data.get('identifier', '').strip().lower()
        password = data.get('password')

        if not identifier or not password:
            raise serializers.ValidationError('Identifier aur password dono zaroori hain')

        # Pehle email se try karo, phir phone se
        user = User.objects.filter(email=identifier, is_active=True).first()
        if not user:
            user = User.objects.filter(phone=identifier, is_active=True).first()

        if not user or not user.check_password(password):
            raise serializers.ValidationError('Invalid credentials')

        data['user'] = user
        return data


class RegisterSerializer(serializers.ModelSerializer):
    """
    Registration serializer — naya volunteer account create karta hai.
    Email verification token bhi generate karta hai.
    """
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['name', 'email', 'phone', 'password', 'taluka', 'district']

    def validate(self, data):
        if not data.get('email') and not data.get('phone'):
            raise serializers.ValidationError('Email ya phone number zaroori hai')
        return data

    def create(self, validated_data):
        # User create karo with hashed password
        password = validated_data.pop('password')
        user = User(**validated_data, role='volunteer')
        user.set_password(password)
        user.save()
        return user


class UserSerializer(serializers.ModelSerializer):
    """
    User ka basic data — list views ke liye.
    Password include nahi hota (security ke liye).
    """

    class Meta:
        model = User
        fields = [
            'id', 'name', 'email', 'phone', 'role',
            'volunteer_id', 'taluka', 'district',
            'avatar', 'is_active', 'last_login', 'created_at',
        ]
        read_only_fields = ['id', 'volunteer_id', 'created_at', 'last_login']


class UserDetailSerializer(serializers.ModelSerializer):
    """
    User ka detailed data — admin ke volunteer detail page ke liye.
    """

    class Meta:
        model = User
        fields = [
            'id', 'name', 'email', 'phone', 'role',
            'volunteer_id', 'taluka', 'district',
            'avatar', 'is_active', 'email_verified',
            'last_login', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'volunteer_id', 'created_at', 'updated_at', 'last_login']


class CreateVolunteerSerializer(serializers.ModelSerializer):
    """
    Admin dwara naya volunteer create karne ka serializer.
    Password required hai.
    """
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['name', 'email', 'phone', 'password', 'taluka', 'district', 'role']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UpdateVolunteerSerializer(serializers.ModelSerializer):
    """
    Volunteer update serializer — admin ke liye.
    Password optional hai (sirf change karna ho tab).
    """
    password = serializers.CharField(write_only=True, min_length=6, required=False)

    class Meta:
        model = User
        fields = ['name', 'email', 'phone', 'taluka', 'district', 'is_active', 'password']

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """
    Volunteer apna profile update karne ke liye.
    Sirf name, taluka, district change kar sakta hai.
    """

    class Meta:
        model = User
        fields = ['name', 'taluka', 'district']


class ChangePasswordSerializer(serializers.Serializer):
    """
    Password change serializer — current password verify karke naya set karo.
    """
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=6)

    def validate_current_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError('Current password galat hai')
        return value


class ActivityLogSerializer(serializers.ModelSerializer):
    """ActivityLog data serialize karta hai admin dashboard ke liye"""
    user_name = serializers.CharField(source='user.name', read_only=True)

    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'user_name', 'action', 'target_model',
                  'target_id', 'details', 'ip_address', 'timestamp']
