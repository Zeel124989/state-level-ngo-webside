"""
SevaSetu — Database Seeder Management Command
Demo data create karta hai — admin + volunteers + events.
Usage: python manage.py seed_data
"""
from django.core.management.base import BaseCommand
from apps.accounts.models import User
from apps.events.models import Event, EventMedia
from datetime import date, timedelta
import logging

logger = logging.getLogger('apps')


class Command(BaseCommand):
    help = 'Seed database with demo data — admin, volunteers, and sample events'

    def handle(self, *args, **options):
        self.stdout.write('[SEED] Seeding database...')

        # Purana data delete karo
        Event.objects.all().delete()
        User.objects.all().delete()
        self.stdout.write('  Cleared existing data')

        # Admin create karo
        admin = User.objects.create_user(
            name='Admin User',
            email='admin@ngo.org',
            phone='9000000001',
            password='admin123',
            role='admin',
            volunteer_id='ADM-001',
            taluka='Ahmedabad City',
            district='Ahmedabad',
            is_staff=True,
            email_verified=True,
        )
        self.stdout.write(f'  [OK] Admin created: {admin.email}')

        # Volunteer 1
        vol1 = User.objects.create_user(
            name='Rahul Patel',
            email='rahul@ngo.org',
            phone='9000000002',
            password='volunteer123',
            role='volunteer',
            volunteer_id='VOL-001',
            taluka='Gandhinagar',
            district='Gandhinagar',
            email_verified=True,
        )
        self.stdout.write(f'  [OK] Volunteer created: {vol1.email}')

        # Volunteer 2
        vol2 = User.objects.create_user(
            name='Priya Shah',
            email='priya@ngo.org',
            phone='9000000003',
            password='volunteer123',
            role='volunteer',
            volunteer_id='VOL-002',
            taluka='Surat City',
            district='Surat',
            email_verified=True,
        )
        self.stdout.write(f'  [OK] Volunteer created: {vol2.email}')

        # Sample events
        Event.objects.create(
            title='Tree Plantation Drive',
            description='Planted 500 trees in the local community park to promote greenery.',
            taluka='Gandhinagar', district='Gandhinagar',
            date=date(2024, 11, 15),
            posted_by=vol1, status='approved',
            platforms=['instagram', 'facebook'],
            is_highlighted=True,
            approved_by=admin, approved_at='2024-11-16T00:00:00Z',
        )

        Event.objects.create(
            title='Blood Donation Camp',
            description='Organized a blood donation camp collecting 120 units of blood for local hospitals.',
            taluka='Surat City', district='Surat',
            date=date(2024, 12, 5),
            posted_by=vol2, status='approved',
            platforms=['instagram', 'facebook', 'whatsapp'],
            is_highlighted=True,
            approved_by=admin, approved_at='2024-12-06T00:00:00Z',
        )

        Event.objects.create(
            title='Literacy Workshop',
            description='Educational workshop for underprivileged children to improve literacy skills.',
            taluka='Ahmedabad City', district='Ahmedabad',
            date=date(2025, 1, 20),
            posted_by=vol1, status='pending',
            platforms=['whatsapp'],
            is_upcoming=True,
        )

        Event.objects.create(
            title='Health Awareness Camp',
            description='Free health check-up and awareness camp for rural communities.',
            taluka='Gandhinagar', district='Gandhinagar',
            date=date.today() + timedelta(days=15),
            posted_by=vol1, status='approved',
            platforms=['instagram', 'whatsapp'],
            is_upcoming=True,
            approved_by=admin,
        )

        self.stdout.write(self.style.SUCCESS('\n[OK] Database seeded successfully!'))
        self.stdout.write(f'  Admin Login:     admin@ngo.org / admin123')
        self.stdout.write(f'  Volunteer Login:  rahul@ngo.org / volunteer123')
