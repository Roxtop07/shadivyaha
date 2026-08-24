"""Reference data the platform ships with.

Kept as plain Python structures rather than SQL fixtures so they can be diffed,
reviewed, and re-applied idempotently by ``scripts/seed.py``. Everything here is
*data* — the point of the schema design is that extending any of these lists is
an INSERT, never a migration.

Contents
--------
* ``VENDOR_TAXONOMY``      — the company's live vendor catalogue structure
* ``PICKUP_SOP_ITEMS``     — the Travel Terms SOP, ticked per pickup (Phase 1)
* ``HOTEL_CHECKLIST_ITEMS``— the venue negotiation checklist (Phase 2)
* ``DEFAULT_MESSAGE_BODIES`` — fallback WhatsApp copy, EN + HI
* ``DEFAULT_FUNCTIONS``    — typical ceremony set for a new wedding
"""

from __future__ import annotations

from app.models.enums import ChecklistItemType, NotificationPurpose

# ---------------------------------------------------------------------------
# Vendor taxonomy — category -> (slug, [subcategories])
# ---------------------------------------------------------------------------

VENDOR_TAXONOMY: list[dict] = [
    {
        "name": "Venue & Operations",
        "slug": "venue-operations",
        "position": 1,
        "description": "Physical production and infrastructure vendors.",
        "subcategories": [
            ("Decorators", "per_event"),
            ("Caterer", "per_plate"),
            ("Sound Vendor", "per_day"),
            ("Stage Light Vendor", "per_day"),
            ("LED Wall Vendor", "per_day"),
            ("Special Effects Vendor", "per_event"),
            ("Genset", "per_day"),
        ],
    },
    {
        "name": "Creative & Production",
        "slug": "creative-production",
        "position": 2,
        "description": "Photography, styling, stationery and choreography.",
        "subcategories": [
            ("Photographer", "per_day"),
            ("Makeup Artist", "per_day"),
            ("Hair Stylist", "per_day"),
            ("Mehndi Artist", "per_event"),
            ("Wedding Stationery", "per_piece"),
            ("Wedding Invitation", "per_piece"),
            ("Safa wala", "per_person"),
            ("Dance Choreographer", "per_event"),
            ("Dance Troupe", "per_event"),
            ("Special Entry Choreographer", "per_event"),
        ],
    },
    {
        "name": "Artists & Musicians",
        "slug": "artists-musicians",
        "position": 3,
        "description": "Live music and performance acts.",
        "subcategories": [
            ("Traditional Folk Band", "per_event"),
            ("Live Unplugged / Fusion Band", "per_event"),
            ("Instrumental (Classical / Fusion)", "per_event"),
            ("Celebrity Band / Singer", "per_event"),
            ("DJ-based Band", "per_event"),
            ("Sufi Band", "per_event"),
            ("Ghazal Artist", "per_event"),
            ("Musical Phera Artist", "per_event"),
            ("Anchor", "per_event"),
            ("Disc Jockey", "per_event"),
            ("Dhol wala", "per_person"),
            ("Belly Dancers", "per_person"),
        ],
    },
    {
        "name": "Ancillary Artists",
        "slug": "ancillary-artists",
        "position": 4,
        "description": "Novelty and roving acts.",
        "subcategories": [
            ("Comedian", "per_event"),
            ("Magician", "per_event"),
            ("Juggler", "per_event"),
            ("Carnival Girls", "per_person"),
            ("Dwarf Clowns", "per_person"),
            ("High Heel Walker", "per_person"),
            ("Bubble Maker", "per_event"),
            ("Character Artist", "per_person"),
            ("Rass Leela Team", "per_event"),
            ("Violinist", "per_event"),
            ("Pianist", "per_event"),
            ("Flutist", "per_event"),
            ("Percussionist", "per_event"),
        ],
    },
    {
        "name": "Live Stations",
        "slug": "live-stations",
        "position": 5,
        "description": "Experience and food counters staffed on site.",
        "subcategories": [
            ("Candle Making", "per_counter"),
            ("Perfume Selection", "per_counter"),
            ("Live Pottery", "per_counter"),
            ("Lac Bangles", "per_counter"),
            ("Coconut Water", "per_counter"),
            ("Chai wala", "per_counter"),
            ("Caricature", "per_counter"),
            ("Instant Photo", "per_counter"),
            ("Tarot Card", "per_counter"),
            ("Bartenders", "per_person"),
            ("Floral Jewellery", "per_counter"),
            ("Nail Art", "per_counter"),
            ("Instant Tattoo", "per_counter"),
        ],
    },
    {
        "name": "Assistance & Support Staff",
        "slug": "assistance-support",
        "position": 6,
        "description": "On-ground manpower and guest services.",
        "subcategories": [
            ("Welcome Hostess", "per_person"),
            ("Travel Coordinator", "per_person"),
            ("Hospitality Coordinator", "per_person"),
            ("Personal Shadow", "per_person"),
            ("Porters", "per_person"),
            ("Security", "per_person"),
            ("Valet", "per_person"),
            ("Bouncer", "per_person"),
            ("Ironing", "per_person"),
            ("Barber", "per_person"),
            ("Shoe Cobbler", "per_person"),
            ("Janitor", "per_person"),
            ("Hampers / Trousseau / Return Gifts", "per_piece"),
            ("Packers", "per_person"),
        ],
    },
]


