"""
SevaSetu — RBAC Permissions
Role-Based Access Control — admin aur volunteer ke liye alag permissions.
"""

from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    """
    Sirf admin users ko access deta hai.
    Volunteer dashboard, user management jaisi APIs ke liye.
    """
    message = 'Admin access required'

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )


class IsVolunteer(BasePermission):
    """
    Sirf volunteer users ko access deta hai.
    Event creation jaisi APIs ke liye.
    """
    message = 'Volunteer access required'

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'volunteer'
        )


class IsOwnerOrAdmin(BasePermission):
    """
    Object-level permission — user apna data edit kar sakta hai,
    ya admin kisi ka bhi data edit kar sakta hai.
    """
    message = 'You can only access your own resources'

    def has_object_permission(self, request, view, obj):
        # Admin ko full access
        if request.user.role == 'admin':
            return True

        # Owner check — object ka user field match karna chahiye
        if hasattr(obj, 'posted_by'):
            return obj.posted_by == request.user
        if hasattr(obj, 'user'):
            return obj.user == request.user

        return obj == request.user


class IsAdminOrReadOnly(BasePermission):
    """
    Admin ko full access, baaki sirf read access.
    Public APIs ke liye useful hai.
    """
    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )
