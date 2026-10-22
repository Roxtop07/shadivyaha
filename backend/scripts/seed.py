"""Database seeding script for ShadiVyaha backend."""

import asyncio
import os
import secrets
import uuid
from datetime import date, datetime, time, timedelta, timezone

from sqlalchemy import select
from app.config import settings
from app.database import engine, SessionLocal
from app.models.base import Base
from app.models.enums import (
    DriveArrangement,
    EventStatus,
    MessageDirection,
    MessageStatus,
    NotificationChannel,
    NotificationPurpose,
    PickupStatus,
    Principal,
    RoomAllocationStatus,
    RsvpStatus,
    StaffRole,
    TransportMode,
    TripDirection,
)
from app.models.org import EventStaffAssignment, Organization, StaffUser
from app.models.event import Client, Event, EventFunction
from app.models.venue import Venue, VenueRoom, EventVenue, RoomAllocation
from app.models.guest import Guest, GuestGroup, GuestMember, GuestFunctionRsvp
from app.models.travel import GuestTrip, Driver, Pickup, PickupChecklistItem
from app.models.notification import NotificationMessage
from app.models.checklist import ChecklistTemplate, ChecklistTemplateItem
from app.security import hash_password
from app.services.seed_data import PICKUP_SOP_ITEMS, PICKUP_SOP_SLUG

def _seed_password(env_var: str) -> str:
    """Password for a demo account: from the environment, else random.

    There are no shared default passwords; a random one is printed once so a
    developer can log in locally.
    """
    return os.environ.get(env_var) or secrets.token_urlsafe(12)


