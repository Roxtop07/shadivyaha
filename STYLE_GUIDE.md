# Shaddi Vivah — Design System & Navigation Architecture (v3)
**Version:** 3.1.0 • **Design Direction:** Soft Tones (Cherry Blossom, Velvet Purple & Slate Grey) • **Status:** Active Standard

---

## 1. The 5-Color Soft Tones Palette

| Swatch | Color Name | Hex Code | Role in Application |
|---|---|---|---|
| **Swatch 1** | **Velvet Mauve / Royal Purple** | `#5E3D5C` (`#391F38` dark) | Dominant structure: Headings, active sidebar navigation, royal card backgrounds. |
| **Swatch 2** | **Slate Lavender Grey** | `#7D7992` (`#534F64` dark) | Secondary structures: Subheadings, inactive icons, timeline volume strips. |
| **Swatch 3** | **Vibrant Cherry Blossom Rose** | `#D97387` (`#C45A6F` dark) | High-contrast action CTAs, highlight badges, live tickers, active step rings. |
| **Swatch 4** | **Cherry Blossom Petal Blush** | `#FAD3CE` (`#FFF2F0` light) | Soft glowing containers, hover states, stat card accents, pill backgrounds. |
| **Swatch 5** | **Cashmere Taupe Canvas** | `#FAF6F6` (`#F5ECEC` light) | Primary soft canvas background across all screens (eliminating stark cold whites). |

---

## 2. Full Sidebar Navigation Hierarchy

The sidebar is grouped into clear visual sections with subtle small-caps labels:

```
Shaddi Vivah Wordmark + Royal SV Monogram
└── Active Wedding Switcher (Dropdown with quick wedding search)

├── SECTION: WEDDING MODULES
│   ├── Overview (Dashboard summary)
│   ├── Event Details (Dates, venues, couples)
│   ├── Departments & Team [Badge: "6 Teams"] (Staff roster & assignments)
│   ├── Checklist [Badge: "4"] (Milestone tick-offs)
│   ├── Guest Master [Badge: "300"] (Photo-forward cards & Excel round-trip)
│   ├── Inbox & Broadcasts [Badge: "3"] (Sent ➔ Opened ➔ Responded funnels)
│   ├── Reports (Pre-built XLSX/PDF summaries)
│   ├── Report Builder [Badge: "Soon"] (Phase 2 candidate)
│   ├── Showflow Schedule (Minute-by-minute ceremony cues)
│   ├── Minutes & Decisions (Client sign-off log)
│   ├── Templates [Badge: "12"] (Standardized WhatsApp copy)
│   ├── Wedding Drive [Badge: "Soon"] (Phase 2 storage)
│   ├── Hospitality & Rooms (Palace suite assignments)
│   ├── Travel Desk [Badge: "50 Pickups"] (Arrival/Departure 7-step SOP)
│   └── Activity Log [Badge: "18"] (Real-time coordinator audit stream)
│
├── SECTION: QUICK LINKS
│   └── All Weddings Grid (Multi-wedding command center)
│
└── PINNED FOOTER (Never scrolls away)
    ├── Coordinator Profile Badge
    ├── Support & Settings
    └── Collapse Toggle (w-68 ↔ w-20 with badge dots in collapsed state)
```

---

## 3. Staff & Departments Avatar Color Discipline

Staff avatars and department tags use deterministic palette gradients to visually segment responsibilities:

- **Hospitality & Guest Care:** `#5E3D5C` (Velvet Mauve)
- **Logistics & Travel Desk:** `#D97387` (Cherry Blossom Rose)
- **Entertainment & Artists:** `#7D7992` (Slate Lavender Grey)
- **Production & Decor:** `#5E3D5C` (Deep Purple)
- **Food & Beverage Liaison:** `#D97387` (Rose Pink)
- **VIP & Host Family Concierge:** `#2E6F54` (Sage Green)

---

## 4. Broadcast Funnel Visualization Rules

Every communications broadcast displays a 3-step horizontal funnel:
1. **Sent:** `100%` Total targeted guests
2. **Opened / Delivered:** Delivery verification rate (e.g. `92%`)
3. **Responded:** Completed interaction rate (e.g. `72%`)

Clicking any broadcast unlocks the non-responders table with a 1-click **"Send WhatsApp Reminder"** dispatch button.
