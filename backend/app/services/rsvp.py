"""RSVP: parsing inbound replies, applying answers, and aggregate stats.

Reply parsing
-------------
Guests do not answer surveys; they answer in whatever they actually type. Real
replies to a wedding RSVP look like:

    "Yes"            "haan ji"        "हाँ, 4 log aayenge"
    "Y"              "confirmed"      "Coming for sangeet, not haldi"
    "we are 6"       "Nahi ho payega" "sorry can't make it"

So the parser is deliberately shallow and explainable rather than clever:
keyword sets per intent in English/Hindi/Hinglish, a headcount extractor, and a
per-function pass that looks for function names in the text. Every parse returns
a ``confidence``; anything below ``AUTO_APPLY_CONFIDENCE`` is stored but flagged
for a coordinator to confirm instead of silently changing a headcount that a
caterer will be billed for. The raw text is always kept on the RSVP row.
"""

from __future__ import annotations

import re
import uuid
from collections import defaultdict
from dataclasses import dataclass, field
from datetime import UTC, datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.logging_config import get_logger
from app.models.enums import AuditAction, RsvpStatus
from app.models.event import EventFunction
from app.models.guest import Guest, GuestFunctionRsvp
from app.security import AuthPrincipal
from app.services import audit

logger = get_logger(__name__)

#: Below this, a parsed reply is recorded but not auto-applied.
AUTO_APPLY_CONFIDENCE = 0.6

_YES_TOKENS = {
    # English
    "yes", "y", "yeah", "yep", "yup", "sure", "ok", "okay", "confirm", "confirmed",
    "attending", "attend", "coming", "will come", "count me in", "present", "accept",
    "accepted", "definitely", "of course", "affirmative", "aa rahe", "aa raha",
    # Hindi / Hinglish (romanised)
    "haan", "han", "haan ji", "hanji", "ji haan", "jarur", "zaroor", "bilkul",
    "aayenge", "aaenge", "aaunga", "aaungi", "aa rahe hain", "pakka", "theek hai",
    "thik hai", "ho jayega",
    # Devanagari
    "हाँ", "हां", "हाँ जी", "जरूर", "ज़रूर", "बिल्कुल", "आएंगे", "आऊंगा", "आऊंगी", "पक्का",
}

_NO_TOKENS = {
    "no", "n", "nope", "nah", "not attending", "cant", "can't", "cannot",
    "unable", "wont", "won't", "not coming", "sorry", "regret", "regrets",
    "decline", "declined", "unfortunately", "miss", "will miss", "not possible",
    "nahi", "nahin", "nai", "na", "nahi aa payenge", "nahi ho payega",
    "maaf", "kshama", "mushkil hai", "sambhav nahi",
    "नहीं", "नही", "ना", "क्षमा", "माफ़", "नहीं आ पाएंगे", "संभव नहीं",
}

_TENTATIVE_TOKENS = {
    "maybe", "may be", "not sure", "will try", "try karenge", "koshish",
    "tentative", "probably", "possibly", "let you know", "confirm later",
    "dekhte hain", "dekhenge", "शायद", "कोशिश", "देखते हैं", "पता नहीं",
}

_NEGATION_BEFORE_YES = re.compile(
    r"\b(not|nahi|nahin|no)\s+(coming|attending|aayenge|aaenge|आएंगे)", re.IGNORECASE
)

_PAX_PATTERNS = [
    # "we are 6", "6 people", "6 pax", "4 log", "total 5", "5 of us"
    re.compile(r"\b(?:we\s+are|total|for)\s+(\d{1,3})\b", re.IGNORECASE),
    re.compile(r"\b(\d{1,3})\s*(?:pax|people|persons?|guests?|log|jan|adults?|members?)\b",
               re.IGNORECASE),
    re.compile(r"\b(\d{1,3})\s+of\s+us\b", re.IGNORECASE),
    re.compile(r"\b(\d{1,3})\s*(?:लोग|जन|व्यक्ति)\b"),
]


@dataclass(slots=True)
class FunctionAnswer:
    function_id: uuid.UUID
    status: RsvpStatus
    confirmed_pax: int | None = None


@dataclass(slots=True)
class ParsedRsvp:
    """Outcome of reading one inbound message."""

    overall: RsvpStatus | None = None
    confirmed_pax: int | None = None
    per_function: list[FunctionAnswer] = field(default_factory=list)
    confidence: float = 0.0
    raw_text: str = ""
    #: Human-readable trace of why it decided this, shown to coordinators.
    reasoning: list[str] = field(default_factory=list)

    @property
    def is_actionable(self) -> bool:
        return self.overall is not None or bool(self.per_function)

    @property
    def should_auto_apply(self) -> bool:
        return self.is_actionable and self.confidence >= AUTO_APPLY_CONFIDENCE


def _contains_token(haystack: str, tokens: set[str]) -> str | None:
    """Longest matching token wins, so "not coming" beats "coming"."""
    best: str | None = None
    for token in tokens:
        if token in haystack and (best is None or len(token) > len(best)):
            best = token
    return best


def _extract_pax(text: str) -> int | None:
    for pattern in _PAX_PATTERNS:
        match = pattern.search(text)
        if match:
            value = int(match.group(1))
            if 1 <= value <= 200:
                return value
    return None


def parse_reply(text: str, functions: list[EventFunction]) -> ParsedRsvp:
    """Turn a guest's free-text WhatsApp reply into RSVP intent."""
    result = ParsedRsvp(raw_text=text or "")
    if not text or not text.strip():
        return result

    normalised = " " + re.sub(r"\s+", " ", text.strip().lower()) + " "

    # -- per-function pass ---------------------------------------------------
    # Split on separators so "haldi yes, sangeet no" resolves independently.
    segments = [s for s in re.split(r"[,;/\n]|\band\b|\bbut\b|\|", normalised) if s.strip()]
    matched_function_ids: set[uuid.UUID] = set()

    for segment in segments:
        for function in functions:
            names = {function.name.lower(), function.slug.lower().replace("-", " ")}
            if not any(name and name in segment for name in names):
                continue
            status = _status_for_segment(segment)
            if status is None:
                continue
            if function.id in matched_function_ids:
                continue
            matched_function_ids.add(function.id)
            result.per_function.append(
                FunctionAnswer(
                    function_id=function.id,
                    status=status,
                    confirmed_pax=_extract_pax(segment),
                )
            )
            result.reasoning.append(f"'{function.name}' → {status.value} (from: {segment.strip()})")

    # -- overall pass -------------------------------------------------------
    overall = _status_for_segment(normalised)
    if overall is not None:
        result.overall = overall
        result.reasoning.append(f"overall → {overall.value}")
    elif result.per_function:
        statuses = {a.status for a in result.per_function}
        if statuses == {RsvpStatus.NOT_ATTENDING}:
            result.overall = RsvpStatus.NOT_ATTENDING
        elif RsvpStatus.ATTENDING in statuses:
            result.overall = RsvpStatus.ATTENDING
        result.reasoning.append("overall inferred from per-function answers")

    result.confirmed_pax = _extract_pax(normalised)

    # -- confidence ---------------------------------------------------------
    confidence = 0.0
    if result.per_function:
        confidence = 0.85
    elif result.overall is not None:
        # A bare "yes"/"no" is unambiguous; a long message containing "yes"
        # somewhere is much less so.
        word_count = len(normalised.split())
        confidence = 0.9 if word_count <= 4 else 0.7 if word_count <= 12 else 0.5
    if result.overall is RsvpStatus.TENTATIVE:
        confidence = min(confidence, 0.55)
    if _has_conflicting_signals(normalised):
        confidence = min(confidence, 0.45)
        result.reasoning.append("both positive and negative words present — needs review")
    result.confidence = round(confidence, 2)

    return result


def _status_for_segment(segment: str) -> RsvpStatus | None:
    if _NEGATION_BEFORE_YES.search(segment):
        return RsvpStatus.NOT_ATTENDING

    no_hit = _contains_token(segment, _NO_TOKENS)
    yes_hit = _contains_token(segment, _YES_TOKENS)
    maybe_hit = _contains_token(segment, _TENTATIVE_TOKENS)

    # Longest match wins between competing intents.
    candidates: list[tuple[int, RsvpStatus]] = []
    if no_hit:
        candidates.append((len(no_hit), RsvpStatus.NOT_ATTENDING))
    if yes_hit:
        candidates.append((len(yes_hit), RsvpStatus.ATTENDING))
    if maybe_hit:
        candidates.append((len(maybe_hit), RsvpStatus.TENTATIVE))

    if not candidates:
        return None
    candidates.sort(reverse=True)
    return candidates[0][1]


def _has_conflicting_signals(text: str) -> bool:
    return bool(_contains_token(text, _YES_TOKENS)) and bool(_contains_token(text, _NO_TOKENS))


# ---------------------------------------------------------------------------
# Applying answers
# ---------------------------------------------------------------------------


