"""
SevaSetu — Custom Pagination
Existing frontend ke pagination format ko match karta hai:
{ total, page, pages }
"""

from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class StandardPagination(PageNumberPagination):
    """
    Standard pagination class — saari list APIs ke liye.
    Frontend ke expected format se match karta hai.
    """
    page_size = 10
    page_size_query_param = 'limit'
    max_page_size = 100
    page_query_param = 'page'

    def get_paginated_response(self, data):
        """
        Response format:
        {
            "success": true,
            "data": [...],
            "pagination": { "total": 50, "page": 1, "pages": 5 }
        }
        """
        return Response({
            'success': True,
            'data': data,
            'pagination': {
                'total': self.page.paginator.count,
                'page': self.page.number,
                'pages': self.page.paginator.num_pages,
            }
        })
