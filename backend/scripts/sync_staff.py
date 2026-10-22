import asyncio
import uuid
from sqlalchemy import select
from app.database import SessionLocal
from app.models.event import Event
from app.models.org import Organization, StaffUser, EventStaffAssignment
from app.models.enums import StaffRole
import os

from app.config import settings
from app.security import hash_password


async def sync_staff():
    # Local development only: never reset real staff passwords to a shared value.
    if settings.is_production:
        raise SystemExit("Refusing to reset staff passwords in production.")
    demo_pw = os.environ.get("SYNC_STAFF_PASSWORD")
    if not demo_pw:
        raise SystemExit("Set SYNC_STAFF_PASSWORD to the local demo password to use.")
    pw_hash = hash_password(demo_pw)

    accounts = [
        ("super@shadivyaha.io", "Super Admin", StaffRole.OWNER, "+919800000001"),
        ("admin.sharma@shadivyaha.io", "Wedding Admin", StaffRole.OWNER, "+919800000002"),
        ("planner@shadivyaha.io", "Lead Wedding Planner", StaffRole.COORDINATOR, "+919800000003"),
        ("karan.sharma@shadivyaha.com", "Karan Sharma", StaffRole.COORDINATOR, "+919811122233"),
        ("pooja.verma@shadivyaha.com", "Pooja Verma", StaffRole.HOSPITALITY, "+919822233344"),
        ("admin@shadivyaha.com", "Manish Admin", StaffRole.OWNER, "+919833344455"),
        ("travel.manager@shadivyaha.io", "Travel Desk Manager", StaffRole.COORDINATOR, "+919800000004"),
        ("travel.staff@shadivyaha.io", "Chauffeur Lead", StaffRole.HOSPITALITY, "+919800000005"),
        ("photo.head@shadivyaha.io", "Photo & Video Head", StaffRole.HOSPITALITY, "+919800000006"),
        ("photo.staff@shadivyaha.io", "Cinematographer", StaffRole.HOSPITALITY, "+919800000007"),
        ("auditor@shadivyaha.io", "Operations Auditor", StaffRole.COORDINATOR, "+919800000008"),
        ("dual@shadivyaha.io", "Senior Director", StaffRole.OWNER, "+919800000009"),
    ]

    async with SessionLocal() as db:
        event = (await db.execute(select(Event))).scalars().first()
        org = (await db.execute(select(Organization))).scalars().first()

        for email, name, role, phone in accounts:
            user = (await db.execute(select(StaffUser).where(StaffUser.email == email))).scalar_one_or_none()
            if user:
                user.password_hash = pw_hash
                user.is_active = True
                user.failed_login_count = 0
                user.locked_until = None
                print(f"Updated password for existing user: {email}")
            else:
                user = StaffUser(
                    id=uuid.uuid4(),
                    organization_id=org.id,
                    email=email,
                    full_name=name,
                    phone=phone,
                    role=role,
                    password_hash=pw_hash,
                    is_active=True,
                )
                db.add(user)
                await db.flush()
                print(f"Created staff user: {email}")

            # Assign to event if not already assigned
            assignment = (await db.execute(
                select(EventStaffAssignment).where(
                    EventStaffAssignment.event_id == event.id,
                    EventStaffAssignment.staff_user_id == user.id,
                )
            )).scalar_one_or_none()

            if not assignment:
                db.add(EventStaffAssignment(
                    id=uuid.uuid4(),
                    event_id=event.id,
                    staff_user_id=user.id,
                    role_on_event=role,
                ))
                print(f"Assigned {email} to wedding {event.name}")

        await db.commit()
        print("Staff accounts synced with the SYNC_STAFF_PASSWORD password.")


if __name__ == "__main__":
    asyncio.run(sync_staff())