async def seed():
    if settings.is_production:
        raise SystemExit("Refusing to load demo seed data into a production database.")
    staff_password = _seed_password("SEED_STAFF_PASSWORD")
    client_password = _seed_password("SEED_CLIENT_PASSWORD")

    async with SessionLocal() as db:
        # Check if already seeded
        existing_org = (await db.execute(select(Organization))).scalar_one_or_none()
        if existing_org:
            print("Database already seeded. Skipping.")
            return

        print("Seeding database...")
        
        # 1. Organization
        org = Organization(
            id=uuid.UUID("11111111-1111-1111-1111-111111111111"),
            name="ShadiVyaha Luxury Operations",
            slug="shadivyaha",
            is_active=True,
        )
        db.add(org)
        await db.flush()

        # 2. Staff Users
        karan = StaffUser(
            id=uuid.UUID("22222222-2222-2222-2222-222222222222"),
            organization_id=org.id,
            email="karan.sharma@shadivyaha.com",
            full_name="Karan Sharma",
            phone="+919811122233",
            role=StaffRole.COORDINATOR,
            password_hash=hash_password(staff_password),
            is_active=True,
        )
        pooja = StaffUser(
            id=uuid.UUID("33333333-3333-3333-3333-333333333333"),
            organization_id=org.id,
            email="pooja.verma@shadivyaha.com",
            full_name="Pooja Verma",
            phone="+919822233344",
            role=StaffRole.HOSPITALITY,
            password_hash=hash_password(staff_password),
            is_active=True,
        )
        owner = StaffUser(
            id=uuid.UUID("44444444-4444-4444-4444-444444444444"),
            organization_id=org.id,
            email="admin@shadivyaha.com",
            full_name="Manish Admin",
            phone="+919833344455",
            role=StaffRole.OWNER,
            password_hash=hash_password(staff_password),
            is_active=True,
        )
        db.add_all([karan, pooja, owner])
        await db.flush()

        # 3. Client
        client = Client(
            id=uuid.UUID("55555555-5555-5555-5555-555555555555"),
            organization_id=org.id,
            display_name="Malhotra & Singhania Families",
            primary_contact_name="Rajesh Malhotra",
            email="client@shadivyaha.com",
            phone="+919810012345",
            password_hash=hash_password(client_password),
            is_active=True,
        )
        db.add(client)
        await db.flush()

        # 4. Events
        event = Event(
            id=uuid.UUID("66666666-6666-6666-6666-666666666666"),
            organization_id=org.id,
            client_id=client.id,
            name="The Royal Jaipur Celebration — Aarav & Ananya",
            code="AARAV-ANANYA-2026",
            bride_name="Ananya Singhania",
            groom_name="Aarav Malhotra",
            hashtag="#AnanyaKiAarav",
            status=EventStatus.IN_PROGRESS,
            start_date=date(2026, 8, 22),
            end_date=date(2026, 8, 25),
            primary_city="Jaipur, Rajasthan",
            expected_guest_count=280,
            hospitality_contact_phone="+91 98290 12345",
        )
        db.add(event)
        await db.flush()

        # Non-owner staff only see weddings they are assigned to.
        db.add_all(
            [
                EventStaffAssignment(event_id=event.id, staff_user_id=karan.id, role_on_event=StaffRole.COORDINATOR, is_lead=True),
                EventStaffAssignment(event_id=event.id, staff_user_id=pooja.id, role_on_event=StaffRole.HOSPITALITY),
            ]
        )
        await db.flush()

        # 5. Functions
        fn1 = EventFunction(
            id=uuid.UUID("77777777-1111-1111-1111-111111111111"),
            event_id=event.id,
            name="Ganesh Sthapana & Welcome Lunch",
            slug="ganesh-sthapana",
            sequence=1,
            function_date=date(2026, 8, 22),
            starts_at=datetime(2026, 8, 22, 11, 0, tzinfo=timezone.utc),
            ends_at=datetime(2026, 8, 22, 14, 30, tzinfo=timezone.utc),
            call_time=time(10, 30),
            venue_note="Courtyard Pavilion, Rambagh Palace",
            dress_code="Traditional Pastel Kurta / Yellow & Peach Ethnic",
            theme="Marigold Sunshine",
            rsvp_required=True,
            is_guest_visible=True,
            expected_pax=220,
        )
        fn2 = EventFunction(
            id=uuid.UUID("77777777-2222-2222-2222-222222222222"),
            event_id=event.id,
            name="Royal Mehendi & Sundowner",
            slug="royal-mehendi",
            sequence=2,
            function_date=date(2026, 8, 22),
            starts_at=datetime(2026, 8, 22, 16, 30, tzinfo=timezone.utc),
            ends_at=datetime(2026, 8, 22, 21, 0, tzinfo=timezone.utc),
            call_time=time(16, 0),
            venue_note="Mughal Gardens & Poolside, Rambagh Palace",
            dress_code="Boho Festive / Emerald Green & Rani Pink",
            theme="Rajasthani Mela & Henna Lounge",
            rsvp_required=True,
            is_guest_visible=True,
            expected_pax=260,
        )
        fn3 = EventFunction(
            id=uuid.UUID("77777777-3333-3333-3333-333333333333"),
            event_id=event.id,
            name="Grand Sangeet & Musical Night",
            slug="grand-sangeet",
            sequence=3,
            function_date=date(2026, 8, 23),
            starts_at=datetime(2026, 8, 23, 19, 0, tzinfo=timezone.utc),
            ends_at=datetime(2026, 8, 24, 1, 30, tzinfo=timezone.utc),
            call_time=time(18, 30),
            venue_note="Maharani Grand Ballroom, Rambagh Palace",
            dress_code="Glamorous Indo-Western / Sparkling Lehengas & Tuxedos",
            theme="Starlit Palace Extravaganza",
            rsvp_required=True,
            is_guest_visible=True,
            expected_pax=280,
        )
        fn4 = EventFunction(
            id=uuid.UUID("77777777-4444-4444-4444-444444444444"),
            event_id=event.id,
            name="Haldi Phoolon Ki Holi",
            slug="haldi-ceremony",
            sequence=4,
            function_date=date(2026, 8, 24),
            starts_at=datetime(2026, 8, 24, 10, 0, tzinfo=timezone.utc),
            ends_at=datetime(2026, 8, 24, 13, 0, tzinfo=timezone.utc),
            call_time=time(9, 30),
            venue_note="Kesar Bagh Fountain Area",
            dress_code="Floral Shades of Yellow & White",
            theme="Organic Turmeric & Rose Petals",
            rsvp_required=True,
            is_guest_visible=True,
            expected_pax=240,
        )
        fn5 = EventFunction(
            id=uuid.UUID("77777777-5555-5555-5555-555555555555"),
            event_id=event.id,
            name="Baraat & Royal Wedding Pheras",
            slug="wedding-pheras",
            sequence=5,
            function_date=date(2026, 8, 24),
            starts_at=datetime(2026, 8, 24, 17, 30, tzinfo=timezone.utc),
            ends_at=datetime(2026, 8, 24, 22, 30, tzinfo=timezone.utc),
            call_time=time(17, 0),
            venue_note="Baradari Mandap Overlooking the Palace Lake",
            dress_code="Regal Royal Heritage / Sherwanis & Silk Sarees",
            theme="Imperial Rajputana Heritage",
            rsvp_required=True,
            is_guest_visible=True,
            expected_pax=280,
        )
        db.add_all([fn1, fn2, fn3, fn4, fn5])
        await db.flush()

        # 6. Venues & Rooms
        venue = Venue(
            id=uuid.UUID("88888888-1111-1111-1111-111111111111"),
            organization_id=org.id,
            name="Rambagh Palace Jaipur",
            slug="rambagh-palace",
            venue_type="Heritage Palace Hotel",
            city="Jaipur",
            total_rooms=48,
            is_active=True,
        )
        db.add(venue)
        await db.flush()

        event_venue = EventVenue(
            id=uuid.UUID("88888888-2222-2222-2222-222222222222"),
            event_id=event.id,
            venue_id=venue.id,
            role="primary",
            check_in_date=date(2026, 8, 22),
            check_out_date=date(2026, 8, 26),
        )
        db.add(event_venue)

        r101 = VenueRoom(id=uuid.UUID("88888888-3333-1111-1111-111111111111"), venue_id=venue.id, room_number="101", room_type="Palace Suite (Ground Floor)", floor="1st Floor", max_occupancy=4, is_active=True)
        r102 = VenueRoom(id=uuid.UUID("88888888-3333-2222-2222-222222222222"), venue_id=venue.id, room_number="102", room_type="Palace Suite", floor="1st Floor", max_occupancy=2, is_active=True)
        r201 = VenueRoom(id=uuid.UUID("88888888-3333-3333-3333-333333333333"), venue_id=venue.id, room_number="201", room_type="Royal Luxury Room", floor="2nd Floor", max_occupancy=3, is_active=True)
        r203 = VenueRoom(id=uuid.UUID("88888888-3333-4444-4444-444444444444"), venue_id=venue.id, room_number="203", room_type="Grand Presidential Suite", floor="2nd Floor", max_occupancy=2, is_active=True)
        r301 = VenueRoom(id=uuid.UUID("88888888-3333-5555-5555-555555555555"), venue_id=venue.id, room_number="301", room_type="Deluxe Heritage Room", floor="3rd Floor", max_occupancy=2, is_active=True)
        db.add_all([r101, r102, r201, r203, r301])
        await db.flush()

        # 7. Guests
        g1 = Guest(
            id=uuid.UUID("99999999-1111-1111-1111-111111111111"),
            event_id=event.id,
            full_name="Rajesh & Sunita Malhotra",
            pax=4,
            phone="+919810012345",
            email="rajesh.malhotra@example.com",
            elders_count=2,
            children_count=0,
            luggage_details="4 large suitcases, 2 carry-on",
            preferences="Need ground floor room for elders; wheelchair assistance needed at airport",
            side="Groom Side",
            is_vip=True,
            vip_notes="Key family members; coordinate directly with lead coordinator Karan",
            dietary_preference="Vegetarian, strictly no onion/garlic for grandmother",
            city="New Delhi",
            country="IN",
            needs_accommodation=True,
            needs_pickup=True,
            overall_rsvp_status=RsvpStatus.ATTENDING,
            rsvp_confirmed_pax=4,
            portal_enabled=True,
        )
        g2 = Guest(
            id=uuid.UUID("99999999-2222-2222-2222-222222222222"),
            event_id=event.id,
            full_name="Harsh Vardhan Singhania",
            pax=2,
            phone="+919820098765",
            email="harsh.singhania@example.com",
            elders_count=0,
            children_count=0,
            luggage_details="2 check-in bags, 2 garment bags",
            side="Bride Side",
            is_vip=True,
            dietary_preference="Jain Vegetarian",
            city="Mumbai",
            country="IN",
            needs_accommodation=True,
            needs_pickup=True,
            overall_rsvp_status=RsvpStatus.ATTENDING,
            rsvp_confirmed_pax=2,
            portal_enabled=True,
        )
        g3 = Guest(
            id=uuid.UUID("99999999-3333-3333-3333-333333333333"),
            event_id=event.id,
            full_name="Siddharth & Natasha Kapoor",
            pax=3,
            phone="+919988776655",
            elders_count=0,
            children_count=1,
            side="Groom Side",
            is_vip=False,
            city="Bengaluru",
            country="IN",
            needs_accommodation=True,
            needs_pickup=True,
            overall_rsvp_status=RsvpStatus.ATTENDING,
            rsvp_confirmed_pax=3,
            portal_enabled=True,
        )
        g4 = Guest(
            id=uuid.UUID("99999999-4444-4444-4444-444444444444"),
            event_id=event.id,
            full_name="Col. Ajay & Neena Verma",
            pax=2,
            phone="+919711223344",
            elders_count=1,
            children_count=0,
            side="Bride Side",
            is_vip=False,
            city="Chandigarh",
            country="IN",
            needs_accommodation=True,
            needs_pickup=True,
            overall_rsvp_status=RsvpStatus.PENDING,
            portal_enabled=True,
        )
        db.add_all([g1, g2, g3, g4])
        await db.flush()

        # 8. Trips & Pickups
        trip1 = GuestTrip(
            id=uuid.UUID("aaaaaaaa-1111-1111-1111-111111111111"),
            event_id=event.id,
            guest_id=g1.id,
            direction=TripDirection.ARRIVAL,
            travel_date=date(2026, 8, 22),
            scheduled_at=datetime(2026, 8, 22, 9, 45, tzinfo=timezone.utc),
            scheduled_time_text="09:45 AM",
            mode=TransportMode.FLIGHT,
            carrier="Air India",
            service_number="AI-491",
            terminal="Terminal 2",
            origin_city="New Delhi (DEL)",
            destination_city="Jaipur (JAI)",
            pnr="AI893KL",
            drive_arrangement=DriveArrangement.COMPANY_PICKUP,
            pax_travelling=4,
            self_reported=True,
            is_confirmed=True,
        )
        trip2 = GuestTrip(
            id=uuid.UUID("aaaaaaaa-2222-2222-2222-222222222222"),
            event_id=event.id,
            guest_id=g2.id,
            direction=TripDirection.ARRIVAL,
            travel_date=date(2026, 8, 22),
            scheduled_at=datetime(2026, 8, 22, 10, 15, tzinfo=timezone.utc),
            scheduled_time_text="10:15 AM",
            mode=TransportMode.FLIGHT,
            carrier="IndiGo",
            service_number="6E-512",
            terminal="Terminal 2",
            origin_city="Mumbai (BOM)",
            destination_city="Jaipur (JAI)",
            drive_arrangement=DriveArrangement.COMPANY_PICKUP,
            pax_travelling=2,
            self_reported=True,
            is_confirmed=True,
        )
        db.add_all([trip1, trip2])
        await db.flush()

        g1.primary_arrival_trip_id = trip1.id
        g2.primary_arrival_trip_id = trip2.id

        # 9. Room Allocations
        alloc1 = RoomAllocation(
            id=uuid.UUID("bbbbbbbb-1111-1111-1111-111111111111"),
            event_id=event.id,
            event_venue_id=event_venue.id,
            room_id=r101.id,
            room_label="101",
            guest_id=g1.id,
            status=RoomAllocationStatus.ASSIGNED,
            check_in_date=date(2026, 8, 22),
            check_out_date=date(2026, 8, 26),
            occupancy=4,
            notes="Ground floor allocated for elderly comfort; rollaway bed installed.",
        )
        alloc2 = RoomAllocation(
            id=uuid.UUID("bbbbbbbb-2222-2222-2222-222222222222"),
            event_id=event.id,
            event_venue_id=event_venue.id,
            room_id=r203.id,
            room_label="203",
            guest_id=g2.id,
            status=RoomAllocationStatus.ASSIGNED,
            check_in_date=date(2026, 8, 22),
            check_out_date=date(2026, 8, 26),
            occupancy=2,
            notes="VIP Welcome Hamper placed.",
        )
        db.add_all([alloc1, alloc2])

        # 10. Notifications
        notif1 = NotificationMessage(
            id=uuid.UUID("cccccccc-1111-1111-1111-111111111111"),
            event_id=event.id,
            guest_id=g1.id,
            to_phone=g1.phone,
            direction=MessageDirection.OUTBOUND,
            channel=NotificationChannel.WHATSAPP,
            purpose=NotificationPurpose.RSVP_INVITE,
            status=MessageStatus.READ,
            body="Namaste Rajesh ji! Aarav & Ananya cordially invite the Malhotra Family to their wedding celebrations at Rambagh Palace, Jaipur (Aug 22-25, 2026).",
        )
        db.add(notif1)

        await db.commit()
        print("Database seeded successfully with test organization, staff, event, guests, and venues!")
        if not os.environ.get("SEED_STAFF_PASSWORD"):
            print(f"Demo staff password (all staff accounts): {staff_password}")
        if not os.environ.get("SEED_CLIENT_PASSWORD"):
            print(f"Demo client password: {client_password}")

if __name__ == "__main__":
    asyncio.run(seed())