# ---------------------------------------------------------------------------
# Pickup SOP — the client's "Travel Terms", one row per step
# ---------------------------------------------------------------------------

PICKUP_SOP_SLUG = "pickup-sop"

PICKUP_SOP_ITEMS: list[dict] = [
    {
        "code": "reach_one_hour_early",
        "question": "Reached the pickup point at least one hour early",
        "helper_text": (
            "Arrive an hour before the scheduled arrival. Flights and trains land early "
            "more often than they land late."
        ),
        "stage": "pre_arrival",
        "is_required": True,
    },
    {
        "code": "cross_check_guest_phone",
        "question": "Cross-checked the guest's phone number",
        "helper_text": "Confirm the number on the travel list is reachable before they land.",
        "stage": "pre_arrival",
        "is_required": True,
    },
    {
        "code": "platform_ticket_and_placard",
        "question": "Bought the platform ticket and carrying the placard",
        "helper_text": (
            "Railway pickups need a platform ticket. The placard must show the guest's "
            "name and the wedding hashtag."
        ),
        "stage": "pre_arrival",
        "is_required": True,
    },
    {
        "code": "driver_connected_and_sticker",
        "question": "Connected with the driver, door opened, car sticker in place",
        "helper_text": (
            "Meet the driver before the guest arrives. Sticker on the windscreen so the "
            "guest can identify the vehicle."
        ),
        "stage": "pre_arrival",
        "is_required": True,
    },
    {
        "code": "vehicle_cleanliness_confirmed",
        "question": "Confirmed vehicle cleanliness",
        "helper_text": "Interiors, seats, boot space and water bottles checked.",
        "stage": "pre_arrival",
        "is_required": True,
    },
    {
        "code": "traffic_checked_drive_slow",
        "question": "Checked traffic on the route; instructed the driver to drive slow",
        "helper_text": "Share the live route with the driver. Elders and children on board.",
        "stage": "at_arrival",
        "is_required": True,
    },
    {
        "code": "hospitality_informed",
        "question": "Informed the hospitality team on arrival",
        "helper_text": (
            "Message the hospitality desk with guest name, pax and ETA at the hotel so "
            "the room and welcome are ready."
        ),
        "stage": "post_arrival",
        "is_required": True,
    },
]

#: The two SOP steps whose completion is mirrored onto ``pickup`` columns for
#: fast board filtering. Keep in sync with ``app/services/travel.py``.
SOP_PROJECTION_MAP: dict[str, str] = {
    "driver_connected_and_sticker": "car_sticker_printed",
    "vehicle_cleanliness_confirmed": "vehicle_cleanliness_confirmed",
    "cross_check_guest_phone": "guest_phone_cross_checked",
}


# ---------------------------------------------------------------------------
# Hotel / venue negotiation checklist (Phase 2)
# ---------------------------------------------------------------------------

HOTEL_CHECKLIST_SLUG = "hotel-negotiation"

_B = ChecklistItemType.BOOLEAN
_T = ChecklistItemType.TEXT
_N = ChecklistItemType.NUMBER
_C = ChecklistItemType.CURRENCY
_TM = ChecklistItemType.TIME

