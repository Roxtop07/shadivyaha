# Shaadi Vibha — Soft Tones (Cherry Blossom, Velvet Purple & Slate Grey) Design System
**Version:** 3.0.0 • **Design Direction:** Soft Tones (Cherry Blossom & Velvet Purple) • **Status:** Active Standard

---

## 1. The 5-Color Soft Tones Palette (From Reference Swatch)

The visual system is derived from the user's uploaded **"Soft Tones"** color swatch:

| Swatch | Name | Hex Code | Purpose & Semantic Role |
|---|---|---|---|
| **Swatch 1** | **Velvet Mauve / Royal Purple** | `#5E3D5C` (`#391F38` dark) | Dominant structure: Headings, active sidebar states, regal card backgrounds |
| **Swatch 2** | **Slate Lavender Grey** | `#7D7992` (`#534F64` dark) | Secondary structures, subheadings, subtle borders, inactive nav icons |
| **Swatch 3** | **Vibrant Cherry Blossom Rose** | `#D97387` (`#C45A6F` dark) | Primary action CTAs, highlight badges, live tickers, active step rings |
| **Swatch 4** | **Cherry Blossom Petal Blush** | `#FAD3CE` (`#FFF2F0` light) | Soft glowing containers, hover states, stat badges, card accents |
| **Swatch 5** | **Cashmere Taupe Canvas** | `#FAF6F6` (`#F5ECEC` light) | Primary soft canvas background across all screens (never harsh stark white) |

---

## 2. Typography Hierarchy

- **Editorial Headings:** `Playfair Display`, `Cinzel`, serif (Letter-spacing: `-0.01em`)
- **Body & Numerical Ops:** `Outfit`, `Plus Jakarta Sans`, system-ui, sans-serif
- **Data & OTPs:** Monospace font for flight numbers, train codes, room keys

---

## 3. Persistent Left-Hand Navigation

Navigation is anchored to a persistent left-hand sidebar once logged in:
- **Admin Command (`/admin/*`):** `Overview`, `Guest Master`, `Travel & Arrivals`, `Room Allocations`, `WhatsApp Bot`, plus grayed Phase 2/3 items (`Vendors`, `Payments`, `Media Gallery`).
- **Guest Pass (`/portal/*`):** Minimal 5-item shell (`Home & Schedule`, `My Travel & Pickup`, `RSVP Attendance`, `My Room & Keys`, `Govt ID Upload`).

---

## 4. AI-Generated Imagery Guidelines

High-resolution cinematic artwork (`/images/cherry_hero.jpg`) depicting a luxury Indian palace with blooming cherry blossom trees under a twilight purple sky is layered behind headers and cards at 20-30% opacity to evoke a romantic wedding atmosphere while maintaining high operational data contrast.
