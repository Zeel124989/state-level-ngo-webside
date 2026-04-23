"""
SevaSetu — Event API Tests
Event creation, listing, approval workflow ke tests.
"""
import pytest
from datetime import date
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.events.models import Event


@pytest.mark.django_db
class TestEventModel:
    """Event model tests"""

    def setup_method(self):
        self.user = User.objects.create_user(
            name='Vol', email='vol@test.com', password='test123',
            taluka='Surat City', district='Surat', role='volunteer',
        )

    def test_create_event(self):
        """Event create hona chahiye"""
        event = Event.objects.create(
            title='Test Event', description='Test description',
            taluka='Surat City', district='Surat',
            date=date.today(), posted_by=self.user,
        )
        assert event.id is not None
        assert event.status == 'pending'

    def test_event_default_status(self):
        """Naya event pending status me hona chahiye"""
        event = Event.objects.create(
            title='New Event', description='Desc',
            taluka='Surat', district='Surat',
            date=date.today(), posted_by=self.user,
        )
        assert event.status == 'pending'


@pytest.mark.django_db
class TestEventAPI:
    """Event API tests"""

    def setup_method(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            name='Admin', email='admin@test.com', password='admin123',
            taluka='Ahmedabad City', district='Ahmedabad', role='admin',
        )
        self.volunteer = User.objects.create_user(
            name='Vol', email='vol@test.com', password='vol123',
            taluka='Surat City', district='Surat', role='volunteer',
        )

    def _login_as(self, email, password):
        login = self.client.post('/api/v1/auth/login/', {'identifier': email, 'password': password})
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {login.data["data"]["token"]}')

    def test_public_events(self):
        """Public events bina auth ke accessible hone chahiye"""
        response = self.client.get('/api/v1/events/public/')
        assert response.status_code == 200
        assert 'highlighted' in response.data['data']

    def test_admin_list_events(self):
        """Admin ko saare events dikhne chahiye"""
        self._login_as('admin@test.com', 'admin123')
        response = self.client.get('/api/v1/events/')
        assert response.status_code == 200

    def test_volunteer_cannot_access_admin_list(self):
        """Volunteer ko admin event list nahi milni chahiye"""
        self._login_as('vol@test.com', 'vol123')
        response = self.client.get('/api/v1/events/')
        assert response.status_code == 403

    def test_event_review(self):
        """Admin event approve kar sakta hai"""
        event = Event.objects.create(
            title='Review Test', description='Test',
            taluka='Surat', district='Surat',
            date=date.today(), posted_by=self.volunteer,
        )
        self._login_as('admin@test.com', 'admin123')
        response = self.client.patch(f'/api/v1/events/{event.id}/review/', {
            'action': 'approve', 'is_highlighted': True,
        })
        assert response.status_code == 200
        assert response.data['data']['status'] == 'approved'