HOTEL_CHECKLIST_ITEMS: list[dict] = [
    # -- Inventory & capacity ------------------------------------------------
    {"section": "Inventory & Capacity", "code": "total_room_count",
     "question": "Total number of rooms available for the block", "item_type": _N},
    {"section": "Inventory & Capacity", "code": "room_categories",
     "question": "Room categories and count in each", "item_type": _T},
    {"section": "Inventory & Capacity", "code": "banquet_hall_count",
     "question": "Number of banquet halls and pax capacity of each", "item_type": _T},
    {"section": "Inventory & Capacity", "code": "lawn_capacity",
     "question": "Lawn area and seated / floating pax capacity", "item_type": _T},
    {"section": "Inventory & Capacity", "code": "pre_function_area",
     "question": "Pre-function area available for each hall", "item_type": _T},
    {"section": "Inventory & Capacity", "code": "extra_bed_policy",
     "question": "Extra bed availability and charge per night", "item_type": _C},
    {"section": "Inventory & Capacity", "code": "child_occupancy_policy",
     "question": "Child occupancy policy and age cut-off", "item_type": _T},
    {"section": "Inventory & Capacity", "code": "complimentary_rooms",
     "question": "Complimentary rooms on the block (ratio)", "item_type": _T},
    {"section": "Inventory & Capacity", "code": "suite_upgrades",
     "question": "Complimentary suite upgrades for the couple and immediate family",
     "item_type": _T},
    {"section": "Inventory & Capacity", "code": "holding_period",
     "question": "How long is the room block held before release?", "item_type": _T},

    # -- Food & beverage ------------------------------------------------------
    {"section": "Food & Beverage Policy", "code": "outside_catering_allowed",
     "question": "Is outside catering (ODC) permitted?", "item_type": _B,
     "expects_authorization": True},
    {"section": "Food & Beverage Policy", "code": "odc_royalty_charge",
     "question": "Royalty charged on outside catering (per plate or lump sum)",
     "item_type": _C, "expects_authorization": True},
    {"section": "Food & Beverage Policy", "code": "kitchen_access_for_odc",
     "question": "Kitchen / prep area provided to the outside caterer?", "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "inhouse_menu_tasting",
     "question": "Complimentary menu tasting — how many people, when?", "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "per_plate_veg",
     "question": "Per-plate charge — vegetarian", "item_type": _C},
    {"section": "Food & Beverage Policy", "code": "per_plate_nonveg",
     "question": "Per-plate charge — non-vegetarian", "item_type": _C},
    {"section": "Food & Beverage Policy", "code": "live_counter_charges",
     "question": "Live counter charges and which are included", "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "buffet_timing",
     "question": "Buffet opening and closing time, and overtime charge", "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "floating_starters_duration",
     "question": "Floating starters — duration included and extension charge",
     "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "liquor_license",
     "question": "Does the venue hold a liquor licence? Licence number and validity",
     "item_type": _T, "expects_attachment": True},
    {"section": "Food & Beverage Policy", "code": "outside_liquor_policy",
     "question": "Is outside liquor permitted, and at what corkage?", "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "bar_policy",
     "question": "Bar policy — counters included, bartender charges, closing time",
     "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "jain_satvik_arrangements",
     "question": "Jain / satvik / no-onion-garlic kitchen arrangements", "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "midnight_snacks",
     "question": "Midnight snacks / late-night menu availability and charge",
     "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "breakfast_inclusion",
     "question": "Is breakfast included in the room rate? For how many pax?",
     "item_type": _T},
    {"section": "Food & Beverage Policy", "code": "water_bottle_policy",
     "question": "Packaged water — included or charged per bottle?", "item_type": _T},

    # -- Facilities & services ------------------------------------------------
    {"section": "Facilities & Services", "code": "parking_capacity",
     "question": "Parking capacity and overflow arrangement", "item_type": _T},
    {"section": "Facilities & Services", "code": "valet_service",
     "question": "Valet service — included or charged?", "item_type": _T},
    {"section": "Facilities & Services", "code": "cctv_coverage",
     "question": "CCTV coverage of banquet, lawn, parking and corridors", "item_type": _T},
    {"section": "Facilities & Services", "code": "cctv_footage_access",
     "question": "Can CCTV footage / feed be shared with the planner? Under what terms?",
     "item_type": _T, "expects_authorization": True},
    {"section": "Facilities & Services", "code": "laundry_service",
     "question": "Laundry — turnaround time and rate card", "item_type": _T},
    {"section": "Facilities & Services", "code": "wheelchair_access",
     "question": "Wheelchair access to all function areas; wheelchairs available?",
     "item_type": _T},
    {"section": "Facilities & Services", "code": "doctor_on_call",
     "question": "Doctor on call / nearest hospital distance", "item_type": _T},
    {"section": "Facilities & Services", "code": "backup_power",
     "question": "Backup power — DG capacity, switchover time, areas covered",
     "item_type": _T},
    {"section": "Facilities & Services", "code": "bellboys_porters",
     "question": "Number of bellboys / porters provided at peak arrival", "item_type": _N},
    {"section": "Facilities & Services", "code": "airport_transfers",
     "question": "Airport / station transfers — vehicles, rates, complimentary count",
     "item_type": _T},
    {"section": "Facilities & Services", "code": "wifi_coverage",
     "question": "Wi-Fi coverage and bandwidth in rooms and function areas",
     "item_type": _T},
    {"section": "Facilities & Services", "code": "spa_gym_pool_access",
     "question": "Spa / gym / pool access for guests and timings", "item_type": _T},
    {"section": "Facilities & Services", "code": "housekeeping_frequency",
     "question": "Housekeeping frequency during function days", "item_type": _T},
    {"section": "Facilities & Services", "code": "luggage_room",
     "question": "Luggage room for early arrivals and late departures", "item_type": _B},
    {"section": "Facilities & Services", "code": "prayer_room",
     "question": "Prayer / puja room availability", "item_type": _B},
    {"section": "Facilities & Services", "code": "smoking_areas",
     "question": "Designated smoking areas", "item_type": _T},

    # -- Event logistics ------------------------------------------------------
    {"section": "Event Logistics", "code": "baraat_procession_space",
     "question": "Space and route available for the baraat procession", "item_type": _T},
    {"section": "Event Logistics", "code": "baraat_timing_restrictions",
     "question": "Timing restrictions on the baraat (noise, entry gates)", "item_type": _T},
    {"section": "Event Logistics", "code": "outdoor_ceremony_policy",
     "question": "Outdoor ceremony policy — permitted areas and cut-off time",
     "item_type": _T},
    {"section": "Event Logistics", "code": "noise_curfew",
     "question": "Sound curfew time and decibel limit", "item_type": _T},
    {"section": "Event Logistics", "code": "weather_backup_plan",
     "question": "Weather backup — which indoor space is held, and until when?",
     "item_type": _T, "expects_authorization": True},
    {"section": "Event Logistics", "code": "vendor_access_hours",
     "question": "Vendor access hours for load-in and load-out", "item_type": _T},
    {"section": "Event Logistics", "code": "vendor_entry_charges",
     "question": "Any vendor entry / labour charges levied by the venue", "item_type": _C},
    {"section": "Event Logistics", "code": "setup_teardown_window",
     "question": "Setup and teardown window included in the rate", "item_type": _T},
    {"section": "Event Logistics", "code": "rigging_and_hanging",
     "question": "Rigging / hanging permitted from ceiling? Load limits?", "item_type": _T},
    {"section": "Event Logistics", "code": "fireworks_policy",
     "question": "Fireworks / cold pyro / phool patakhe permitted?", "item_type": _T},
    {"section": "Event Logistics", "code": "generator_placement",
     "question": "Generator and DG placement point, cabling route", "item_type": _T},
    {"section": "Event Logistics", "code": "power_load_available",
     "question": "Power load available for production (KVA) and charge beyond it",
     "item_type": _T},
    {"section": "Event Logistics", "code": "vendor_meals",
     "question": "Vendor / crew meal rate and where they are served", "item_type": _C},
    {"section": "Event Logistics", "code": "green_rooms",
     "question": "Green rooms for artists and makeup — how many, which category?",
     "item_type": _T},
    {"section": "Event Logistics", "code": "storage_space",
     "question": "Secure storage for gifts, trousseau and hampers", "item_type": _T},
    {"section": "Event Logistics", "code": "guest_check_in_desk",
     "question": "Space for a dedicated wedding check-in / hospitality desk",
     "item_type": _B},
    {"section": "Event Logistics", "code": "signage_permissions",
     "question": "Branding and signage permitted in lobby and function areas",
     "item_type": _T},

    # -- Commercial terms -----------------------------------------------------
    {"section": "Commercial Terms", "code": "negotiated_room_rate",
     "question": "Negotiated room rate per night per category", "item_type": _C,
     "expects_authorization": True},
    {"section": "Commercial Terms", "code": "hall_rental",
     "question": "Hall / lawn rental per function", "item_type": _C},
    {"section": "Commercial Terms", "code": "minimum_guarantee",
     "question": "Minimum guaranteed pax or revenue commitment", "item_type": _T,
     "expects_authorization": True},
    {"section": "Commercial Terms", "code": "taxes_applicable",
     "question": "Taxes applicable on rooms, F&B and rentals", "item_type": _T},
    {"section": "Commercial Terms", "code": "service_charge",
     "question": "Service charge percentage, if any", "item_type": _T},
    {"section": "Commercial Terms", "code": "payment_schedule",
     "question": "Payment schedule — advance, interim, final", "item_type": _T,
     "expects_authorization": True},
    {"section": "Commercial Terms", "code": "cancellation_policy",
     "question": "Cancellation and postponement policy with slabs", "item_type": _T,
     "expects_attachment": True, "expects_authorization": True},
    {"section": "Commercial Terms", "code": "attrition_allowance",
     "question": "Room attrition allowed without penalty (%)", "item_type": _N},
    {"section": "Commercial Terms", "code": "billing_procedure",
     "question": "Billing procedure — master bill vs. individual settlement",
     "item_type": _T},
    {"section": "Commercial Terms", "code": "early_checkin_late_checkout",
     "question": "Early check-in / late check-out terms and charges", "item_type": _T},
    {"section": "Commercial Terms", "code": "gst_invoice_details",
     "question": "GSTIN and invoicing entity name for the contract", "item_type": _T},
    {"section": "Commercial Terms", "code": "force_majeure",
     "question": "Force majeure and date-shift clause", "item_type": _T,
     "expects_attachment": True},
    {"section": "Commercial Terms", "code": "damage_deposit",
     "question": "Refundable damage / security deposit", "item_type": _C},
    {"section": "Commercial Terms", "code": "authorized_signatory",
     "question": "Authorised signatory for this contract (name and designation)",
     "item_type": _T, "expects_authorization": True},
]


