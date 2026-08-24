"""Template rendering and language resolution.

Templates live in the database (``notification_template``) keyed by
``(event, purpose, function, language, channel)``. Language falls back
event → organisation → ``en``, so adding Marathi or Gujarati is a row, never a
code change. If no row exists at all, a built-in default in
``app/services/seed_data.py`` is used so the platform is never mute.

Placeholders are ``{{snake_case}}``. Rendering is deliberately *not* Jinja:
these strings are edited by non-engineers and get forwarded to WhatsApp
template approval, so anything that can execute logic is a liability. Unknown
placeholders are left visibly intact rather than blanked, so a mistake shows up
in review instead of shipping a half-empty message to 300 guests.
"""

from __future__ import annotations

import re
import uuid
from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import NotificationChannel, NotificationPurpose
from app.models.event import Event, EventFunction
from app.models.guest import Guest
from app.models.notification import NotificationTemplate

_PLACEHOLDER = re.compile(r"\{\{\s*([a-zA-Z0-9_]+)\s*\}\}")


@dataclass(slots=True)
class RenderedMessage:
    body: str
    language: str
    template_id: uuid.UUID | None
    provider_template_name: str | None
    variables: list[str]
    quick_replies: list[str]
    footer: str | None


def render_body(body: str, context: dict[str, str]) -> str:
    """Substitute ``{{placeholders}}``; leave unknown ones as-is."""

    def _sub(match: re.Match[str]) -> str:
        key = match.group(1)
        value = context.get(key)
        return str(value) if value is not None else match.group(0)

    return _PLACEHOLDER.sub(_sub, body)


def placeholders_in(body: str) -> list[str]:
    """Ordered, de-duplicated placeholder names — mirrors WhatsApp's positional vars."""
    seen: list[str] = []
    for match in _PLACEHOLDER.finditer(body):
        name = match.group(1)
        if name not in seen:
            seen.append(name)
    return seen


def guest_context(
    *,
    event: Event,
    guest: Guest | None = None,
    function: EventFunction | None = None,
    extra: dict[str, str] | None = None,
) -> dict[str, str]:
    """Variables available to every template.

    Kept flat and stringly-typed because these values end up as WhatsApp
    template parameters, which are positional strings.
    """
    context: dict[str, str] = {
        "event_name": event.name,
        "event_code": event.code,
        "bride_name": event.bride_name or "",
        "groom_name": event.groom_name or "",
        "couple": " & ".join(x for x in (event.bride_name, event.groom_name) if x),
        "event_start_date": event.start_date.strftime("%d %b %Y") if event.start_date else "",
        "event_end_date": event.end_date.strftime("%d %b %Y") if event.end_date else "",
        "event_city": event.primary_city or "",
        "hashtag": event.hashtag or "",
        "hospitality_phone": event.hospitality_contact_phone or "",
    }
    if guest is not None:
        context.update(
            {
                "guest_name": guest.full_name,
                "salutation": guest.salutation or "",
                "guest_first_name": guest.full_name.split(" ")[0],
                "pax": str(guest.pax),
            }
        )
    if function is not None:
        context.update(
            {
                "function_name": function.name,
                "function_date": function.function_date.strftime("%d %b %Y")
                if function.function_date
                else "",
                "function_time": function.starts_at.strftime("%I:%M %p")
                if function.starts_at
                else (function.call_time.strftime("%I:%M %p") if function.call_time else ""),
                "function_venue": function.venue_note or "",
                "dress_code": function.dress_code or "",
            }
        )
    if extra:
        context.update({k: str(v) for k, v in extra.items()})
    return context


async def resolve_language(
    db: AsyncSession, *, event: Event, guest: Guest | None = None
) -> str:
    """Guest preference → event default → organisation default → ``en``."""
    if guest is not None and guest.preferred_language:
        return guest.preferred_language
    if event.default_language:
        return event.default_language
    org_language = (
        await db.execute(
            select(Event.organization_id).where(Event.id == event.id)
        )
    ).scalar_one_or_none()
    if org_language is not None:
        from app.models.org import Organization

        lang = (
            await db.execute(
                select(Organization.default_language).where(Organization.id == org_language)
            )
        ).scalar_one_or_none()
        if lang:
            return lang
    return "en"


async def find_template(
    db: AsyncSession,
    *,
    event_id: uuid.UUID,
    purpose: NotificationPurpose,
    language: str,
    function_id: uuid.UUID | None = None,
    channel: NotificationChannel = NotificationChannel.WHATSAPP,
) -> NotificationTemplate | None:
    """Most specific active template wins.

    Order tried: (function, language) → (function, en) → (global, language)
    → (global, en).
    """
    candidates: list[tuple[uuid.UUID | None, str]] = []
    if function_id is not None:
        candidates.append((function_id, language))
        if language != "en":
            candidates.append((function_id, "en"))
    candidates.append((None, language))
    if language != "en":
        candidates.append((None, "en"))

    for fn_id, lang in candidates:
        stmt = select(NotificationTemplate).where(
            NotificationTemplate.event_id == event_id,
            NotificationTemplate.purpose == purpose,
            NotificationTemplate.channel == channel,
            NotificationTemplate.language == lang,
            NotificationTemplate.is_active.is_(True),
        )
        stmt = stmt.where(
            NotificationTemplate.function_id == fn_id
            if fn_id is not None
            else NotificationTemplate.function_id.is_(None)
        )
        template = (await db.execute(stmt.limit(1))).scalar_one_or_none()
        if template is not None:
            return template
    return None


async def render(
    db: AsyncSession,
    *,
    event: Event,
    purpose: NotificationPurpose,
    guest: Guest | None = None,
    function: EventFunction | None = None,
    extra: dict[str, str] | None = None,
    channel: NotificationChannel = NotificationChannel.WHATSAPP,
    fallback_body: str | None = None,
) -> RenderedMessage:
    """Resolve template + language, then substitute the context."""
    language = await resolve_language(db, event=event, guest=guest)
    template = await find_template(
        db,
        event_id=event.id,
        purpose=purpose,
        language=language,
        function_id=function.id if function else None,
        channel=channel,
    )

    context = guest_context(event=event, guest=guest, function=function, extra=extra)

    if template is None:
        from app.services.seed_data import DEFAULT_MESSAGE_BODIES

        body = fallback_body or DEFAULT_MESSAGE_BODIES.get(
            purpose, "{{event_name}}: please contact the hospitality desk."
        )
        return RenderedMessage(
            body=render_body(body, context),
            language=language,
            template_id=None,
            provider_template_name=None,
            variables=[context.get(p, "") for p in placeholders_in(body)],
            quick_replies=[],
            footer=None,
        )

    ordered = template.variables or placeholders_in(template.body)
    return RenderedMessage(
        body=render_body(template.body, context),
        language=template.language,
        template_id=template.id,
        provider_template_name=template.provider_template_name,
        variables=[context.get(name, "") for name in ordered],
        quick_replies=list(template.quick_replies or []),
        footer=template.footer,
    )
