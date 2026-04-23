from django.apps import AppConfig


class AccountsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.accounts'
    verbose_name = 'Accounts & Users'

    def ready(self):
        # Signals import karo — auto volunteer ID generation ke liye
        import apps.accounts.signals  # noqa: F401