async def set_function_rsvp(
    db: AsyncSession,
    *,
    guest: Guest,
    function_id: uuid.UUID,
    status: RsvpStatus,
    confirmed_pax: int | None = None,
    source: str,
    raw_response: str | None = None,
    note: str | None = None,
    principal: AuthPrincipal | None = None,
) -> GuestFunctionRsvp:
    """Upsert one function's answer and refresh the guest's roll-up."""
    row = (
        await db.execute(
            select(GuestFunctionRsvp).where(
                GuestFunctionRsvp.guest_id == guest.id,
                GuestFunctionRsvp.function_id == function_id,
            )
        )
    ).scalar_one_or_none()

    previous = row.status.value if row else None

    if row is None:
        row = GuestFunctionRsvp(
            event_id=guest.event_id,
            guest_id=guest.id,
            function_id=function_id,
        )
        db.add(row)

    row.status = status
    if confirmed_pax is not None:
        row.confirmed_pax = confirmed_pax
    elif status is RsvpStatus.ATTENDING and row.confirmed_pax is None:
        row.confirmed_pax = guest.pax
    if status is RsvpStatus.NOT_ATTENDING:
        row.confirmed_pax = 0
    row.responded_at = datetime.now(UTC)
    row.source = source
    if raw_response:
        row.raw_response = raw_response
    if note:
        row.note = note

    await db.flush()
    await refresh_guest_rollup(db, guest, source=source)

    await audit.record(
        db,
        action=AuditAction.RSVP_CHANGE,
        entity_type="guest_function_rsvp",
        entity_id=row.id,
        event_id=guest.event_id,
        principal=principal,
        actor_kind=principal.audit_actor_kind if principal else source,
        actor_id=principal.subject_id if principal else guest.id,
        actor_label=principal.label if principal else guest.full_name,
        summary=f"{guest.full_name}: {status.value} (was {previous or 'unset'})",
        changes={"status": {"from": previous, "to": status.value}},
        context={"source": source, "confirmed_pax": row.confirmed_pax},
    )
    return row


async def refresh_guest_rollup(
    db: AsyncSession, guest: Guest, *, source: str | None = None
) -> None:
    """Recompute ``guest.overall_rsvp_status`` from its function answers.

    The roll-up is a cache for filtering; per-function rows stay authoritative.
    Rule: attending anything → attending; explicitly declined everything →
    not attending; any tentative → tentative; otherwise pending.
    """
    rows = (
        await db.execute(
            select(GuestFunctionRsvp).where(GuestFunctionRsvp.guest_id == guest.id)
        )
    ).scalars().all()

    if not rows:
        guest.overall_rsvp_status = RsvpStatus.PENDING
        return

    statuses = {r.status for r in rows}
    if RsvpStatus.ATTENDING in statuses:
        guest.overall_rsvp_status = RsvpStatus.ATTENDING
        guest.rsvp_confirmed_pax = max(
            (r.confirmed_pax or 0 for r in rows if r.status is RsvpStatus.ATTENDING), default=None
        )
    elif RsvpStatus.TENTATIVE in statuses:
        guest.overall_rsvp_status = RsvpStatus.TENTATIVE
    elif statuses == {RsvpStatus.NOT_ATTENDING}:
        guest.overall_rsvp_status = RsvpStatus.NOT_ATTENDING
        guest.rsvp_confirmed_pax = 0
    else:
        guest.overall_rsvp_status = RsvpStatus.PENDING

    if guest.overall_rsvp_status is not RsvpStatus.PENDING:
        guest.rsvp_responded_at = max(
            (r.responded_at for r in rows if r.responded_at), default=datetime.now(UTC)
        )
        if source:
            guest.rsvp_source = source
    await db.flush()


async def apply_parsed_reply(
    db: AsyncSession,
    *,
    guest: Guest,
    parsed: ParsedRsvp,
    functions: list[EventFunction],
    source: str = "whatsapp",
) -> list[GuestFunctionRsvp]:
    """Write a parsed reply into RSVP rows.

    A bare overall "yes"/"no" is applied to every function that asks for an
    RSVP; explicit per-function answers take precedence over the overall one.
    """
    applied: list[GuestFunctionRsvp] = []
    explicit = {a.function_id: a for a in parsed.per_function}

    for answer in parsed.per_function:
        applied.append(
            await set_function_rsvp(
                db,
                guest=guest,
                function_id=answer.function_id,
                status=answer.status,
                confirmed_pax=answer.confirmed_pax or parsed.confirmed_pax,
                source=source,
                raw_response=parsed.raw_text,
            )
        )

    if parsed.overall is not None:
        for function in functions:
            if not function.rsvp_required or function.id in explicit:
                continue
            applied.append(
                await set_function_rsvp(
                    db,
                    guest=guest,
                    function_id=function.id,
                    status=parsed.overall,
                    confirmed_pax=parsed.confirmed_pax,
                    source=source,
                    raw_response=parsed.raw_text,
                )
            )

    return applied


