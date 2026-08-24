"""Audit trail writer.

Called by the service layer on every mutation. Two rules make it trustworthy:

* **Never optional.** A mutation that isn't audited is a bug; the helpers here
  take the same session as the mutation so the audit row commits or rolls back
  with it.
* **Redact on the way in.** Sensitive fields (password hashes, OTP hashes,
  bank details, ID-proof keys) are replaced with a marker before the diff is
  stored, so the audit log can be read widely without becoming a second copy of
  the secrets.
"""

from __future__ import annotations

import uuid
from typing import Any

from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit import AuditLog
from app.models.enums import AuditAction
from app.security import AuthPrincipal

#: Field names whose values are never written into the audit diff.
REDACTED_FIELDS = frozenset(
    {
        "password",
        "password_hash",
        "code",
        "code_hash",
        "otp",
        "token",
        "access_token",
        "bank_account_number",
        "bank_ifsc",
        "upi_id",
        "credentials_ref",
        "s3_secret_access_key",
        "storage_key",
    }
)
REDACTION_MARKER = "[redacted]"


def _redact(payload: dict[str, Any] | None) -> dict[str, Any] | None:
    if not payload:
        return payload
    out: dict[str, Any] = {}
    for key, value in payload.items():
        if key.lower() in REDACTED_FIELDS:
            out[key] = REDACTION_MARKER
        elif isinstance(value, dict):
            out[key] = _redact(value)
        else:
            out[key] = _jsonable(value)
    return out


def _jsonable(value: Any) -> Any:
    if isinstance(value, uuid.UUID):
        return str(value)
    if hasattr(value, "isoformat"):
        return value.isoformat()
    if isinstance(value, list | tuple):
        return [_jsonable(v) for v in value]
    if isinstance(value, dict):
        return {k: _jsonable(v) for k, v in value.items()}
    if isinstance(value, int | float | str | bool) or value is None:
        return value
    return str(value)


def diff_fields(before: dict[str, Any], after: dict[str, Any]) -> dict[str, Any]:
    """Build a ``{field: {"from":…, "to":…}}`` diff of changed keys only."""
    changes: dict[str, Any] = {}
    for key, new_value in after.items():
        old_value = before.get(key)
        if old_value != new_value:
            changes[key] = {"from": _jsonable(old_value), "to": _jsonable(new_value)}
    return _redact(changes) or {}


def snapshot(instance: Any, fields: list[str]) -> dict[str, Any]:
    """Pull named attributes off a model instance for before/after diffing."""
    return {f: getattr(instance, f, None) for f in fields}


async def record(
    db: AsyncSession,
    *,
    action: AuditAction,
    entity_type: str,
    entity_id: uuid.UUID | None = None,
    principal: AuthPrincipal | None = None,
    organization_id: uuid.UUID | None = None,
    event_id: uuid.UUID | None = None,
    summary: str | None = None,
    changes: dict[str, Any] | None = None,
    context: dict[str, Any] | None = None,
    request: Request | None = None,
    actor_kind: str | None = None,
    actor_id: uuid.UUID | None = None,
    actor_label: str | None = None,
    flush: bool = True,
) -> AuditLog:
    """Append one audit row. Does not commit — the caller's transaction owns it."""
    entry = AuditLog(
        organization_id=organization_id or (principal.organization_id if principal else None),
        event_id=event_id,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        summary=summary,
        actor_kind=actor_kind or (principal.audit_actor_kind if principal else "system"),
        actor_id=actor_id or (principal.subject_id if principal else None),
        actor_label=actor_label or (principal.label if principal else None),
        changes=_redact(changes),
        context=_redact(context),
    )
    if request is not None:
        client_host = request.client.host if request.client else None
        entry.ip_address = request.headers.get("x-forwarded-for", client_host)
        entry.user_agent = request.headers.get("user-agent", "")[:300] or None
        entry.request_id = request.headers.get("x-request-id")

    db.add(entry)
    if flush:
        await db.flush()
    return entry


async def record_denied(
    db: AsyncSession,
    *,
    principal: AuthPrincipal | None,
    path: str,
    reason: str,
    request: Request | None = None,
) -> None:
    """Log a rejected access attempt.

    This is what turns "a guest tried the payments URL" from an invisible 403
    into something the owner can see, which matters the moment real money is in
    the system.
    """
    await record(
        db,
        action=AuditAction.ACCESS_DENIED,
        entity_type="http_request",
        principal=principal,
        summary=f"Access denied: {path}",
        context={"path": path, "reason": reason},
        request=request,
    )
