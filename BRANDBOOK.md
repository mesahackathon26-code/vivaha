# Vivaha Wedding OS — Brand Book

> Inspired by [Sarvam AI's brand system](https://www.sarvam.ai/brand/) — rooted in Indian design philosophy, built for digital-first experiences.

---

## 1. Brand Philosophy

**"Orchestration for all, from India."**

Vivaha means "wedding" in Sanskrit. Like Sarvam (meaning "all"), we build from Indian roots with global design sensibility. Our brand represents the **gateway** between tradition and technology — where ancient celebration meets modern orchestration.

### Design Principles (Sarvam-Inspired)

| Principle | Meaning | In Practice |
|-----------|---------|-------------|
| **Gateway** | A moment of transition between two worlds | Login is the threshold — human warmth meets AI precision |
| **Mandala Structure** | Layered, intentional, interlocking patterns | Dashboard information radiates from center (health score) outward |
| **Continuous Transitions** | Motion as signal, not decoration | Color gradients express state changes (risk, status, time) |
| **Rootedness** | Indian context without regional specificity | Multi-script support, cultural motifs, universal symbolism |

---

## 2. Color System

### Primary Palette — "Royal Maroon Spectrum"

Like Sarvam's blue-to-orange gradient, Vivaha uses a **maroon-to-rose gradient** as its primary signal system. Colors transition continuously to express motion, urgency, and state.

| Token | Hex | Usage |
|-------|-----|-------|
| `accent-main` | `#7A1E2C` | Primary CTAs, active states, brand identity |
| `accent-glow` | `#B03A48` | Hover states, medium emphasis |
| `accent-light` | `#D77A86` | Highlights, gradients, soft accents |

### Surface Palette — "Deep Night"

| Token | Hex | Usage |
|-------|-----|-------|
| `bg-primary` | `#0F0F14` | Page background |
| `bg-surface` | `#171720` | Cards, panels, elevated surfaces |
| `border-soft` | `#242430` | Subtle dividers, card borders |

### Text Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `text-main` | `#F5F5F7` | Primary content, headings |
| `text-muted` | `#9CA3AF` | Secondary content, labels, captions |

### Semantic Colors — Status Signal System

| Status | Color | Hex | Context |
|--------|-------|-----|---------|
| Success / On Time | Green | `#10B981` / `#34D399` | Vendor on-time, pickup arranged, completed |
| Warning / Delayed | Amber | `#F59E0B` / `#FBBF24` | Medium risk events, approaching deadlines |
| Danger / Crisis | Red | `#EF4444` / `#F87171` | High risk, vendor delay, crisis alerts |
| Info / Neutral | Blue | `#3B82F6` / `#60A5FA` | Hotel info, transport, informational |
| Special / VIP | Purple | `#8B5CF6` / `#A78BFA` | VIP guests, premium features |

### Gradients — "Flowing Light"

Inspired by Sarvam's principle that *"transitions in light and color express motion, change, and shifting states"*:

```css
/* Hero gradient — subtle ambient warmth */
hero: radial-gradient(circle at top left, rgba(122, 30, 44, 0.15), transparent 40%)

/* Accent gradient — brand identity in motion */
accent: linear-gradient(135deg, #D77A86 0%, #B03A48 50%, #7A1E2C 100%)

/* Login warmth — beige-to-rose transition */
login: linear-gradient(170deg, #FFF7F2 0%, #FCEEE5 25%, #F2D4C6 55%, #E4B5A4 80%, #D9A090 100%)

/* Risk gradient — green to red progression */
risk: linear-gradient(90deg, #10B981 0%, #F59E0B 50%, #EF4444 100%)
```

### Role Colors

| Role | Primary | Light | Context |
|------|---------|-------|---------|
| Admin | `#7A1E2C` | `#D77A86` | Full control, brand maroon |
| Vendor | `#3B82F6` | `#60A5FA` | Service providers, professional blue |
| Guest | `#10B981` | `#34D399` | Celebrants, welcoming green |

---

## 3. Typography

### Font Stack

| Context | Font | Weights | Usage |
|---------|------|---------|-------|
| **Primary** | `Inter` | 300, 400, 500, 600, 700 | All UI text, dashboards |
| **Login / Brand** | `DM Sans` | 300, 400, 500, 600, 700 | Login page, marketing |
| **Multi-Script** | `Noto Sans` family | 300, 400, 500 | Indian language welcomes |

### Type Scale

| Element | Size | Weight | Tracking |
|---------|------|--------|----------|
| Page Title | `2rem` (32px) | 700 (Bold) | `-0.03em` |
| Section Heading | `1.25rem` (20px) | 600 (Semibold) | Default |
| Card Title | `1.125rem` (18px) | 600 (Semibold) | Default |
| Body | `0.875rem` (14px) | 400 (Regular) | Default |
| Caption / Label | `0.75rem` (12px) | 500 (Medium) | `0.05em` uppercase |
| Stat Number | `1.875rem` (30px) | 700 (Bold) | `-0.02em` |

### Multi-Script Support

Vivaha supports all 22 official Indian scripts via Noto Sans families:
Devanagari, Bengali, Telugu, Tamil, Kannada, Malayalam, Gujarati, Oriya, Gurmukhi, and more.

---

## 4. Component System

### Glass Card — Primary Container

The signature component. Inspired by mandala's layered transparency:

```css
.glass-card {
  background: rgba(23, 23, 32, 0.5);   /* bg-surface at 50% */
  backdrop-filter: blur(24px);
  border: 1px solid #242430;
  border-radius: 16px;                  /* rounded-2xl */
}
```

### Buttons

| Variant | Background | Border | Hover Effect |
|---------|-----------|--------|--------------|
| Primary | `#7A1E2C` | None | Scale 1.05, glow shadow, bg → `#B03A48` |
| Secondary | `#171720` | `#242430` | bg → 80% opacity |
| Danger | `#EF4444/20` | `#EF4444/30` | Glow red shadow |

### Status Badges

Pill-shaped indicators with translucent backgrounds:
```
[bg-{color}/20] [text-{color}] [border-{color}/30] [rounded-full] [px-3 py-1]
```

### Stat Cards

Icon (in colored circle) + Large number + Label, inside glass-card:
```
┌─────────────────────┐
│  [icon]  42          │
│          Events      │
└─────────────────────┘
```

---

## 5. Layout System

### Dashboard Structure

```
┌──────────────────────────────────────────┐
│  Nav: Logo  |  Title  |  Role  |  User   │  ← Sticky, glass blur
├──────────────────────────────────────────┤
│  Tabs: Overview | Events | Guests | ...  │  ← Scrollable on mobile
├──────────────────────────────────────────┤
│                                          │
│  Content Area (max-w-7xl, px-4→8, py-8)  │  ← gradient-bg ambient
│                                          │
│  ┌────────┐  ┌────────┐  ┌────────┐     │
│  │ Card 1 │  │ Card 2 │  │ Card 3 │     │  ← glass-card grid
│  └────────┘  └────────┘  └────────┘     │
│                                          │
├──────────────────────────────────────────┤
│  Footer: Vivaha Wedding OS • Tagline     │
└──────────────────────────────────────────┘
```

### Grid System

| Breakpoint | Columns | Gap |
|-----------|---------|-----|
| Mobile (`<768px`) | 1 | `1rem` |
| Tablet (`md`) | 2 | `1rem` |
| Desktop (`lg`) | 3 | `1.5rem` |

### Spacing Scale

Base unit: `4px`. Use Tailwind's spacing scale:
- Tight: `gap-2` (8px) — inline elements
- Default: `gap-4` (16px) — card grids
- Relaxed: `gap-6` (24px) — section spacing
- Spacious: `space-y-6` (24px) — vertical rhythm

---

## 6. Iconography

- **Style**: Outline (strokeWidth 2), from Heroicons
- **Sizes**: `w-4 h-4` (inline), `w-5 h-5` (buttons), `w-6 h-6` (cards), `w-8 h-8` (features)
- **Color**: Inherit from parent text color or semantic color

---

## 7. Motion & Animation

Inspired by Sarvam's *"transitions that feel responsive and alive"*:

| Effect | Duration | Easing | Usage |
|--------|----------|--------|-------|
| Hover scale | `200ms` | `ease` | Buttons: `scale(1.05)` |
| Fade in | `250ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Welcome text cycling |
| Spin | `700ms` | `linear` | Loading spinners |
| Pulse | Continuous | `ease-in-out` | Status indicators |
| Mandala rotation | `180s` | `linear` | Login background |
| Petal drift | `15–28s` | `linear` | Login ambient particles |

---

## 8. Login Page — "The Gateway"

The login is the **threshold moment** (Sarvam's "gateway" concept). Two worlds meeting:

| Left Panel (Tradition) | Right Panel (Technology) |
|------------------------|------------------------|
| Warm beige-to-rose gradient | Clean white `#FAFAF8` |
| Mandala geometry (0.07 opacity) | Logo + Google Auth |
| Floating petals (ambient life) | Sharp typography |
| Cycling multilingual welcomes | Minimal, focused UI |
| Hidden on mobile | Always visible |

### Mobile Adaptation
On mobile, the gateway collapses — the multilingual greeting appears as a compact card above the login form, preserving cultural warmth in minimal space.

---

## 9. Design Ideas — Sarvam-Inspired Enhancements

### A. Gateway Transitions Between Pages
Add smooth page transitions (fade + subtle slide) when navigating between dashboard tabs, inspired by Sarvam's emphasis on "continuous transitions."

### B. Mandala Loading States
Replace the simple spinner with a minimal mandala-inspired loading animation — concentric circles that pulse outward.

### C. Gradient Risk Visualization
Use Sarvam's gradient-as-signal approach for risk meters: a continuous blue→orange→red gradient bar instead of discrete color blocks.

### D. Layered Information Hierarchy
Admin dashboard should follow mandala structure: most critical info (health score) at center, details radiating outward in concentric layers.

### E. Ambient Grain Texture
Apply the subtle noise/grain overlay (already on login) across all pages for a tactile, premium feel.

### F. Typography Enhancement
Use wider letterforms (DM Sans or similar) for headings across dashboards, matching Sarvam's wordmark philosophy of "wider letterforms for clarity and presence."

### G. Cultural Micro-Interactions
Subtle kolam/rangoli patterns in empty states, connecting loading moments to cultural touchpoints.

---

## 10. Do's and Don'ts

### Do
- Use gradients as **functional signals**, not decoration
- Maintain **glass morphism** for all elevated surfaces
- Support **multi-script** text wherever user-facing
- Let **motion communicate state** (loading, transitions, pulses)
- Keep the **maroon spectrum** as the dominant accent

### Don't
- Use flat, solid-color backgrounds for cards (always glass)
- Mix the login warm palette with dashboard dark palette
- Use more than 2 accent colors in a single view
- Add motion without purpose (every animation should signal something)
- Use region-specific cultural motifs (keep universal: mandala, lotus, geometric)

---

*Last updated: February 2026*
*Inspired by Sarvam AI Brand System (sarvam.ai/brand)*
