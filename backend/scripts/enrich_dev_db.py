"""Enrich dev.db with multi-hotel, multi-floor rooms, realistic allocations, and travel pickups."""

import asyncio
import uuid
from datetime import date, datetime, timezone
from sqlalchemy import select
from app.database import SessionLocal
from app.models.enums import (
    DriveArrangement,
    PickupStatus,
    RoomAllocationStatus,
    TransportMode,
    TripDirection,
)
from app.models.event import Event
from app.models.venue import Venue, VenueRoom, EventVenue, RoomAllocation
from app.models.guest import Guest
from app.models.travel import GuestTrip, Pickup, PickupChecklistItem
from app.services.seed_data import PICKUP_SOP_ITEMS


async def enrich():
    async with SessionLocal() as db:
        # 1. Update event name to remove em dash artifact
        event = (await db.execute(select(Event))).scalars().first()
        if not event:
            print("No event found to enrich.")
            return

        event.name = "The Royal Jaipur Celebration: Aarav & Ananya"
        print(f"Updated event name: {event.name}")

        # 2. Add Second Venue: Taj Jai Mahal Palace
        taj_venue_id = uuid.UUID("88888888-2222-1111-1111-111111111111")
        taj_venue = (await db.execute(select(Venue).where(Venue.id == taj_venue_id))).scalar_one_or_none()
        if not taj_venue:
            taj_venue = Venue(
                id=taj_venue_id,
                organization_id=event.organization_id,
                name="Taj Jai Mahal Palace",
                slug="taj-jai-mahal-palace",
                venue_type="Palace Hotel",
                city="Jaipur",
                total_rooms=40,
                is_active=True,
            )
            db.add(taj_venue)
            await db.flush()
            print("Added Venue: Taj Jai Mahal Palace")

        # Link to EventVenue
        taj_ev_id = uuid.UUID("88888888-2222-3333-1111-111111111111")
        taj_ev = (await db.execute(select(EventVenue).where(EventVenue.id == taj_ev_id))).scalar_one_or_none()
        if not taj_ev:
            taj_ev = EventVenue(
                id=taj_ev_id,
                event_id=event.id,
                venue_id=taj_venue.id,
                role="secondary",
                check_in_date=date(2026, 8, 22),
                check_out_date=date(2026, 8, 26),
            )
            db.add(taj_ev)
            await db.flush()
            print("Linked Taj Jai Mahal Palace to Event")

        # 3. Add Multi-Floor Rooms to Taj Jai Mahal Palace
        taj_rooms_data = [
            # Ground Floor
            ("Ground Floor", "101", "Palace Garden Room", 2),
            ("Ground Floor", "102", "Palace Garden Room", 2),
            ("Ground Floor", "105", "Garden Villa Suite", 4),
            # 1st Floor
            ("1st Floor", "201", "Royal Rajput Suite", 3),
            ("1st Floor", "202", "Luxury Palace Suite", 2),
            ("1st Floor", "203", "Heritage Deluxe Room", 2),
            # 2nd Floor
            ("2nd Floor", "301", "Maharaja Suite", 4),
            ("2nd Floor", "302", "Imperial Suite", 2),
        ]

        existing_taj_rooms = (await db.execute(select(VenueRoom).where(VenueRoom.venue_id == taj_venue.id))).scalars().all()
        existing_room_nums = {r.room_number for r in existing_taj_rooms}

        for floor, num, r_type, max_pax in taj_rooms_data:
            if num not in existing_room_nums:
                new_room = VenueRoom(
                    id=uuid.uuid4(),
                    venue_id=taj_venue.id,
                    room_number=num,
                    room_type=r_type,
                    floor=floor,
                    building=f"Taj Palace {floor}",
                    max_occupancy=max_pax,
                    is_active=True,
                )
                db.add(new_room)
                print(f"Added Taj Room {num} on {floor}")

        await db.flush()

        # 4. Add Room Allocations
        # Guests:
        # g1: Rajesh & Sunita Malhotra
        # g2: Harsh Vardhan Singhania
        # g3: Siddharth & Natasha Kapoor
        # g4: Col. Ajay & Neena Verma (stays unassigned)
        guests = (await db.execute(select(Guest).where(Guest.event_id == event.id))).scalars().all()
        guest_by_phone = {g.phone: g for g in guests}

        # Rambagh rooms
        rambagh_rooms = (await db.execute(select(VenueRoom).where(VenueRoom.venue_id == uuid.UUID("88888888-1111-1111-1111-111111111111")))).scalars().all()
        rb_by_num = {r.room_number: r for r in rambagh_rooms}

        # Taj rooms
        taj_rooms = (await db.execute(select(VenueRoom).where(VenueRoom.venue_id == taj_venue.id))).scalars().all()
        taj_by_num = {r.room_number: r for r in taj_rooms}

        # Check existing allocations
        allocations = (await db.execute(select(RoomAllocation).where(RoomAllocation.event_id == event.id))).scalars().all()
        allocated_guest_ids = {a.guest_id for a in allocations}

        # Allocate Rajesh Malhotra -> Rambagh 101
        g1 = guest_by_phone.get("+919810012345")
        if g1 and g1.id not in allocated_guest_ids and "101" in rb_by_num:
            db.add(RoomAllocation(
                id=uuid.uuid4(),
                event_id=event.id,
                event_venue_id=uuid.UUID("88888888-2222-2222-2222-222222222222"),
                room_id=rb_by_num["101"].id,
                guest_id=g1.id,
                status=RoomAllocationStatus.ASSIGNED,
                check_in_date=date(2026, 8, 22),
                check_out_date=date(2026, 8, 26),
                occupancy=4,
                extra_bed_count=1,
                notes="Ground floor allocated for elderly comfort.",
            ))
            print("Allocated Rambagh Room 101 to Rajesh & Sunita Malhotra")

        # Allocate Harsh Vardhan Singhania -> Rambagh 201
        g2 = guest_by_phone.get("+919820098765")
        if g2 and g2.id not in allocated_guest_ids and "201" in rb_by_num:
            db.add(RoomAllocation(
                id=uuid.uuid4(),
                event_id=event.id,
                event_venue_id=uuid.UUID("88888888-2222-2222-2222-222222222222"),
                room_id=rb_by_num["201"].id,
                guest_id=g2.id,
                status=RoomAllocationStatus.ASSIGNED,
                check_in_date=date(2026, 8, 22),
                check_out_date=date(2026, 8, 26),
                occupancy=2,
                notes="VIP suite allocation.",
            ))
            print("Allocated Rambagh Room 201 to Harsh Vardhan Singhania")

        # Allocate Siddharth & Natasha Kapoor -> Taj 201
        g3 = guest_by_phone.get("+919988776655")
        if g3 and g3.id not in allocated_guest_ids and "201" in taj_by_num:
            db.add(RoomAllocation(
                id=uuid.uuid4(),
                event_id=event.id,
                event_venue_id=taj_ev_id,
                room_id=taj_by_num["201"].id,
                guest_id=g3.id,
                status=RoomAllocationStatus.ASSIGNED,
                check_in_date=date(2026, 8, 22),
                check_out_date=date(2026, 8, 26),
                occupancy=3,
                notes="Taj luxury suite.",
            ))
            print("Allocated Taj Room 201 to Siddharth & Natasha Kapoor")

        await db.flush()

        # 5. Add Trips for Guest 3 and Guest 4
        existing_trips = (await db.execute(select(GuestTrip).where(GuestTrip.event_id == event.id))).scalars().all()
        tripped_guest_ids = {t.guest_id for t in existing_trips}

        if g3 and g3.id not in tripped_guest_ids:
            trip3 = GuestTrip(
                id=uuid.uuid4(),
                event_id=event.id,
                guest_id=g3.id,
                direction=TripDirection.ARRIVAL,
                travel_date=date(2026, 8, 22),
                scheduled_at=datetime(2026, 8, 22, 14, 15, tzinfo=timezone.utc),
                scheduled_time_text="02:15 PM",
                mode=TransportMode.TRAIN,
                carrier="Vande Bharat Express",
                service_number="VB-20412",
                terminal="Platform 1",
                origin_city="New Delhi (NDLS)",
                destination_city="Jaipur Junction (JP)",
                drive_arrangement=DriveArrangement.COMPANY_PICKUP,
                pax_travelling=3,
                self_reported=True,
                is_confirmed=True,
            )
            db.add(trip3)
            await db.flush()

            # Add pickup for trip 3
            pickup3 = Pickup(
                id=uuid.uuid4(),
                event_id=event.id,
                trip_id=trip3.id,
                guest_id=g3.id,
                status=PickupStatus.ASSIGNED,
                pickup_point="Jaipur Railway Station, Gate 1 Placard Point",
                driver_name_snapshot="Vikram Choudhary",
                driver_phone_snapshot="+919829012345",
                vehicle_registration_snapshot="RJ14 TC 5521",
            )
            db.add(pickup3)
            await db.flush()

            # Create SOP checklist items
            for sop in PICKUP_SOP_ITEMS:
                db.add(PickupChecklistItem(
                    id=uuid.uuid4(),
                    event_id=event.id,
                    pickup_id=pickup3.id,
                    code=sop["code"],
                    label=sop["question"],
                    helper_text=sop.get("helper_text"),
                ))
            print("Added Trip and Pickup for Siddharth & Natasha Kapoor")

        g4 = guest_by_phone.get("+919711223344")
        if g4 and g4.id not in tripped_guest_ids:
            trip4 = GuestTrip(
                id=uuid.uuid4(),
                event_id=event.id,
                guest_id=g4.id,
                direction=TripDirection.ARRIVAL,
                travel_date=date(2026, 8, 22),
                scheduled_at=datetime(2026, 8, 22, 16, 40, tzinfo=timezone.utc),
                scheduled_time_text="04:40 PM",
                mode=TransportMode.FLIGHT,
                carrier="IndiGo",
                service_number="6E-205",
                terminal="Terminal 2 Gate 3",
                origin_city="Bengaluru (BLR)",
                destination_city="Jaipur (JAI)",
                drive_arrangement=DriveArrangement.COMPANY_PICKUP,
                pax_travelling=2,
                self_reported=True,
                is_confirmed=True,
            )
            db.add(trip4)
            await db.flush()

            pickup4 = Pickup(
                id=uuid.uuid4(),
                event_id=event.id,
                trip_id=trip4.id,
                guest_id=g4.id,
                status=PickupStatus.UNASSIGNED,
                pickup_point="Jaipur International Airport, Bay 2",
            )
            db.add(pickup4)
            await db.flush()

            for sop in PICKUP_SOP_ITEMS:
                db.add(PickupChecklistItem(
                    id=uuid.uuid4(),
                    event_id=event.id,
                    pickup_id=pickup4.id,
                    code=sop["code"],
                    label=sop["question"],
                    helper_text=sop.get("helper_text"),
                ))
            print("Added Trip and Pickup for Col. Ajay & Neena Verma")

        await db.commit()
        print("Enrichment completed successfully!")


if __name__ == "__main__":
    asyncio.run(enrich())
