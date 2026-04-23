"""
SevaSetu — Constants
Gujarat ke 33 districts, talukas, platform choices, aur role choices
"""

# Gujarat ke saare 33 districts
GUJARAT_DISTRICTS = [
    'Ahmedabad', 'Amreli', 'Anand', 'Aravalli', 'Banaskantha', 'Bharuch',
    'Bhavnagar', 'Botad', 'Chhota Udaipur', 'Dahod', 'Dang', 'Devbhoomi Dwarka',
    'Gandhinagar', 'Gir Somnath', 'Jamnagar', 'Junagadh', 'Kheda', 'Kutch',
    'Mahisagar', 'Mehsana', 'Morbi', 'Narmada', 'Navsari', 'Panchmahal',
    'Patan', 'Porbandar', 'Rajkot', 'Sabarkantha', 'Surat', 'Surendranagar',
    'Tapi', 'Vadodara', 'Valsad',
]

# Django choices tuple format me districts
DISTRICT_CHOICES = [(d, d) for d in GUJARAT_DISTRICTS]

# Social media platform choices
PLATFORM_CHOICES = [
    ('instagram', 'Instagram'),
    ('facebook', 'Facebook'),
    ('whatsapp', 'WhatsApp'),
]

# User role choices
ROLE_CHOICES = [
    ('admin', 'Admin'),
    ('volunteer', 'Volunteer'),
]

# Event status choices
EVENT_STATUS_CHOICES = [
    ('pending', 'Pending'),
    ('approved', 'Approved'),
    ('rejected', 'Rejected'),
]

# Notification type choices
NOTIFICATION_TYPE_CHOICES = [
    ('event_approved', 'Event Approved'),
    ('event_rejected', 'Event Rejected'),
    ('new_event', 'New Event Submitted'),
    ('welcome', 'Welcome'),
    ('system', 'System Notification'),
]

# Media type choices
MEDIA_TYPE_CHOICES = [
    ('image', 'Image'),
    ('poster', 'Poster'),
]
