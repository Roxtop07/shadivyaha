# ShadiVyaha — Software Architecture, Functionalities & Routes Specification

> **Platform:** ShadiVyaha (Luxury Wedding Operations & Guest Logistics Platform)  
> **Version:** 1.0.0  
> **Environment:** Next.js 16 (Turbopack) + FastAPI (Python 3.12) + PostgreSQL 16 / SQLite  
> **Generated:** October 2026  

---

## Table of Contents
1. [Executive Overview](#1-executive-overview)
2. [System Architecture & Tech Stack](#2-system-architecture--tech-stack)
3. [Core Functional Modules](#3-core-functional-modules)
4. [Frontend Application Routes](#4-frontend-application-routes)
5. [Frontend Internal API Routes](#5-frontend-internal-api-routes)
6. [FastAPI Backend Endpoints](#6-fastapi-backend-endpoints)
7. [Role-Based Access Control (RBAC) Specification](#7-role-based-access-control-rbac-specification)
8. [Data Models & Persistence Architecture](#8-data-models--persistence-architecture)
9. [Local Running & Development Guide](#9-local-running--development-guide)

---

## 1. Executive Overview

**ShadiVyaha** is a wedding operations platform engineered for multi-day, high-stakes Indian weddings. It unifies operations that are traditionally fragmented across spreadsheets, WhatsApp chats, and paper notes into a single, cohesive command center.

The platform provides:
- Dual-portal access: An operations control suite for planners and coordinators, and a frictionless self-service portal for guests.
- Micro-logistics automation: Real-time airport/railway pickup dispatch, driver allocation, and flight tracking.
- Dynamic rooming matrix: Visual hotel room inventory, guest allocation, and check-in/out tracking.
- Showflow run-sheets: Second-by-second stage cues, artist timings, and audio-visual cues.
- Multi-tier RBAC: 27 roles and 67 permissions ensuring horizontal wedding isolation and vertical department isolation.

---

## 2. System Architecture & Tech Stack

```
+---------------------------------------------------------------------------------+
|                                 CLIENT BROWSERS                                 |
|               (Staff Desktop & Mobile Web / Guest Mobile Devices)                |
+---------------------------------------------------------------------------------+
                                        |
                   +--------------------+--------------------+
                   |                                         |
                   v                                         v
+--------------------------------------+  +---------------------------------------+
|        NEXT.JS FRONTEND HUB          |  |         FASTAPI MICROSERVICE          |
|  - Next.js 16 (Turbopack, App Router)|  |  - FastAPI 0.115 + Python 3.12        |
|  - React 19 + TypeScript             |  |  - Async SQLAlchemy 2.0 Engine        |
|  - Tailwind CSS 4 ("Shaadi Blush")   |  |  - Alembic Database Migrations        |
|  - Lucide Icons & Framer Motion      |  |  - Strict Pydantic v2 Validation      |
|  - Port: 3000                        |  |  - Port: 8000                         |
+--------------------------------------+  +---------------------------------------+
                   |                                         |
                   v                                         v
+--------------------------------------+  +---------------------------------------+
|           LOCAL PRISMA DB            |  |         POSTGRESQL 16 DATABASE        |
|  - SQLite (db/custom.db)             |  |  - Main transactional store           |
|  - In-memory mock shim (src/lib/db)  |  |  - Full relational schema (20+ tables)|
|  - Demo data pre-seeded              |  |  - Port: 5432                         |
+--------------------------------------+  +---------------------------------------+
                                                             |
                                                             v
                                          +---------------------------------------+
                                          |          EXTERNAL GATEWAYS            |
                                          |  - WhatsApp: Interakt/Gupshup/Twilio  |
                                          |  - Storage: S3 / Cloudflare R2 / Local|
                                          +---------------------------------------+
```

---

## 3. Core Functional Modules

### 3.1 Operations Overview & KPI Command Center
- **Live Statistics**: Total invited guests, RSVP confirmations, room occupancy percentage, pending airport transfers, and department progress.
- **Wedding Switching**: Instant context switching between multiple concurrent weddings (e.g. Sharma Wedding vs. Kapoor Wedding) with scoped access.
- **Action Trays**: One-click shortcuts for adding guests, assigning rooms, booking transport, and broadcasting notifications.

### 3.2 Event Itinerary & Function Scheduler
- **Ritual-by-Ritual Timetable**: Complete timeline for Mehendi, Sangeet, Haldi, Baraat, Varmala, Pheras, and Reception.
- **Venue & Theme Mapping**: Physical spaces (ballrooms, lawns, pool decks) mapped with dress codes and decor themes.

### 3.3 Execution Showflow (Run-Sheet)
- **Live Cue Sheet**: Second-by-second timeline for stage managers, audio engineers, lighting coordinators, and emcees.
- **Performer & Family Cues**: Entry song triggers, family dance cues, mic allocations, and technical notes.

### 3.4 Cross-Department Orchestration
- **6 Discrete Departments**:
  1. Food & Beverage (F&B / Catering)
  2. Decor, Florals & Production
  3. Photography, Cinematography & Drone
  4. Entertainment & Artist Management
  5. Logistics, Fleet & Transport
  6. Hospitality & Front Desk
- **Task Workflow**: Task delegation, priorities, deadline countdowns, SLAs, and vendor contact links.

### 3.5 Guest Master Registry
- **Categorization**: Bride Side / Groom Side, VIP / VVIP / General, and Family Groups.
- **RSVP Tracking**: Function-level attendance confirmation with companion (plus-one) handling.
- **Dietary & Special Needs**: Jain, Pure Veg, Vegan, allergies, wheelchair assistance, and child seats.
- **Government ID Vault**: Secure handling of Aadhaar and Passport files required for hotel check-in compliance, guarded by restricted permissions.

### 3.6 Hospitality & Accommodation Grid
- **Hotel Venues**: Multiple property support, room block inventories, and room types (Standard, Suite, Villa).
- **Interactive Room Allocations**: Visual assignment grid to pair guests and family units while preventing conflicting room assignments.
- **Key Desk**: Real-time room status, key handover tracking, and early check-in / late check-out logs.

### 3.7 Travel Desk & Fleet Logistics
- **Transit Schedule**: Inbound/outbound flight and train tracking with PNR, airline/carrier, and arrival terminal.
- **Fleet Management**: Vehicle profiles (Innova, Crysta, Fortuner, Tempo Traveller, Luxury Coaches) and driver contacts.
- **Dispatch Board**: Live pickup queue with automated vehicle allocation, driver assignment, and passenger manifests.

### 3.8 Broadcast & Communication Hub (Inbox)
- **WhatsApp Automation**: Pre-approved WhatsApp templates for invitations, pickup vouchers, and schedule shifts.
- **Targeted Broadcasting**: Cohort segmentation (e.g. notify only Groom Side guests about Baraat timing changes).

### 3.9 Meeting Minutes & Decision Tracker
- **Central Minutes Register**: Logs client consultations, family approvals, change requests, and vendor agreements.

### 3.10 Reports & Export Suite
- **Custom Exports**: Generates hospitality rooming lists, driver pickup sheets, catering headcounts, and RSVP summaries in CSV/PDF formats.

### 3.11 Tamper-Evident Audit Logs
- **Audit Trail**: Every creation, edit, deletion, room swap, or role modification is stored with actor ID, timestamp, and IP.

### 3.12 Guest Self-Service Portal
- **Zero-Password Authentication**: One-time PIN (OTP) login sent straight to the guest's WhatsApp.
- **Hard Privacy Wall**: Guests only see their own schedule, allocated room, and assigned ride—never vendor costs, budgets, or other guests' private details.

---

## 4. Frontend Application Routes

The Next.js web application is located at `shaadi-main/shaadi-main` and served on `http://localhost:3000`.

### Public & Authentication Routes
| Route | Page Name | Purpose |
| :--- | :--- | :--- |
| `/` | Landing Page | Luxury editorial landing page showcasing features and branding. |
| `/signin` | Sign In | Dual-portal login supporting staff email/password and guest mobile OTP. |
| `/signup` | Sign Up | Onboarding and staff account creation. |
| `/payment` | Payment Flow | Deposit and invoice payment processing. |
| `/dashboard` | Studio Showcase | Public design and component preview. |

### Staff Operations Dashboard (`/dashboard/*`)
| Route | Module | Description | Permitted Roles |
| :--- | :--- | :--- | :--- |
| `/dashboard/overview` | Command Center | High-level metrics, active wedding switcher, fast-action buttons. | Staff (All Tiers) |
| `/dashboard/event` | Event Timeline | Multi-day ritual itinerary, venues, and dress codes. | Planners, Coordinators, Admins |
| `/dashboard/showflow` | Stage Run-Sheet | Second-by-second live showflow cues and performer timings. | Production, Managers, Admins |
| `/dashboard/departments` | Department Boards | F&B, Decor, Photo, Entertainment, Logistics task boards. | Department Heads & Staff |
| `/dashboard/guests` | Guest Directory | Master guest list, RSVPs, dietary needs, ID status. | Admins, Planners, Hospitality |
| `/dashboard/hospitality` | Rooming Matrix | Hotel inventory, room allocations, check-in tracking. | Hospitality Team, Admins |
| `/dashboard/travel` | Transport Desk | Flight/train transit, vehicle fleet, and driver dispatching. | Travel Desk, Admins |
| `/dashboard/inbox` | Broadcasts & Comms | WhatsApp message broadcasting and delivery log. | Admins, Coordinators |
| `/dashboard/templates` | Message Templates | Reusable notification and SMS/WhatsApp templates. | Admins, Planners |
| `/dashboard/minutes` | Meeting Minutes | Formal decision records, client agreements, and notes. | Admins, Planners |
| `/dashboard/reports` | Analytics & Exports | Room occupancy, RSVP turnaround, transport reports. | Admins, Planners, Auditors |
| `/dashboard/activity` | System Audit | Immutable chronological log of all administrative actions. | Admins, Auditors |
| `/dashboard/users` | Staff Administration| User roles, staff invitations, and temporary permission grants.| Super Admins, Wedding Admins |
| `/dashboard/settings` | Platform Settings | System-wide and wedding-level preferences. | Super Admins, Wedding Admins |

### Guest Self-Service Experience
| Route | Module | Description | Access Level |
| :--- | :--- | :--- | :--- |
| `/dashboard/my-rsvp` | Guest RSVP | Confirm attendance for each function; specify dietary preferences. | Guest / VIP Guest |
| `/dashboard/my-travel` | Travel Details | Submit flight/train arrival and departure tickets. | Guest / VIP Guest |
| `/dashboard/my-room` | Room Voucher | View assigned hotel property, room number, and check-in instructions.| Guest / VIP Guest |
| `/dashboard/my-id` | Digital Wedding Pass | Access digital QR pass for venue entry; upload government ID copy. | Guest / VIP Guest |

---

## 5. Frontend Internal API Routes

Located in `shaadi-main/shaadi-main/src/app/api`:

| Path | Supported Methods | Description |
| :--- | :--- | :--- |
| `/api/auth/login` | `POST` | Authenticate staff credentials, issue secure httpOnly session cookie. |
| `/api/auth/logout` | `POST` | Destroy session cookie and revoke token. |
| `/api/auth/me` | `GET` | Return current authenticated user profile, active roles, and permissions. |
| `/api/auth/guest-otp` | `POST` | Generate and dispatch mobile OTP for guest authentication. |
| `/api/guests` | `GET`, `POST`, `PUT`, `DELETE` | CRUD operations for guest master records and bulk operations. |
| `/api/travel` | `GET`, `POST`, `PATCH` | Manage pickup records, fleet vehicles, and driver assignments. |
| `/api/hospitality` | `GET`, `POST`, `PATCH` | Manage hotel room blocks, allocations, and check-in states. |
| `/api/departments` | `GET`, `POST`, `PATCH` | Manage departmental tasks, team assignments, and statuses. |
| `/api/showflow` | `GET`, `POST`, `PUT` | Read and update stage cue items, performer timings, and audio cues. |
| `/api/broadcasts` | `GET`, `POST` | Query past broadcasts and queue new WhatsApp notification jobs. |
| `/api/reports` | `GET` | Compute analytics for guest turnout, room occupancy, and transport load. |
| `/api/audit` | `GET` | Fetch system audit records filtered by actor, entity, or date range. |
| `/api/tasks` | `GET`, `POST`, `PATCH` | Create and assign operational tasks to team members. |
| `/api/weddings` | `GET`, `POST`, `PATCH` | Query and update wedding configurations and active wedding state. |
| `/api/guest-self` | `GET`, `POST` | Guest self-service data ingestion (RSVPs, travel tickets, ID proofs). |

---

## 6. FastAPI Backend Endpoints

The FastAPI microservice runs on `http://127.0.0.1:8000` with documentation at `/docs`.

### 6.1 Authentication (`/api/v1/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/staff/login` | Staff login with email and password; returns JWT access token. |
| `POST` | `/api/v1/auth/staff/refresh` | Refresh an active staff token. |
| `POST` | `/api/v1/auth/guest/request-otp` | Request a 6-digit OTP sent to a guest's registered phone. |
| `POST` | `/api/v1/auth/guest/verify-otp` | Verify the OTP and issue a guest-scoped session token. |
| `POST` | `/api/v1/auth/guest/refresh` | Refresh an active guest token. |
| `GET` | `/api/v1/auth/me` | Return caller identity, role tier, and wedding permissions. |

### 6.2 Wedding Events (`/api/v1/admin/events`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/events` | List all weddings assigned to the staff member. |
| `POST` | `/api/v1/admin/events` | Create a new wedding event. |
| `GET` | `/api/v1/admin/events/{event_id}` | Retrieve specific wedding event details and config. |
| `PATCH` | `/api/v1/admin/events/{event_id}` | Update wedding metadata, dates, or settings. |
| `GET` | `/api/v1/admin/events/{event_id}/sub-events` | List all functions/rituals (Mehendi, Sangeet, etc.). |
| `POST` | `/api/v1/admin/events/{event_id}/sub-events` | Add a new function/ritual to the wedding schedule. |

### 6.3 Guest Management (`/api/v1/admin/events/{event_id}/guests`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/events/{event_id}/guests` | Paginated search, filter by side/VIP status/RSVP. |
| `POST` | `/api/v1/admin/events/{event_id}/guests` | Create a new guest entry. |
| `GET` | `/api/v1/admin/events/{event_id}/guests/{guest_id}` | Retrieve comprehensive guest record. |
| `PATCH` | `/api/v1/admin/events/{event_id}/guests/{guest_id}` | Update guest details, companion info, dietary needs. |
| `DELETE` | `/api/v1/admin/events/{event_id}/guests/{guest_id}` | Soft delete or archive guest record. |
| `GET` | `/api/v1/admin/events/{event_id}/guests/{guest_id}/govt-id` | View guest government ID number (`guest.govt_id.view` required). |
| `POST` | `/api/v1/admin/events/{event_id}/guests/{guest_id}/govt-id` | Upload/replace guest government ID document. |
| `GET` | `/api/v1/admin/events/{event_id}/guests/export` | Download full guest registry in Excel / CSV format. |

### 6.4 Travel & Logistics (`/api/v1/admin/events/{event_id}/travel`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/events/{event_id}/travel/pickups` | List all scheduled guest airport/station pickups. |
| `POST` | `/api/v1/admin/events/{event_id}/travel/pickups` | Schedule a new transit pickup. |
| `PATCH` | `/api/v1/admin/events/{event_id}/travel/pickups/{pickup_id}` | Update transit status (SCHEDULED, ASSIGNED, COMPLETED). |
| `GET` | `/api/v1/admin/events/{event_id}/travel/vehicles` | List all fleet vehicles and assigned drivers. |
| `POST` | `/api/v1/admin/events/{event_id}/travel/vehicles` | Register a new vehicle and driver. |
| `PATCH` | `/api/v1/admin/events/{event_id}/travel/vehicles/{vehicle_id}` | Update vehicle operational status. |

### 6.5 Rooms & Hospitality (`/api/v1/admin/events/{event_id}/rooms`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/events/{event_id}/rooms` | Fetch all partner hotel venues, rooms, and allocations. |
| `POST` | `/api/v1/admin/events/{event_id}/rooms/venues` | Register an accommodation venue/hotel. |
| `POST` | `/api/v1/admin/events/{event_id}/rooms` | Add room inventory to a hotel venue. |
| `POST` | `/api/v1/admin/events/{event_id}/rooms/allocate` | Allocate one or more guests to a specific room. |
| `PATCH` | `/api/v1/admin/events/{event_id}/rooms/allocations/{id}` | Update check-in status or key handover timestamp. |

### 6.6 Notifications & Webhooks
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/admin/events/{event_id}/notifications/broadcast` | Send targeted WhatsApp/SMS broadcast to guest cohorts. |
| `POST` | `/api/v1/webhooks/whatsapp` | Inbound webhook capturing delivery receipts and guest replies. |

### 6.7 Dedicated Guest Portal (`/api/v1/portal`)
> **Privacy Architecture:** Endpoints resolve the guest directly from the bearer token. No guest ID is passed as a query or path parameter, guaranteeing that a guest cannot query or tamper with another guest's record.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/portal/me` | Retrieve the guest's profile, wedding details, and function list. |
| `POST` | `/api/v1/portal/rsvp` | Submit RSVP responses and dietary requirements. |
| `POST` | `/api/v1/portal/travel` | Submit arrival and departure flight/train ticket details. |
| `GET` | `/api/v1/portal/room` | View assigned hotel, room category, and voucher details. |
| `GET` | `/api/v1/portal/itinerary` | View personalized wedding schedule. |
| `POST` | `/api/v1/portal/upload-id` | Upload ID proof document (Aadhaar, Passport). |

---

## 7. Role-Based Access Control (RBAC) Specification

The system implements a **6-Tier, 27-Role, 67-Permission** matrix:

### Role Tiers
1. **PLATFORM TIER** (Global system scope):
   - `SUPER_ADMIN`: Full unrestricted access to all weddings, users, and system configs.
   - `PLATFORM_ADMIN`: Manages platform accounts, settings, and infrastructure.
   - `PLATFORM_AUDITOR`: Read-only access across all weddings for compliance checks.
2. **WEDDING TIER** (Scoped to a single wedding):
   - `WEDDING_ADMIN`: Full administrative control over an assigned wedding.
   - `WEDDING_PLANNER`: Operations lead managing itinerary, guests, and departments.
   - `WEDDING_COORDINATOR`: On-ground coordinator managing schedules and tasks.
   - `EVENT_MANAGER`: Stage and venue operations manager.
3. **DEPARTMENT TIER** (Scoped to specific departments):
   - `DECOR_HEAD` / `DECOR_STAFF`: Stage setups, floral, theme production.
   - `CATERING_HEAD` / `CATERING_STAFF`: Menu execution, dietary headcounts.
   - `PHOTO_HEAD` / `PHOTO_STAFF`: Photography, video, and drone schedules.
   - `ENTERTAINMENT_HEAD` / `ENTERTAINMENT_STAFF`: Artists, bands, audio/visual cues.
4. **TRAVEL TIER** (Scoped to travel desk):
   - `TRAVEL_MANAGER`: Fleet operations, vehicle dispatching, airport desk.
   - `FLEET_LEAD`: Vehicle inventory and maintenance.
   - `TRAVEL_COORDINATOR`: Terminal meet-and-greets.
   - `DRIVER`: Assigned trip details and passenger manifests.
5. **HOSPITALITY TIER** (Scoped to hotel accommodation):
   - `HOSPITALITY_LEAD`: Hotel coordination, room allocations, check-ins.
   - `HOTEL_DESK_STAFF`: Key handover, welcome kits, check-in desk.
   - `ROOM_COORDINATOR`: Housekeeping and special room requests.
6. **GUEST TIER** (Self-service scope):
   - `VIP_GUEST_BRIDE` / `VIP_GUEST_GROOM`: Immediate family with VIP logistics.
   - `GUEST`: Standard attendee access to personalized portal.
   - `COMPANION`: Plus-one or dependent linked to primary guest.

### Core Permission Categories (67 Total Permissions)
- `guest.*`: `view`, `create`, `update`, `delete`, `assign`, `export`
- `guest.govt_id.*`: `view`, `download`, `upload`, `delete` *(strictly gated)*
- `travel.*`: `view`, `manage`, `assign`, `update`
- `hospitality.*`: `view`, `manage`, `rooms.assign`
- `department.*`: `view`, `manage`
- `showflow.*`: `view`, `manage`
- `minutes.*`: `view`, `manage`
- `broadcast.*`: `view`, `send`
- `templates.*`: `view`, `manage`
- `task.*`: `view`, `create`, `update`, `delete`, `assign`
- `reports.*`: `view`, `export`
- `audit.*`: `view`, `export`
- `user.*`: `view`, `create`, `update`, `suspend`, `activate`
- `role.*`: `assign`, `revoke`
- `wedding.*`: `view`, `update`, `manage`

---

## 8. Data Models & Persistence Architecture

The backend database defines 20+ tables organized into logical clusters:

1. **Authentication & Identity**:
   - `User`: Identity master with salted bcrypt/scrypt password hashes.
   - `Role`: System roles catalog.
   - `Permission`: Discrete capability definitions.
   - `UserRole`: Scoped role assignment linking user, role, wedding, and department.
   - `TemporaryPermission`: Time-expiring capability overrides.
   - `Session`: Active user session tokens with expiry tracking.
2. **Event & Logistics**:
   - `Event`: Wedding master record (slug, name, dates, status).
   - `EventFunction`: Ritual sub-events (date, start/end time, venue, dress code).
   - `Department`: Operational teams per wedding.
   - `Task`: Departmental and cross-team actionable deliverables.
3. **Guest & RSVP**:
   - `Guest`: Master profile (bride/groom side, VIP tier, dietary requirements, phone, email).
   - `GuestFunctionRsvp`: Function-by-function attendance confirmation and meal preferences.
   - `GuestCompanion`: Dependents and plus-ones associated with a primary guest.
4. **Hospitality**:
   - `EventVenue`: Partner hotels and event grounds.
   - `VenueRoom`: Individual room numbers, categories, and capacities.
   - `RoomAllocation`: Guest-to-room assignment with check-in/out timestamps.
5. **Travel & Transit**:
   - `GuestTrip`: Inbound and outbound journeys (carrier, PNR, terminal, time).
   - `Vehicle`: Fleet registration (make, model, capacity, registration number).
   - `Driver`: Driver contact and assignment profile.
   - `PickupSchedule`: Link between trips, vehicles, drivers, and operational status.
6. **Communication & Auditing**:
   - `Broadcast`: Outgoing mass messaging batches and recipient counts.
   - `NotificationLog`: Individual message status records (SENT, DELIVERED, READ, FAILED).
   - `AuditLog`: Immutable log of administrative events with actor context and IP address.

---

## 9. Local Running & Development Guide

### Active Ports & Services
| Component | Local URL | Port |
| :--- | :--- | :--- |
| **Frontend Application** | [http://localhost:3000](http://localhost:3000) | 3000 |
| **FastAPI Backend** | [http://127.0.0.1:8000](http://127.0.0.1:8000) | 8000 |
| **Interactive API Docs** | [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) | 8000 |
| **PostgreSQL Database** | `localhost:5432` | 5432 |

### Pre-Seeded Demo Accounts (Password: `demo1234`)
| Role | Email |
| :--- | :--- |
| **Super Admin** | `super@shadivyaha.io` |
| **Platform Admin** | `platform@shadivyaha.io` |
| **Wedding Admin (Sharma)** | `admin.sharma@shadivyaha.io` |
| **Wedding Admin (Kapoor)** | `admin.kapoor@shadivyaha.io` |
| **Dual-Role (Admin + Coordinator)** | `dual@shadivyaha.io` |
| **Wedding Planner** | `planner@shadivyaha.io` |
| **Photo Team** | `photo.head@shadivyaha.io` / `photo.staff@shadivyaha.io` |
| **Travel Desk** | `travel.manager@shadivyaha.io` / `travel.staff@shadivyaha.io` |
| **Guest / VIP** | `guest.a@shadivyaha.io` / `vip.guest@shadivyaha.io` |
| **Auditor** | `auditor@shadivyaha.io` |

### Service Start Commands
```powershell
# 1. Start the FastAPI backend (from backend directory)
cd "d:\Client works\shaddi_vivah\backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# 2. Start the Next.js frontend (from frontend project directory)
cd "d:\Client works\shaddi_vivah\shaadi-main\shaadi-main"
npm run dev
```
