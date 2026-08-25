# Shaadi Vibha — UI/UX Design System & Rationale (v2)
**Status:** Active Production Standard • **Tech Stack:** Next.js 14, Tailwind CSS, Framer Motion, TypeScript

---

## 1. Chosen Color Theme: Option A — Ivory & Maroon

We have fully committed to **Option A: Classic Indian Wedding Elegance**. Every screen follows strict role discipline: one dominant accent for structure, one secondary accent for decoration, and a desaturated status set.

| Token | Hex Code | Semantic Role & Discipline |
|---|---|---|
| **Canvas Background** | `#FBF7F2` | Warm ivory/off-white canvas for all screens (never stark cold white) |
| **Primary Accent (Maroon)** | `#7A2E3A` / `#4A121D` | Structure: Headings, primary action buttons, active navigation states |
| **Secondary Accent (Muted Gold)** | `#C9A15C` / `#DFB76C` | Decoration only: Delicate borders, icons, progress highlights |
| **Confirmed / Success (Sage Green)** | `#2E6F54` (bg: `#EAF3EF`) | Soft desaturated sage for confirmed attendance, completed SOP steps, verified IDs |
| **Pending / Attention (Terracotta)** | `#C86D51` (bg: `#FBECE7`) | Warm terracotta for pending responders and tasks needing coordinator follow-up |
| **Declined / Regret (Dusty Rose)** | `#A3485E` (bg: `#F8EBEF`) | Desaturated dusty rose for polite declines and cancellations (never loud red) |

---

## 2. AI-Generated Imagery Principles

AI-generated imagery is integrated purposefully as an **editorial decorative layer** rather than generic stock photography:

1. **Event Cards Fallback (`/images/event_placeholder.jpg`):** When no couple photo is provided, an elegant watercolor illustration with a Jaipur palace arch and maroon rose bouquet is displayed. Real photos take priority when uploaded.
2. **Landing & Login Hero Backdrop (`/images/hero_bg.jpg`):** Subtle ambient texture with warm fairy lights and royal floral arch, layered at 20-25% opacity with CSS blend mode so text and buttons maintain maximum contrast.
3. **Guest Portal Welcome Header (`/images/guest_welcome.jpg`):** Royal arch frame celebrating the couple's destination wedding right upon login.
4. **Empty States (`/images/empty_arrivals.jpg`):** Warm watercolor vintage wedding car illustration for "No pickups scheduled today".
5. **Operational Rule:** Generated imagery *never* replaces or obscures operational numbers, status pills, or interactive buttons.

---

## 3. Persistent Left Sidebar Navigation

Navigation is anchored to a persistent left-hand sidebar once logged in:

### Admin Sidebar:
- **Header:** Shaadi Vibha wordmark + `SV` royal monogram seal
- **Active Event Switcher:** Dropdown displaying current wedding with instant search
- **Navigation Menu:**
  - `Overview` (`/admin/rsvp` / overview dashboard)
  - `Guest Master` (`/admin/guests` — photo-forward cards + Excel round-trip)
  - `Travel & Arrivals` (`/admin/travel` — live flight tracking & 7-step SOP)
  - `Room Allocations` (`/admin/rooms` — palace suite assignments)
  - `WhatsApp Bot` (`/admin/notifications` — automated concierge)
  - `Vendors Directory` *(Phase 2 — displayed grayed with "Phase 2" badge)*
  - `Milestone Payments` *(Phase 2 — displayed grayed with "Phase 2" badge)*
  - `Live Media Gallery` *(Phase 3 — displayed grayed with "Phase 3" badge)*
- **Footer:** Coordinator profile badge + Expand/Collapse toggle (`w-64` expanded vs `w-20` compact icon-only).

### Guest Sidebar:
- Minimal 5-item shell: `Home & Schedule`, `My Travel & Pickup`, `RSVP Attendance`, `My Room & Keys`, `Govt ID Upload`.

---

## 4. Simplicity & Non-Technical Usability Rules

Every screen is designed so a non-technical family member or coordinator understands the situation in **3 seconds**:

1. **One Headline Stat per Section:** Instead of a cluttered grid of 6 equal boxes, lead with one prominent statement (e.g. *"**185 of 300** guests have confirmed they are coming"*) with a single proportional progress bar.
2. **Say It in Plain Words:** Every metric is backed by a conversational sentence (e.g. *"**63 guests** haven't responded yet — 1-click WhatsApp reminder queued"*).
3. **Color Communicates Before Reading:** Sage green indicates healthy progress; warm terracotta flags items needing attention.
4. **Progressive Disclosure:** Essential headline summaries are presented first; deep itemized tables and filters are one tap deeper.
