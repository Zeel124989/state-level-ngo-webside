"""
SevaSetu — User & ActivityLog Models
Custom User model jo email/phone se login support karta hai.
ActivityLog admin actions track karta hai.
"""

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from core.constants import DISTRICT_CHOICES, ROLE_CHOICES


class UserManager(BaseUserManager):
    """
    Custom user manager — email ya phone se user create karta hai.
    Django ka default username-based system replace karta hai.
    """

    def create_user(self, password=None, **extra_fields):
        """Normal user create karta hai — volunteer ya admin"""
        email = extra_fields.get('email')
        phone = extra_fields.get('phone')

        if not email and not phone:
            raise ValueError('Email ya phone number dena zaroori hai')

        if email:
            extra_fields['email'] = self.normalize_email(email)

        user = self.model(**extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        """Django admin superuser create karta hai"""
        extra_fields.setdefault('role', 'admin')
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('taluka', 'Ahmedabad City')
        extra_fields.setdefault('district', 'Ahmedabad')

        return self.create_user(email=email, password=password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom User model — SevaSetu platform ka main user.
    Email ya phone number se login kar sakta hai.
    Role-based access: admin ya volunteer.
    """

    name = models.CharField(max_length=100, verbose_name='Full Name')
    email = models.EmailField(unique=True, null=True, blank=True)
    phone = models.CharField(max_length=10, unique=True, null=True, blank=True,
                             help_text='10-digit Indian phone number')

    password = models.CharField(max_length=128)

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='volunteer')

    # Auto-generated volunteer ID — VOL-001, ADM-001
    volunteer_id = models.CharField(max_length=20, unique=True, null=True, blank=True,
                                    verbose_name='Volunteer/Admin ID')

    # Gujarat location
    taluka = models.CharField(max_length=100)
    district = models.CharField(max_length=100, choices=DISTRICT_CHOICES)

    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)

    # Status fields
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)  # Django admin access
    email_verified = models.BooleanField(default=False)
    email_verification_token = models.CharField(max_length=100, null=True, blank=True)

    last_login = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    # Email ko primary login field banao
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    class Meta:
        db_table = 'users'
        ordering = ['-created_at']
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return f"{self.name} ({self.volunteer_id or self.email})"

    @property
    def is_admin(self):
        """Check karo user admin hai ya nahi"""
        return self.role == 'admin'

    @property
    def is_volunteer(self):
        """Check karo user volunteer hai ya nahi"""
        return self.role == 'volunteer'


class ActivityLog(models.Model):
    """
    Admin actions ka log — audit trail ke liye.
    Kon user ne kya action kiya, kab kiya — sab track hota hai.
    """

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='activity_logs')
    action = models.CharField(max_length=200)
    target_model = models.CharField(max_length=100, null=True, blank=True)
    target_id = models.CharField(max_length=100, null=True, blank=True)
    details = models.TextField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'activity_logs'
        ordering = ['-timestamp']
        verbose_name = 'Activity Log'
        verbose_name_plural = 'Activity Logs'

    def __str__(self):
        return f"{self.user} — {self.action} — {self.timestamp}"
