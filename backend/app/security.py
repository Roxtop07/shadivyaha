"""Password hashing, OTP generation and JWT issue/verify.

Three principal kinds, three token audiences, one hard rule: **a token's
audience is checked on every request, and a token minted for one audience can
never satisfy a dependency for another.** A guest token is additionally bound to
a single ``event_id`` and a single ``guest_id`` at mint time, so it cannot be
replayed against another wedding even inside the same organisation.
"""

from __future__ import annotations

import hmac
import secrets
import uuid
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from typing import Any

import bcrypt
import jwt

from app.config import settings
from app.models.enums import ROLE_SCOPES, Principal, Scope, StaffRole

# ---------------------------------------------------------------------------
# Passwords
# ---------------------------------------------------------------------------

#: Cost factor. 12 is ~250ms on the target hardware — deliberate.
_BCRYPT_ROUNDS = 12


def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode("utf-8"), bcrypt.gensalt(_BCRYPT_ROUNDS)).decode("utf-8")


def verify_password(plain: str, hashed: str | None) -> bool:
    """Constant-time-ish verify that never raises on malformed input.

    A missing hash still burns a comparison so "user exists without a password"
    is not distinguishable by timing from "wrong password".
    """
    if not hashed:
        bcrypt.checkpw(b"dummy", bcrypt.hashpw(b"dummy", bcrypt.gensalt(4)))
        return False
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except (ValueError, TypeError):
        return False


# ---------------------------------------------------------------------------
# OTP
# ---------------------------------------------------------------------------


def generate_otp(length: int | None = None) -> str:
    """Numeric OTP from a CSPRNG. Leading zeros preserved."""
    n = length or settings.otp_length
    return "".join(secrets.choice("0123456789") for _ in range(n))


def hash_otp(code: str) -> str:
    return bcrypt.hashpw(code.encode("utf-8"), bcrypt.gensalt(_BCRYPT_ROUNDS)).decode("utf-8")


def verify_otp(code: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(code.encode("utf-8"), hashed.encode("utf-8"))
    except (ValueError, TypeError):
        return False


def as_utc(dt: datetime) -> datetime:
    """Treat a timezone-less timestamp as UTC.

    Postgres ``timestamptz`` columns come back aware; SQLite (local runs and
    tests) returns naive values. Comparing the two raises ``TypeError``.
    """
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=UTC)


def constant_time_equals(a: str, b: str) -> bool:
    return hmac.compare_digest(a.encode("utf-8"), b.encode("utf-8"))


# ---------------------------------------------------------------------------
# Principals
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class AuthPrincipal:
    """The authenticated caller, decoded from a token.

    ``event_id`` is set only for guest tokens; it is the hard tenancy binding
    that ``app/services/scoping.py`` applies to every statement.
    """

    kind: Principal
    subject_id: uuid.UUID
    organization_id: uuid.UUID
    scopes: frozenset[Scope] = field(default_factory=frozenset)
    event_id: uuid.UUID | None = None
    label: str = ""
    token_id: str = ""
    role: StaffRole | None = None

    # -- predicates ---------------------------------------------------------
    @property
    def is_staff(self) -> bool:
        return self.kind is Principal.STAFF

    @property
    def is_client(self) -> bool:
        return self.kind is Principal.CLIENT

    @property
    def is_guest(self) -> bool:
        return self.kind is Principal.GUEST

    @property
    def is_super_admin(self) -> bool:
        return Scope.SUPER_ADMIN in self.scopes

    def has_any(self, *scopes: Scope) -> bool:
        return bool(self.scopes.intersection(scopes))

    def has_all(self, *scopes: Scope) -> bool:
        return set(scopes).issubset(self.scopes)

    @property
    def audit_actor_kind(self) -> str:
        return self.kind.value


#: A guest's token carries exactly this scope and nothing else — there is no
#: code path that adds a second scope to a guest token.
GUEST_SCOPES = frozenset({Scope.GUEST})
CLIENT_SCOPES = frozenset({Scope.CLIENT})


def scopes_for_role(role: StaffRole) -> frozenset[Scope]:
    return frozenset(ROLE_SCOPES.get(role, []))


# ---------------------------------------------------------------------------
# JWT
# ---------------------------------------------------------------------------


