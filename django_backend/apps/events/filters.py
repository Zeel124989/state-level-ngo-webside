"""
SevaSetu — Event Filters
django-filter ka use karke events filter karte hain — status, district, date range, search.
"""

import django_filters
from .models import Event


class EventFilter(django_filters.FilterSet):
    """
    Event filter — admin dashboard pe events filter karne ke liye.
    Status, district, taluka, volunteer, date range sab filter ho sakta hai.
    """

    status = django_filters.ChoiceFilter(
        choices=[('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')]
    )
    district = django_filters.CharFilter(field_name='district', lookup_expr='iexact')
    taluka = django_filters.CharFilter(field_name='taluka', lookup_expr='iexact')
    volunteer = django_filters.NumberFilter(field_name='posted_by__id')
    date_from = django_filters.DateFilter(field_name='date', lookup_expr='gte')
    date_to = django_filters.DateFilter(field_name='date', lookup_expr='lte')
    search = django_filters.CharFilter(method='search_filter')

    class Meta:
        model = Event
        fields = ['status', 'district', 'taluka', 'volunteer']

    def search_filter(self, queryset, name, value):
        """Title aur description me search karo"""
        return queryset.filter(
            django_filters.rest_framework.filters.Q(title__icontains=value) |
            django_filters.rest_framework.filters.Q(description__icontains=value)
        )
