"""Create the WhatsApp message templates this app sends, in your WhatsApp Business Account.

WhatsApp only lets a business start a conversation with an approved template.
These four match what the code sends: same names, same {{n}} variables in the
same order (see app/services/notifications/automation.py and dispatch.py).

    python -m scripts.whatsapp_templates            # show what would be created
    python -m scripts.whatsapp_templates --create   # create them in Meta
    python -m scripts.whatsapp_templates --status   # approval status of each

Needs WHATSAPP_CLOUD_API_TOKEN (a system-user token with
whatsapp_business_management) and WHATSAPP_CLOUD_BUSINESS_ACCOUNT_ID.
Meta reviews each template, usually within minutes; once "APPROVED", put the
printed WHATSAPP_*_TEMPLATE lines in the backend .env and restart.
"""

from __future__ import annotations

import argparse
import json
import sys

import httpx

from app.config import settings

LANGUAGE = settings.whatsapp_template_language or "en"
OTP_MINUTES = max(1, settings.otp_ttl_seconds // 60)

#: (env var, template). Body variables are positional, in the order the code passes them.
TEMPLATES: list[tuple[str, dict]] = [
    (
        "WHATSAPP_RSVP_TEMPLATE",
        {
            "name": "shadivyaha_rsvp_reminder",
            "category": "UTILITY",
            "components": [
                {
                    "type": "BODY",
                    "text": (
                        "Namaste {{1}} ji! We look forward to celebrating the wedding of {{2}} with you "
                        "({{3}}).\n\nPlease confirm your attendance so we can arrange your stay and "
                        "airport pickup. Guest portal: {{4}}\n\nTap a button below or reply YES or NO."
                    ),
                    "example": {
                        "body_text": [
                            ["Rahul Mehta", "Aarav & Ananya", "Dec 01 - Dec 03, 2026", "https://example.com/signin?event=A-2026"]
                        ]
                    },
                },
                {"type": "FOOTER", "text": "ShadiVyaha Hospitality Desk"},
                {
                    "type": "BUTTONS",
                    # Taps come back as this text, which the reply parser reads as yes / no.
                    "buttons": [
                        {"type": "QUICK_REPLY", "text": "Yes, attending"},
                        {"type": "QUICK_REPLY", "text": "Can't attend"},
                    ],
                },
            ],
        },
    ),
    (
        "WHATSAPP_ROOM_TEMPLATE",
        {
            "name": "shadivyaha_room_confirmed",
            "category": "UTILITY",
            "components": [
                {
                    "type": "BODY",
                    "text": (
                        "Namaste {{1}} ji! Your stay for the wedding of {{2}} is confirmed.\n\n"
                        "Hotel: {{3}}\nRoom: {{4}}\nCheck-in: {{5}}\n\n"
                        "Your keys will be ready at reception."
                    ),
                    "example": {
                        "body_text": [["Rahul Mehta", "Aarav & Ananya", "Rambagh Palace", "Suite 204", "Dec 01, 2026"]]
                    },
                },
                {"type": "FOOTER", "text": "ShadiVyaha Hospitality Desk"},
            ],
        },
    ),
    (
        "WHATSAPP_PICKUP_TEMPLATE",
        {
            "name": "shadivyaha_pickup_assigned",
            "category": "UTILITY",
            "components": [
                {
                    "type": "BODY",
                    "text": (
                        "Namaste {{1}} ji! Your chauffeur for the wedding of {{2}} is assigned.\n\n"
                        "Chauffeur: {{3}} ({{4}})\nVehicle: {{5}}\nMeeting point: {{6}}\n\n"
                        "Please call your chauffeur when you land."
                    ),
                    "example": {
                        "body_text": [
                            ["Rahul Mehta", "Aarav & Ananya", "Ramesh Yadav", "+91 98290 71234", "RJ14 TT 4521", "Arrivals Gate 2"]
                        ]
                    },
                },
                {"type": "FOOTER", "text": "ShadiVyaha Travel Desk"},
            ],
        },
    ),
    (
        "WHATSAPP_OTP_TEMPLATE",
        {
            # Authentication templates have fixed wording set by Meta.
            "name": "shadivyaha_login_code",
            "category": "AUTHENTICATION",
            "components": [
                {"type": "BODY", "add_security_recommendation": True},
                {"type": "FOOTER", "code_expiration_minutes": OTP_MINUTES},
                {"type": "BUTTONS", "buttons": [{"type": "OTP", "otp_type": "COPY_CODE", "text": "Copy code"}]},
            ],
        },
    ),
]


def _check_config() -> tuple[str, str]:
    token = settings.whatsapp_cloud_api_token
    waba = settings.whatsapp_cloud_business_account_id
    missing = [n for n, v in (("WHATSAPP_CLOUD_API_TOKEN", token), ("WHATSAPP_CLOUD_BUSINESS_ACCOUNT_ID", waba)) if not v]
    if missing:
        raise SystemExit(f"Set {', '.join(missing)} in the backend .env first.")
    return token, waba


def _url(waba: str) -> str:
    return f"{settings.whatsapp_cloud_base_url.rstrip('/')}/{waba}/message_templates"


def show() -> None:
    for env, template in TEMPLATES:
        print(f"# {env}")
        print(json.dumps({**template, "language": LANGUAGE}, indent=2, ensure_ascii=False))
        print()
    print("Run with --create to create these in your WhatsApp Business Account.")


def create() -> int:
    token, waba = _check_config()
    failed = 0
    with httpx.Client(timeout=30, headers={"Authorization": f"Bearer {token}"}) as http:
        for env, template in TEMPLATES:
            resp = http.post(_url(waba), json={**template, "language": LANGUAGE})
            body = resp.json() if resp.content else {}
            if resp.status_code < 300:
                print(f"created  {template['name']:<30} status={body.get('status', '?')}")
            elif "already exists" in json.dumps(body).lower() or body.get("error", {}).get("error_subcode") == 2388024:
                print(f"exists   {template['name']}")
            else:
                failed += 1
                err = body.get("error", {})
                print(f"FAILED   {template['name']}: {err.get('error_user_msg') or err.get('message') or resp.text}")
    print("\nWhen approved, add to the backend .env:")
    for env, template in TEMPLATES:
        print(f"{env}={template['name']}")
    print(f"WHATSAPP_TEMPLATE_LANGUAGE={LANGUAGE}")
    return 1 if failed else 0


def status() -> int:
    token, waba = _check_config()
    names = {t["name"] for _, t in TEMPLATES}
    with httpx.Client(timeout=30, headers={"Authorization": f"Bearer {token}"}) as http:
        resp = http.get(_url(waba), params={"fields": "name,status,language,category,rejected_reason", "limit": 200})
    if resp.status_code >= 300:
        print(resp.text)
        return 1
    found = {t["name"]: t for t in resp.json().get("data", []) if t.get("name") in names}
    for _, template in TEMPLATES:
        t = found.get(template["name"])
        if t is None:
            print(f"missing  {template['name']}")
        else:
            reason = t.get("rejected_reason")
            extra = f" ({reason})" if reason and reason != "NONE" else ""
            print(f"{t['status']:<9}{t['name']:<30} {t.get('language')} {t.get('category')}{extra}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--create", action="store_true", help="create the templates in Meta")
    group.add_argument("--status", action="store_true", help="show each template's approval status")
    args = parser.parse_args()
    if args.create:
        return create()
    if args.status:
        return status()
    show()
    return 0


if __name__ == "__main__":
    sys.exit(main())
