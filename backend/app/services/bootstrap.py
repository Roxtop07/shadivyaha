"""First start on an empty database: create the company and its master account.

A fresh production database has nobody who can sign in, and some hosts give no
shell to run the seed script. With BOOTSTRAP_OWNER_EMAIL and
BOOTSTRAP_OWNER_PASSWORD set, the first start creates them. As soon as any
staff account exists this does nothing, so the variables can stay set (change
the password after signing in, then remove BOOTSTRAP_OWNER_PASSWORD).
"""

from __future__ import annotations

import re

from sqlalchemy import func, select

from app.config import settings
from app.database import SessionLocal
from app.logging_config import get_logger
from app.models.enums import StaffRole
from app.models.org import Organization, StaffUser
from app.security import hash_password

logger = get_logger(__name__)


async def bootstrap_owner() -> bool:
    """Create the first master account if there are no staff. True if created."""
    email = settings.bootstrap_owner_email.strip().lower()
    password = settings.bootstrap_owner_password
    if not email or not password:
        return False
    async with SessionLocal() as db:
        if (await db.execute(select(func.count()).select_from(StaffUser))).scalar_one():
            return False
        org = (await db.execute(select(Organization).limit(1))).scalar_one_or_none()
        if org is None:
            name = settings.bootstrap_org_name.strip() or "ShadiVyaha"
            org = Organization(name=name, slug=re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "company", is_active=True)
            db.add(org)
            await db.flush()
        db.add(
            StaffUser(
                organization_id=org.id,
                full_name=settings.bootstrap_owner_name.strip() or "Master",
                email=email,
                password_hash=hash_password(password),
                role=StaffRole.OWNER,
                is_active=True,
            )
        )
        await db.commit()
    logger.warning("bootstrap.owner_created", email=email)
    return True
