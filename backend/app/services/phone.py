"""Phone number normalisation.

Guest lists arrive as spreadsheets typed by humans: ``98765 43210``,
``+91-9876543210``, ``09876543210``, ``91 9876543210``. All four are the same
person, and the portal login looks a guest up *by phone*, so they must normalise
to one value or a guest gets locked out of their own account.

E.164 is the stored form. ``default_region`` comes from config (IN) so a bare
10-digit Indian mobile resolves, while an international guest's ``+1…`` is
respected as given.
"""

from __future__ import annotations

import phonenumbers

from app.config import settings


class InvalidPhoneNumber(ValueError):
    pass


def normalise_phone(raw: str | None, *, region: str | None = None) -> str | None:
    """Return E.164 (``+919876543210``) or ``None`` for empty input.

    Raises ``InvalidPhoneNumber`` for input that is present but unparseable, so
    an import reports "row 42: bad phone" instead of silently creating a guest
    who can never log in.
    """
    if raw is None:
        return None
    text = str(raw).strip()
    if not text:
        return None

    # Spreadsheets love turning phone numbers into floats: 9.18765e+11
    if text.endswith(".0"):
        text = text[:-2]
    cleaned = text.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")

    # A leading 0 on a local Indian mobile ("09876543210") confuses the parser.
    if cleaned.startswith("0") and not cleaned.startswith("00"):
        cleaned = cleaned[1:]

    try:
        parsed = phonenumbers.parse(cleaned, region or settings.default_country_code)
    except phonenumbers.NumberParseException as exc:
        raise InvalidPhoneNumber(f"Could not parse phone number: {raw!r}") from exc

    if not phonenumbers.is_valid_number(parsed):
        raise InvalidPhoneNumber(f"Not a valid phone number: {raw!r}")

    return phonenumbers.format_number(parsed, phonenumbers.PhoneNumberFormat.E164)


def try_normalise_phone(raw: str | None, *, region: str | None = None) -> str | None:
    """Best-effort variant that returns ``None`` instead of raising."""
    try:
        return normalise_phone(raw, region=region)
    except InvalidPhoneNumber:
        return None


def mask_phone(phone: str | None) -> str:
    """``+919876543210`` -> ``+91******3210``. Used in OTP responses and logs."""
    if not phone:
        return ""
    if len(phone) <= 6:
        return "*" * len(phone)
    return f"{phone[:3]}{'*' * (len(phone) - 7)}{phone[-4:]}"


def whatsapp_address(phone: str) -> str:
    """Provider-neutral WhatsApp address form (digits, no ``+``)."""
    return phone.lstrip("+")
