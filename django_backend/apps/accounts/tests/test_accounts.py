"""
SevaSetu — Account Model & API Tests
User creation, login, volunteer CRUD ke tests.
"""
import pytest
from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User


@pytest.mark.django_db
class TestUserModel:
    """User model ke unit tests"""

    def test_create_volunteer(self):
        """Volunteer create hona chahiye with auto-generated ID"""
        user = User.objects.create_user(
            name='Test User', email='test@test.com',
            password='test123', taluka='Surat City',
            district='Surat', role='volunteer',
        )
        assert user.id is not None
        assert user.role == 'volunteer'
        assert user.check_password('test123')
        assert user.is_active is True

    def test_create_admin(self):
        """Admin create hona chahiye"""
        admin = User.objects.create_user(
            name='Admin', email='admin@test.com',
            password='admin123', taluka='Ahmedabad City',
            district='Ahmedabad', role='admin',
        )
        assert admin.role == 'admin'
        assert admin.is_admin is True

    def test_email_or_phone_required(self):
        """Email ya phone bina user nahi ban sakta"""
        with pytest.raises(ValueError):
            User.objects.create_user(
                name='No Contact', password='test123',
                taluka='Surat', district='Surat',
            )


@pytest.mark.django_db
class TestAuthAPI:
    """Auth API endpoint tests"""

    def setup_method(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            name='Test Volunteer', email='volunteer@test.com',
            password='password123', taluka='Surat City',
            district='Surat', role='volunteer',
        )

    def test_login_success(self):
        """Valid credentials se login hona chahiye"""
        response = self.client.post('/api/v1/auth/login/', {
            'identifier': 'volunteer@test.com',
            'password': 'password123',
        })
        assert response.status_code == 200
        assert response.data['success'] is True
        assert 'token' in response.data['data']
        assert response.data['data']['user']['email'] == 'volunteer@test.com'

    def test_login_invalid_password(self):
        """Galat password se login nahi hona chahiye"""
        response = self.client.post('/api/v1/auth/login/', {
            'identifier': 'volunteer@test.com',
            'password': 'wrongpassword',
        })
        assert response.status_code == 400

    def test_me_endpoint(self):
        """Authenticated user ka data return hona chahiye"""
        login = self.client.post('/api/v1/auth/login/', {
            'identifier': 'volunteer@test.com',
            'password': 'password123',
        })
        token = login.data['data']['token']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = self.client.get('/api/v1/auth/me/')
        assert response.status_code == 200
        assert response.data['data']['name'] == 'Test Volunteer'

    def test_unauthorized_access(self):
        """Bina token ke protected endpoint nahi milna chahiye"""
        response = self.client.get('/api/v1/auth/me/')
        assert response.status_code == 401


@pytest.mark.django_db
class TestVolunteerAPI:
    """Volunteer CRUD API tests"""

    def setup_method(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            name='Admin', email='admin@test.com',
            password='admin123', taluka='Ahmedabad City',
            district='Ahmedabad', role='admin',
        )
        # Admin login
        login = self.client.post('/api/v1/auth/login/', {
            'identifier': 'admin@test.com', 'password': 'admin123',
        })
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {login.data["data"]["token"]}')

    def test_list_volunteers(self):
        """Admin ko volunteer list milni chahiye"""
        response = self.client.get('/api/v1/users/')
        assert response.status_code == 200
        assert response.data['success'] is True

    def test_create_volunteer(self):
        """Admin naya volunteer create kar sakta hai"""
        response = self.client.post('/api/v1/users/', {
            'name': 'New Vol', 'email': 'newvol@test.com',
            'password': 'vol123', 'taluka': 'Rajkot',
            'district': 'Rajkot',
        })
        assert response.status_code == 201
        assert response.data['data']['name'] == 'New Vol'
