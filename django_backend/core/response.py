"""
SevaSetu — Standardized API Response Helper
Ye helper ensure karta hai ki saare API responses same format me hon:
{
    "success": true/false,
    "data": {},
    "message": "string"
}
"""

from rest_framework.response import Response
from rest_framework import status


def api_response(success=True, data=None, message="", status_code=status.HTTP_200_OK):
    """
    Standardized API response banata hai.
    Frontend ke saath consistent contract maintain karta hai.
    """
    response_data = {
        "success": success,
        "data": data,
        "message": message,
    }
    return Response(response_data, status=status_code)


def success_response(data=None, message="", status_code=status.HTTP_200_OK):
    """Success response shortcut"""
    return api_response(success=True, data=data, message=message, status_code=status_code)


def error_response(message="Something went wrong", status_code=status.HTTP_400_BAD_REQUEST, data=None):
    """Error response shortcut"""
    return api_response(success=False, data=data, message=message, status_code=status_code)


def created_response(data=None, message="Created successfully"):
    """201 Created response shortcut"""
    return api_response(success=True, data=data, message=message, status_code=status.HTTP_201_CREATED)


def not_found_response(message="Resource not found"):
    """404 Not Found response shortcut"""
    return api_response(success=False, message=message, status_code=status.HTTP_404_NOT_FOUND)


def forbidden_response(message="Not authorized"):
    """403 Forbidden response shortcut"""
    return api_response(success=False, message=message, status_code=status.HTTP_403_FORBIDDEN)
