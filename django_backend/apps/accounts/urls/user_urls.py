"""
SevaSetu — User/Volunteer URL Patterns
Volunteer CRUD (admin) + Profile (self)
"""

from django.urls import path
from apps.accounts.views import (
    VolunteerListCreateView, VolunteerDetailView, ProfileView,
)

urlpatterns = [
    # GET/PUT /api/v1/users/profile/
    path('profile/', ProfileView.as_view(), name='user-profile'),

    # GET/POST /api/v1/users/
    path('', VolunteerListCreateView.as_view(), name='volunteer-list-create'),

    # GET/PUT/DELETE /api/v1/users/:id/
    path('<int:pk>/', VolunteerDetailView.as_view(), name='volunteer-detail'),
]