# ---------------------------------------------------------------------------
# Default message copy (used when no per-event template exists)
# ---------------------------------------------------------------------------

DEFAULT_MESSAGE_BODIES: dict[NotificationPurpose, str] = {
    NotificationPurpose.RSVP_INVITE: (
        "Namaste {{guest_name}}! 🙏\n\n"
        "You are invited to the wedding of {{couple}} from {{event_start_date}} "
        "in {{event_city}}.\n\n"
        "Please confirm your attendance for each function by replying YES or NO, "
        "or open your guest portal: {{portal_link}}\n\n"
        "For {{pax}} guest(s). Any change in headcount, just reply with the number.\n"
        "— Hospitality desk {{hospitality_phone}}"
    ),
    NotificationPurpose.RSVP_REMINDER: (
        "Namaste {{guest_name}}, a gentle reminder 🙏\n\n"
        "We haven't received your RSVP for {{couple}}'s wedding "
        "({{event_start_date}}). Kindly confirm by replying YES or NO so we can "
        "arrange your stay and travel.\n\n"
        "Portal: {{portal_link}}\n— Hospitality desk {{hospitality_phone}}"
    ),
    NotificationPurpose.TRAVEL_DETAILS_REQUEST: (
        "Namaste {{guest_name}}! To arrange your pickup for {{couple}}'s wedding, "
        "please share your arrival date, time, mode of travel and city here: "
        "{{portal_link}}\n\n— Hospitality desk {{hospitality_phone}}"
    ),
    NotificationPurpose.PORTAL_INVITE: (
        "Namaste {{guest_name}}! 🙏\n\n"
        "Your guest portal for {{couple}}'s wedding is ready: {{portal_link}}\n"
        "Log in with this phone number — we'll send a one-time code. You can view "
        "the schedule, share travel details and see your room once assigned."
    ),
    NotificationPurpose.OTP: (
        "{{otp_code}} is your login code for {{event_name}}. "
        "It expires in {{otp_ttl_minutes}} minutes. Do not share this code."
    ),
    NotificationPurpose.ROOM_ALLOCATION: (
        "Namaste {{guest_name}}! Your stay for {{couple}}'s wedding is confirmed.\n\n"
        "🏨 {{hotel_name}}\n🛏️ Room {{room_number}}\n"
        "📅 Check-in {{check_in_date}}, check-out {{check_out_date}}\n\n"
        "Full details: {{portal_link}}\n— Hospitality desk {{hospitality_phone}}"
    ),
    NotificationPurpose.PICKUP_CONFIRMATION: (
        "Namaste {{guest_name}}! Your pickup is arranged.\n\n"
        "🚗 {{vehicle_registration}}\n👤 Driver {{driver_name}} — {{driver_phone}}\n"
        "📍 {{pickup_point}} at {{pickup_time}}\n\n"
        "Our executive will be waiting with a placard. "
        "— Hospitality desk {{hospitality_phone}}"
    ),
    NotificationPurpose.SCHEDULE_UPDATE: (
        "Namaste {{guest_name}}, an update for {{couple}}'s wedding:\n\n"
        "{{update_text}}\n\nFull schedule: {{portal_link}}"
    ),
    NotificationPurpose.CUSTOM: "{{message_body}}",
}

