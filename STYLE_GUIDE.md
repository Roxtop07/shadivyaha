# Shaddi Vivah — Design System & Style Guide
**Version:** 1.0.0 • **Audience:** Core Engineering & Product Design Teams • **Status:** Active Standard

---

## 1. Brand Philosophy & Design Feeling

Shaddi Vivah is built for high-stakes, luxury Indian destination weddings. The visual language must balance **warmth, ceremonial elegance, and high-velocity operational clarity**:

- **Feeling to Aim For:** Like a bespoke royal invitation delivered by a 5-star concierge, not a generic gray SaaS admin panel.
- **Audience 1 (Coordinators & Planners):** Working under live event pressure. Information must be scannable at a glance, with visual progress indicators replacing raw numbers.
- **Audience 2 (Couples & Guests):** Expecting a frictionless, celebratory experience with zero learning curve.

---

## 2. Color Palette & Semantic Tokens

We use a disciplined, warm wedding-adjacent palette. Never use stark white (`#FFFFFF`) as an unmitigated background or default browser status pastels.

| Token Name | Hex Code | Role & Usage |
|---|---|---|
| **Canvas Background** | `#FAF7F2` | Soft ivory canvas background for all main screens |
| **Surface Raised** | `#FFFFFF` | Frosted glass cards (`bg-white/95 backdrop-blur-xl`) |
| **Surface Inset** | `#F4EFE6` / `#EFE7D8` | Recessed containers, table tracks, and progress grooves |
| **Regal Burgundy (Primary)** | `#4E0E1B` / `#7F182C` | Editorial headers, primary action buttons, royal badges |
| **Antique Gold (Accent)** | `#CBA034` / `#DEB95D` | 24K gold foil borders, active indicators, spotlight glow |
| **Emerald Jewel (Success)** | `#165441` / `#0D3528` | Confirmed RSVP status, verified IDs, 100% SOP milestones |
| **Warm Amber (Warning/Pending)**| `#D97706` / `#FEF3C7` | Pending responder reminders, tentative attendees |
| **Deep Rose (Decline/Regret)** | `#9C243B` / `#FEE2E2` | Politely declined RSVPs, cancelled pickups |

---

## 3. Typography Hierarchy

We pair an editorial serif with ceremonial presence against an ultra-clean, legible modern sans-serif for numerical data.

```
Display / Headings: 'Cinzel', 'Playfair Display', serif (Letter-spacing: -0.01em)
Body & Operational Data: 'Plus Jakarta Sans', system-ui, sans-serif
Monospace Tracking: 'ui-monospace', 'SFMono-Regular', Menlo (Flight/Train codes, OTPs, Room numbers)
```

- **Rule 1:** Use serif fonts (`font-heading`) **only** for wedding titles, couple names, and section headers.
- **Rule 2:** **Never** use serif fonts for dense tabular numbers, timestamps, or phone inputs. Use bold `font-sans` or `font-mono`.

---

## 4. Visual Explanation vs. Raw Numbers (Core Paradigm)

Never display plain numbers in gray boxes (e.g. *"8 Confirmed / 3 Regret"* or *"1/75 Received"*). Every stat must provide visual context:

### 4.1 RSVP Status (`StackedBar` & `CircularProgress`)
- Display total headcount with a proportional 4-color horizontal stacked bar (`#165441` Confirmed, `#CBA034` Pending, `#D97706` Maybe, `#9C243B` Declined).
- Prominent percentage ring (`CircularProgress size="lg"`) with fast count-up animation (`< 300ms`).

### 4.2 Guest Communication Rings (`CircularProgress`)
- Display circular progress rings for countdown reminders, ceremony invitations, and RSVP confirmations instead of text fractions like `6/8`.

### 4.3 Travel Arrival Volume (`DayHeatStrip` & `DonutChart`)
- Day-by-day arrival heat strip showing daily distribution (Thu, Fri, Sat, Sun) so coordinators instantly identify peak arrival hours.
- Segmented SVG Donut chart displaying fleet mode share (Flights, Trains, Private Cars, Cabs).

### 4.4 Guest ID Verification (`StackedBar`)
- 3-segment progress indicator (Govt ID Uploaded / Partially Received / Missing).

---

## 5. Reusable Component Catalog

### 1. `SpotlightCard` (`components/ui/spotlight-card.tsx`)
Mouse-tracking radial golden spotlight illumination over frosted glass cards.
```tsx
<SpotlightCard className="p-6 rounded-3xl">
  {children}
</SpotlightCard>
```

### 2. `ShinyButton` (`components/ui/shiny-button.tsx`)
Framer-motion physics button with animated light sweep sheen.
```tsx
<ShinyButton variant="gold" size="md" rightIcon={<ArrowRight />}>
  Confirm RSVP
</ShinyButton>
```

### 3. `CircularProgress` (`components/ui/circular-progress.tsx`)
Animated SVG progress ring with count-up center values.
```tsx
<CircularProgress value={85} max={100} color="emerald" valueFormat="percent" />
```

### 4. `StackedBar` (`components/ui/stacked-bar.tsx`)
Proportional multi-segment horizontal progress bar.
```tsx
<StackedBar segments={rsvpSegments} total={400} height="lg" showLegend={true} />
```

### 5. `DayHeatStrip` (`components/ui/day-heat-strip.tsx`)
Daily timeline volume strip for travel and event logistics.
```tsx
<DayHeatStrip days={heatDays} selectedDate="2026-08-22" onSelectDate={handleSelect} />
```

### 6. `GuidedWalkthrough` (`components/ui/guided-walkthrough.tsx`)
Dismissible 4-step coordinator quick-start tour in plain language.
```tsx
<GuidedWalkthrough />
```

---

## 6. Motion & Micro-Interaction Standards

- **Snappy Durations:** All state-change transitions, check-offs, and count-up animations must complete in under **`300ms`**. Never slow down a live event coordinator.
- **Spring Physics:** Hover effects use `type: 'spring', stiffness: 400, damping: 17`.
- **Purposeful Feedback:** Ticking an SOP step produces an instantaneous green checkmark, optimistic timestamp badge, and a toast notification with the coordinator's name.

---

## 7. Phase 2 & 3 Extension Guidelines

When building future modules, preserve these exact tokens:
- **Phase 2 (Vendor Directory & Milestone Payments):** Use `EventCard` and `StackedBar` for budget utilization vs contract milestones.
- **Phase 3 (Media Gallery & Real-Time Photo Stream):** Use `SpotlightCard` with gold foil borders and circular progress upload indicators.