# ---------------------------------------------------------------------------
# Stats
# ---------------------------------------------------------------------------


@dataclass(slots=True)
class FunctionStats:
    function_id: uuid.UUID
    function_name: str
    function_slug: str
    confirmed_guests: int = 0
    declined_guests: int = 0
    tentative_guests: int = 0
    pending_guests: int = 0
    confirmed_pax: int = 0
    expected_pax: int | None = None


@dataclass(slots=True)
class EventRsvpStats:
    total_guest_entries: int
    total_invited_pax: int
    confirmed_guests: int
    declined_guests: int
    tentative_guests: int
    pending_guests: int
    confirmed_pax: int
    response_rate: float
    per_function: list[FunctionStats]


async def event_stats(db: AsyncSession, event_id: uuid.UUID) -> EventRsvpStats:
    """Aggregate RSVP numbers for the dashboard, per function and overall."""
    totals = (
        await db.execute(
            select(
                func.count(Guest.id),
                func.coalesce(func.sum(Guest.pax), 0),
            ).where(Guest.event_id == event_id, Guest.deleted_at.is_(None))
        )
    ).one()
    total_entries, total_pax = int(totals[0] or 0), int(totals[1] or 0)

    overall_rows = (
        await db.execute(
            select(Guest.overall_rsvp_status, func.count(Guest.id), func.sum(Guest.pax))
            .where(Guest.event_id == event_id, Guest.deleted_at.is_(None))
            .group_by(Guest.overall_rsvp_status)
        )
    ).all()
    by_status = {row[0]: (int(row[1] or 0), int(row[2] or 0)) for row in overall_rows}

    confirmed = by_status.get(RsvpStatus.ATTENDING, (0, 0))
    declined = by_status.get(RsvpStatus.NOT_ATTENDING, (0, 0))
    tentative = by_status.get(RsvpStatus.TENTATIVE, (0, 0))
    pending = by_status.get(RsvpStatus.PENDING, (0, 0))

    functions = (
        await db.execute(
            select(EventFunction)
            .where(EventFunction.event_id == event_id)
            .order_by(EventFunction.sequence, EventFunction.function_date)
        )
    ).scalars().all()

    fn_rows = (
        await db.execute(
            select(
                GuestFunctionRsvp.function_id,
                GuestFunctionRsvp.status,
                func.count(GuestFunctionRsvp.id),
                func.coalesce(func.sum(GuestFunctionRsvp.confirmed_pax), 0),
            )
            .where(GuestFunctionRsvp.event_id == event_id)
            .group_by(GuestFunctionRsvp.function_id, GuestFunctionRsvp.status)
        )
    ).all()

    grouped: dict[uuid.UUID, dict[RsvpStatus, tuple[int, int]]] = defaultdict(dict)
    for function_id, status, count, pax in fn_rows:
        grouped[function_id][status] = (int(count or 0), int(pax or 0))

    per_function: list[FunctionStats] = []
    for function in functions:
        buckets = grouped.get(function.id, {})
        answered = sum(c for c, _ in buckets.values())
        stats = FunctionStats(
            function_id=function.id,
            function_name=function.name,
            function_slug=function.slug,
            confirmed_guests=buckets.get(RsvpStatus.ATTENDING, (0, 0))[0],
            declined_guests=buckets.get(RsvpStatus.NOT_ATTENDING, (0, 0))[0],
            tentative_guests=buckets.get(RsvpStatus.TENTATIVE, (0, 0))[0],
            # Guests with no row at all for this function are pending too.
            pending_guests=(
                buckets.get(RsvpStatus.PENDING, (0, 0))[0] + max(total_entries - answered, 0)
            ),
            confirmed_pax=buckets.get(RsvpStatus.ATTENDING, (0, 0))[1],
            expected_pax=function.expected_pax,
        )
        per_function.append(stats)

    responded = confirmed[0] + declined[0] + tentative[0]
    response_rate = round(responded / total_entries * 100, 1) if total_entries else 0.0

    return EventRsvpStats(
        total_guest_entries=total_entries,
        total_invited_pax=total_pax,
        confirmed_guests=confirmed[0],
        declined_guests=declined[0],
        tentative_guests=tentative[0],
        pending_guests=pending[0],
        confirmed_pax=confirmed[1],
        response_rate=response_rate,
        per_function=per_function,
    )