#: Hindi fallbacks, seeded alongside English so the multilingual path is
#: exercised from day one rather than being a theoretical capability.
DEFAULT_MESSAGE_BODIES_HI: dict[NotificationPurpose, str] = {
    NotificationPurpose.RSVP_INVITE: (
        "नमस्ते {{guest_name}} जी! 🙏\n\n"
        "{{couple}} के विवाह समारोह में आपका सादर निमंत्रण है — "
        "{{event_start_date}} से {{event_city}} में।\n\n"
        "कृपया प्रत्येक कार्यक्रम के लिए अपनी उपस्थिति की पुष्टि करें — "
        "YES या NO लिखकर उत्तर दें, या यहाँ देखें: {{portal_link}}\n\n"
        "— आतिथ्य डेस्क {{hospitality_phone}}"
    ),
    NotificationPurpose.RSVP_REMINDER: (
        "नमस्ते {{guest_name}} जी 🙏\n\n"
        "{{couple}} के विवाह ({{event_start_date}}) हेतु आपकी पुष्टि अभी प्राप्त नहीं हुई है। "
        "कृपया YES या NO लिखकर सूचित करें, जिससे आपके ठहरने और यात्रा की व्यवस्था हो सके।\n\n"
        "— आतिथ्य डेस्क {{hospitality_phone}}"
    ),
    NotificationPurpose.OTP: (
        "{{event_name}} में लॉगिन हेतु आपका कोड {{otp_code}} है। "
        "यह {{otp_ttl_minutes}} मिनट में समाप्त हो जाएगा। यह कोड किसी को न बताएं।"
    ),
    NotificationPurpose.ROOM_ALLOCATION: (
        "नमस्ते {{guest_name}} जी! आपके ठहरने की व्यवस्था हो गई है।\n\n"
        "🏨 {{hotel_name}}\n🛏️ कमरा {{room_number}}\n"
        "📅 चेक-इन {{check_in_date}}\n\n— आतिथ्य डेस्क {{hospitality_phone}}"
    ),
}


# ---------------------------------------------------------------------------
# Typical ceremony set for a new wedding
# ---------------------------------------------------------------------------

DEFAULT_FUNCTIONS: list[dict] = [
    {"name": "Mehndi", "slug": "mehndi", "sequence": 1, "day_offset": 0,
     "dress_code": "Yellow / floral"},
    {"name": "Haldi", "slug": "haldi", "sequence": 2, "day_offset": 1,
     "dress_code": "Yellow, avoid delicate fabrics"},
    {"name": "Sangeet", "slug": "sangeet", "sequence": 3, "day_offset": 1,
     "dress_code": "Indo-western, cocktail"},
    {"name": "Baraat & Pheras", "slug": "pheras", "sequence": 4, "day_offset": 2,
     "dress_code": "Traditional formal"},
    {"name": "Reception", "slug": "reception", "sequence": 5, "day_offset": 2,
     "dress_code": "Black tie / formal Indian"},
]


#: Default RSVP reminder cadence in days before the anchor date.
DEFAULT_REMINDER_CADENCE: list[int] = [14, 7, 2]
