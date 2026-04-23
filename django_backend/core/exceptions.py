"""
SevaSetu — Custom Exception Handler
DRF ke default exception handler ko override karke standardized error format deta hai.
Har error response: { "success": false, "message": "..." }
"""

from rest_framework.views import exception_handler
from rest_framework import status
from django.http import Http404
from django.core.exceptions import ValidationError as DjangoValidationError
import logging

logger = logging.getLogger('apps')


def custom_exception_handler(exc, context):
    """
    Custom exception handler — saari errors ko consistent format me return karta hai.
    Ye DRF ka default handler extend karta hai.
    """
    # Pehle DRF ka default handler call karo
    response = exception_handler(exc, context)

    if response is not None:
        # DRF handled errors ko standardize karo
        error_message = _extract_error_message(response.data)

        response.data = {
            'success': False,
            'message': error_message,
        }

        # Development me stack trace bhi add karo
        from django.conf import settings
        if settings.DEBUG:
            response.data['detail'] = str(exc)

    else:
        # DRF ne handle nahi kiya — unexpected error hai
        logger.error(f"Unhandled exception: {exc}", exc_info=True)

        from rest_framework.response import Response
        response = Response(
            {
                'success': False,
                'message': 'Internal server error',
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return response


def _extract_error_message(data):
    """
    DRF error data se human-readable message nikalta hai.
    Multiple field errors ko comma-separated string me convert karta hai.
    """
    if isinstance(data, dict):
        messages = []
        for field, errors in data.items():
            if isinstance(errors, list):
                for error in errors:
                    if field == 'detail':
                        messages.append(str(error))
                    elif field == 'non_field_errors':
                        messages.append(str(error))
                    else:
                        messages.append(f"{field}: {error}")
            elif isinstance(errors, str):
                messages.append(errors)
            elif isinstance(errors, dict):
                # Nested errors
                for sub_field, sub_errors in errors.items():
                    if isinstance(sub_errors, list):
                        for error in sub_errors:
                            messages.append(f"{field}.{sub_field}: {error}")
        return ', '.join(messages) if messages else 'An error occurred'

    elif isinstance(data, list):
        return ', '.join(str(item) for item in data)

    return str(data)