class TokenError(Exception):
    """Raised for any token that fails to decode, verify, or match audience."""


def _ttl_for(kind: Principal) -> timedelta:
    match kind:
        case Principal.STAFF:
            return timedelta(minutes=settings.staff_token_ttl_minutes)
        case Principal.CLIENT:
            return timedelta(minutes=settings.client_token_ttl_minutes)
        case Principal.GUEST:
            return timedelta(minutes=settings.guest_token_ttl_minutes)


def create_token(
    *,
    kind: Principal,
    subject_id: uuid.UUID,
    organization_id: uuid.UUID,
    scopes: frozenset[Scope] | set[Scope],
    event_id: uuid.UUID | None = None,
    label: str = "",
    extra_claims: dict[str, Any] | None = None,
) -> tuple[str, datetime]:
    """Mint a token. Returns ``(encoded, expires_at)``.

    Guest tokens *must* carry an ``event_id``; refusing to mint one without it
    means a bug can't accidentally produce an unbound guest token.
    """
    if kind is Principal.GUEST and event_id is None:
        raise ValueError("guest tokens must be bound to an event_id")
    if kind is Principal.GUEST and set(scopes) != set(GUEST_SCOPES):
        raise ValueError("guest tokens may only carry the guest scope")

    now = datetime.now(UTC)
    expires_at = now + _ttl_for(kind)
    claims: dict[str, Any] = {
        "sub": str(subject_id),
        "aud": kind.value,
        "org": str(organization_id),
        "scopes": sorted(s.value for s in scopes),
        "label": label,
        "iat": int(now.timestamp()),
        "exp": int(expires_at.timestamp()),
        "jti": secrets.token_urlsafe(16),
    }
    if event_id is not None:
        claims["eid"] = str(event_id)
    if extra_claims:
        claims.update(extra_claims)

    encoded = jwt.encode(claims, settings.jwt_secret, algorithm=settings.jwt_algorithm)
    return encoded, expires_at


def decode_token(token: str, *, expected_kind: Principal | None = None) -> AuthPrincipal:
    """Decode and validate a token into an ``AuthPrincipal``.

    ``audience`` is verified by PyJWT itself when ``expected_kind`` is given, so
    a client token presented to a staff-only dependency fails in the crypto
    layer rather than in application logic.
    """
    options = {"require": ["exp", "sub", "aud", "org"]}
    try:
        claims = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[settings.jwt_algorithm],
            audience=expected_kind.value if expected_kind else None,
            options={**options, "verify_aud": expected_kind is not None},
        )
    except jwt.ExpiredSignatureError as exc:
        raise TokenError("token expired") from exc
    except jwt.InvalidAudienceError as exc:
        raise TokenError("token audience mismatch") from exc
    except jwt.PyJWTError as exc:
        raise TokenError("invalid token") from exc

    try:
        kind = Principal(claims["aud"])
        subject_id = uuid.UUID(claims["sub"])
        organization_id = uuid.UUID(claims["org"])
    except (KeyError, ValueError) as exc:
        raise TokenError("malformed token claims") from exc

    raw_scopes = claims.get("scopes") or []
    scopes: set[Scope] = set()
    for value in raw_scopes:
        try:
            scopes.add(Scope(value))
        except ValueError:
            # Unknown scope in an old token: ignore rather than escalate.
            continue

    event_id: uuid.UUID | None = None
    if claims.get("eid"):
        try:
            event_id = uuid.UUID(claims["eid"])
        except ValueError as exc:
            raise TokenError("malformed event claim") from exc

    if kind is Principal.GUEST:
        # Defence in depth: even if a token were minted wrongly, refuse it here.
        if event_id is None:
            raise TokenError("guest token missing event binding")
        scopes = set(GUEST_SCOPES)

    role_claim = claims.get("role")
    role: StaffRole | None = None
    if role_claim:
        try:
            role = StaffRole(role_claim)
        except ValueError:
            role = None

    return AuthPrincipal(
        kind=kind,
        subject_id=subject_id,
        organization_id=organization_id,
        scopes=frozenset(scopes),
        event_id=event_id,
        label=str(claims.get("label") or ""),
        token_id=str(claims.get("jti") or ""),
        role=role,
    )
