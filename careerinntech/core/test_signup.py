from unittest.mock import patch
from django.test import TestCase, override_settings
from django.core.cache import cache
from django.contrib.auth.models import User
from .models import SignupOTP

@override_settings(SECURE_SSL_REDIRECT=False, EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
class SignupTests(TestCase):
    def setUp(self):
        cache.clear()
        with patch("core.views.generate_otp", return_value="123456"):
            self.client.post("/signup-email/", {"email":"first@example.org"})
        self.assertNotEqual(SignupOTP.objects.get().otp, "123456")

    def test_address_change_invalidates_proof(self):
        self.client.post("/verify-email/", {"email_otp":"123456"})
        self.assertFalse(SignupOTP.objects.exists())
        self.client.post("/signup-email/", {"email":"second@example.org"})
        self.assertFalse(self.client.session.get("email_verified"))
        self.client.post("/set-password/", {"username":"candidate","password":"Example!72-947XY"})
        self.assertFalse(User.objects.filter(username="candidate").exists())

    def test_retry_limit(self):
        for _ in range(5):
            self.client.post("/verify-email/", {"email_otp":"000000"})
        self.client.post("/verify-email/", {"email_otp":"123456"})
        self.assertFalse(self.client.session.get("email_verified"))

    def test_resend_refreshes_expiry(self):
        from datetime import timedelta
        from django.utils import timezone
        SignupOTP.objects.update(created_at=timezone.now()-timedelta(hours=1))
        cache.clear()
        with patch("core.views.generate_otp",return_value="654321"):
            self.client.post("/resend-email/")
        self.client.post("/verify-email/",{"email_otp":"654321"})
        self.assertEqual(self.client.session["email_verified"],"first@example.org")
