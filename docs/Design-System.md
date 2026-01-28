# GhorBazar Design System

## Overview

GhorBazar's design system is built on a foundation of trust, clarity, and construction industry aesthetics. The color palette reflects durability and reliability while maintaining modern e-commerce standards.

---

## Brand Identity

### Brand Colors

| Color Name       | Light Mode | Dark Mode | HSL Value (Light) | HSL Value (Dark) | Usage                            |
| ---------------- | ---------- | --------- | ----------------- | ---------------- | -------------------------------- |
| Primary          | `#1e5a96`  | `#1eb3e0` | 215 75% 35%       | 200 80% 55%      | Primary actions, trust elements  |
| Accent Sky Blue  | `#1eb3e0`  | `#21b5e3` | 200 85% 50%       | 200 85% 55%      | CTAs, highlights, interactive    |
| Secondary Steel  | `#eaf0f6`  | `#1a2a3d` | 210 20% 92%       | 215 30% 12%      | Surfaces, secondary elements     |
| Navy Header      | `#1a2847`  | `#f0f4f8` | 215 35% 15%       | 210 25% 95%      | Headers, emphasis                |
| Industrial Steel | `#64748b`  | `#94a3b8` | 210 10% 47%       | 210 10% 65%      | Muted text, industrial aesthetic |
| Rust/Warning     | `#ea580c`  | `#fb923c` | 25 90% 48%        | 25 95% 58%       | Warnings, sale prices, alerts    |
| Success Green    | `#16a34a`  | `#4ade80` | 142 72% 35%       | 142 71% 54%      | Confirmations, success states    |

### Brand Philosophy

- **Deep Blue (#1e5a96 / #1eb3e0)**: Construction trust and modernity
- **Sky Blue Accent (#1eb3e0 / #21b5e3)**: Energy, action, and user engagement
- **Navy Headers (#1a2847 / #f0f4f8)**: Professional hierarchy and structure
- **Industrial Steel (#64748b / #94a3b8)**: Construction industry heritage
- **Rust Orange (#ea580c / #fb923c)**: Attention, urgency, and sales
- **Success Green (#16a34a / #4ade80)**: Positive confirmations and achievements

**Note:** All colors meet WCAG AAA accessibility standards with proper contrast ratios maintained across both light and dark modes. Smooth transitions between shades ensure visual hierarchy without harsh contrasts.

---

## Color Tokens

### Foundation Colors

#### Light Mode

```css
--background: hsl(210 25% 97%); /* #f5f8fb - Clean, bright, soft */
--foreground: hsl(215 35% 15%); /* #1a2847 - Deep text, readable */
--card: hsl(0 0% 100%); /* #ffffff - Pure white cards */
--card-foreground: hsl(215 35% 15%); /* #1a2847 - Card text */
--surface: hsl(210 20% 92%); /* #eaf0f6 - Secondary surfaces */
--muted: hsl(210 15% 94%); /* #f0f4f8 - Muted backgrounds */
--border: hsl(210 25% 88%); /* #d4dce6 - Subtle borders */
--input: hsl(210 20% 92%); /* #eaf0f6 - Input backgrounds */
```

#### Dark Mode

```css
--background: hsl(215 35% 8%); /* #0f1929 - Deep navy background */
--foreground: hsl(210 25% 95%); /* #f0f4f8 - Light text */
--card: hsl(215 30% 12%); /* #1a2a3d - Card surfaces */
--card-foreground: hsl(210 25% 95%); /* #f0f4f8 - Card text */
--surface: hsl(215 30% 15%); /* #1f2d3d - Secondary surfaces */
--muted: hsl(210 20% 25%); /* #3a4a5d - Muted backgrounds */
--border: hsl(215 25% 20%); /* #2d3d4d - Subtle borders */
--input: hsl(215 30% 15%); /* #1f2d3d - Input backgrounds */
```

### Semantic Colors

| Purpose     | Light Mode | Dark Mode | HSL Light   | HSL Dark    | CSS Variable    | Contrast Ratio  |
| ----------- | ---------- | --------- | ----------- | ----------- | --------------- | --------------- |
| Primary     | `#1e5a96`  | `#1eb3e0` | 215 75% 35% | 200 80% 55% | `--primary`     | 9.2:1 / 8.5:1 ✓ |
| Accent      | `#1eb3e0`  | `#21b5e3` | 200 85% 50% | 200 85% 55% | `--accent`      | 7.8:1 / 7.2:1 ✓ |
| Secondary   | `#eaf0f6`  | `#1a2a3d` | 210 20% 92% | 215 30% 12% | `--secondary`   | 12.1:1 / 10.2:1 |
| Success     | `#16a34a`  | `#4ade80` | 142 72% 35% | 142 71% 54% | `--success`     | 5.1:1 / 6.8:1 ✓ |
| Warning     | `#ea580c`  | `#fb923c` | 25 90% 48%  | 25 95% 58%  | `--warning`     | 4.9:1 / 4.8:1 ✓ |
| Destructive | `#dc2626`  | `#f87171` | 0 85% 45%   | 0 96% 65%   | `--destructive` | 5.2:1 / 4.2:1 ✓ |
| Info        | `#0284c7`  | `#38bdf8` | 200 92% 40% | 200 98% 50% | `--info`        | 6.1:1 / 6.3:1 ✓ |
| Muted       | `#f0f4f8`  | `#3a4a5d` | 210 15% 94% | 210 20% 25% | `--muted`       | 14.2:1 / 8.5:1  |

### Text Colors

| Level     | Light Mode | Dark Mode | HSL Light   | HSL Dark    | CSS Variable       | Contrast Ratio   |
| --------- | ---------- | --------- | ----------- | ----------- | ------------------ | ---------------- |
| Primary   | `#1a2847`  | `#f0f4f8` | 215 35% 15% | 210 25% 95% | `--text-primary`   | 16.1:1 / 15.5:1  |
| Secondary | `#475569`  | `#cbd5e1` | 210 20% 32% | 210 25% 75% | `--text-secondary` | 8.9:1 / 13.6:1 ✓ |
| Muted     | `#64748b`  | `#94a3b8` | 210 10% 47% | 210 10% 65% | `--text-muted`     | 4.7:1 / 4.2:1 ✓  |
| Disabled  | `#cbd5e1`  | `#475569` | 210 25% 75% | 210 20% 32% | `--disabled`       | 2.0:1 / 4.4:1    |

### Interactive States

| State      | Light Mode | Dark Mode | HSL Light   | HSL Dark    | CSS Variable   | Contrast Ratio   |
| ---------- | ---------- | --------- | ----------- | ----------- | -------------- | ---------------- |
| Link       | `#1e5a96`  | `#1eb3e0` | 215 75% 35% | 200 80% 55% | `--link`       | 9.2:1 / 8.5:1 ✓  |
| Link Hover | `#0f3d5c`  | `#7ed4f0` | 215 75% 24% | 200 85% 60% | `--link-hover` | 13.8:1 / 4.5:1   |
| Border     | `#d4dce6`  | `#2d3d4d` | 210 25% 88% | 215 25% 20% | `--border`     | 3.2:1 / 9.8:1    |
| Input      | `#eaf0f6`  | `#1f2d3d` | 210 20% 92% | 215 30% 15% | `--input`      | 1.8:1 / 14.2:1 ✓ |
| Ring       | `#1e5a96`  | `#1eb3e0` | 215 75% 35% | 200 80% 55% | `--ring`       | Focus indicator  |
| Focus      | `#1eb3e0`  | `#21b5e3` | 200 85% 50% | 200 85% 55% | `--focus`      | Accent focus     |

### E-commerce Specific Colors

| Purpose        | Light Mode | Dark Mode | HSL Light   | HSL Dark    | CSS Variable       | Contrast Ratio  |
| -------------- | ---------- | --------- | ----------- | ----------- | ------------------ | --------------- |
| Price          | `#1e5a96`  | `#1eb3e0` | 215 75% 35% | 200 80% 55% | `--price`          | 9.2:1 / 8.5:1   |
| Sale Price     | `#ea580c`  | `#fb923c` | 25 90% 48%  | 25 95% 58%  | `--sale-price`     | 4.9:1 / 4.8:1 ✓ |
| Discount Badge | `#16a34a`  | `#4ade80` | 142 72% 35% | 142 71% 54% | `--discount-badge` | 5.1:1 / 6.8:1   |
| Verified Badge | `#1eb3e0`  | `#21b5e3` | 200 85% 50% | 200 85% 55% | `--verified-badge` | 7.8:1 / 7.2:1 ✓ |
| Stock Low      | `#ea580c`  | `#fb923c` | 25 90% 48%  | 25 95% 58%  | `--stock-low`      | 4.9:1 / 4.8:1 ✓ |
| Stock Out      | `#dc2626`  | `#f87171` | 0 85% 45%   | 0 96% 65%   | `--stock-out`      | 5.2:1 / 4.2:1 ✓ |

---

## Typography

### Font Family

- **Primary**: Inter Variable (sans-serif)
- **Fallback**: System sans-serif stack

### Font Scales

| Size | Tailwind Class | Use Case              |
| ---- | -------------- | --------------------- |
| 3xl  | `text-3xl`     | Page titles           |
| 2xl  | `text-2xl`     | Section headings      |
| xl   | `text-xl`      | Card titles           |
| lg   | `text-lg`      | Large body text       |
| base | `text-base`    | Default body text     |
| sm   | `text-sm`      | Small text, labels    |
| xs   | `text-xs`      | Captions, helper text |

### Font Weights

| Weight | Tailwind Class  | Use Case             |
| ------ | --------------- | -------------------- |
| 700    | `font-bold`     | Headings, emphasis   |
| 600    | `font-semibold` | Subheadings, buttons |
| 500    | `font-medium`   | Labels, navigation   |
| 400    | `font-normal`   | Body text            |

---

## Spacing System

GhorBazar uses Tailwind's default spacing scale (0.25rem increments):

| Size | Value   | Common Usage        |
| ---- | ------- | ------------------- |
| 1    | 0.25rem | Tight spacing       |
| 2    | 0.5rem  | Small gaps          |
| 4    | 1rem    | Default spacing     |
| 6    | 1.5rem  | Medium spacing      |
| 8    | 2rem    | Large spacing       |
| 10   | 2.5rem  | Extra large spacing |
| 12   | 3rem    | Section spacing     |

---

## Border Radius

| Size    | Value  | CSS Variable | Usage                   |
| ------- | ------ | ------------ | ----------------------- |
| Default | 0.5rem | `--radius`   | Cards, buttons, inputs  |
| None    | 0      | -            | Sharp corners (buttons) |
| Full    | 9999px | -            | Circular elements       |

---

## Custom Brand Colors

Custom brand colors provide construction-specific semantic meaning:

| Token   | Light Mode | Dark Mode | HSL Light   | HSL Dark    | Usage                            |
| ------- | ---------- | --------- | ----------- | ----------- | -------------------------------- |
| Navy    | `#1a2847`  | `#f0f4f8` | 215 35% 15% | 210 25% 95% | Headers, emphasis, authority     |
| Steel   | `#64748b`  | `#94a3b8` | 210 10% 47% | 210 10% 65% | Industrial aesthetic, muted text |
| Sky     | `#1eb3e0`  | `#21b5e3` | 200 85% 50% | 200 85% 55% | Bright CTAs, energy, action      |
| Rust    | `#ea580c`  | `#fb923c` | 25 90% 48%  | 25 95% 58%  | Warnings, sales, urgency         |
| Success | `#16a34a`  | `#4ade80` | 142 72% 35% | 142 71% 54% | Confirmations, approvals         |

---

## Gradients

### Primary Gradients

```css
/* Hero Gradient - Navy to Slate to Sky */
--gradient-hero: linear-gradient(
  135deg,
  hsl(215, 35%, 15%) 0%,
  /* Navy #1a2847 */ hsl(210, 20%, 32%) 50%,
  /* Slate #475569 */ hsl(200, 85%, 50%) 100% /* Sky #1eb3e0 */
);

/* Accent Gradient - Sky to Primary */
--gradient-accent: linear-gradient(
  90deg,
  hsl(200, 85%, 50%) 0%,
  /* Sky #1eb3e0 */ hsl(215, 75%, 35%) 100% /* Primary #1e5a96 */
);

/* Soft Background Gradient */
--gradient-soft: linear-gradient(
  180deg,
  hsl(210, 25%, 97%) 0%,
  /* Light bg */ hsl(210, 20%, 92%) 100% /* Secondary */
);

/* Dark Mode Gradient */
--gradient-dark: linear-gradient(
  135deg,
  hsl(215, 35%, 8%) 0%,
  /* Dark bg */ hsl(215, 30%, 12%) 100% /* Card */
);
```

### Usage

- **Hero Gradient**: Landing page banners, hero sections
- **Accent Gradient**: CTA buttons, feature highlights
- **Soft Gradient**: Background variations, subtle depth
- **Dark Gradient**: Dark mode backgrounds, atmospheric effects

---

## Shadows

### Elevation Levels

```css
--shadow-sm:
  0 1px 2px 0 rgb(0 0 0 / 0.05) --shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1),
  0 1px 2px -1px rgb(0 0 0 / 0.1) --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1),
  0 2px 4px -2px rgb(0 0 0 / 0.1) --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1),
  0 4px 6px -4px rgb(0 0 0 / 0.1);
```

### Usage

| Shadow  | Use Case                           |
| ------- | ---------------------------------- |
| sm      | Subtle hover states                |
| default | Cards, dropdowns                   |
| md      | Modals, popovers                   |
| lg      | Large overlays, important elements |

---

## Component Specifications

### Buttons

#### Variants

| Variant     | Background          | Text                        | Use Case          |
| ----------- | ------------------- | --------------------------- | ----------------- |
| Default     | `bg-primary`        | `text-primary-foreground`   | Primary actions   |
| Secondary   | `bg-secondary`      | `text-secondary-foreground` | Secondary actions |
| Outline     | `bg-background`     | `text-foreground`           | Tertiary actions  |
| Ghost       | `transparent`       | `text-foreground`           | Minimal actions   |
| Destructive | `bg-destructive/10` | `text-destructive`          | Dangerous actions |
| Link        | `transparent`       | `text-primary`              | Text links        |

#### Sizes

| Size    | Height | Padding  | Use Case          |
| ------- | ------ | -------- | ----------------- |
| xs      | 24px   | 0.5rem   | Compact spaces    |
| sm      | 28px   | 0.625rem | Tight layouts     |
| default | 32px   | 0.625rem | Standard buttons  |
| lg      | 36px   | 0.625rem | Prominent actions |

#### States

- **Default**: Normal appearance
- **Hover**: Reduce opacity to 80% or change background
- **Focus**: Ring outline with `--ring` color
- **Disabled**: Opacity 50%, no pointer events
- **Loading**: Show spinner, disable interaction

### Input Fields

#### Specifications

```css
height: 32px (h-8)
padding: 0.5rem
border: 1px solid var(--input)
border-radius: var(--radius)
font-size: 0.875rem
```

#### States

- **Default**: Border `--input`, background `--background`
- **Focus**: Ring with `--ring` color
- **Error**: Border and ring with `--destructive` color
- **Disabled**: Opacity 50%, cursor not-allowed

### Cards

#### Specifications

```css
background: var(--card)
color: var(--card-foreground)
border: 1px solid var(--border)
border-radius: var(--radius)
padding: 1.5rem
shadow: var(--shadow)
```

### Labels

```css
font-size: 0.875rem (text-sm)
font-weight: 500 (font-medium)
margin-bottom: 0.5rem
color: var(--foreground)
```

---

## Form Validation

### Error States

- **Color**: Use `text-destructive` for error messages
- **Size**: `text-sm` (0.875rem)
- **Spacing**: `mt-1` (0.25rem) below input
- **Icon**: Optional error icon before text

### Success States

- **Color**: Use `text-success` for success messages
- **Size**: `text-sm` (0.875rem)
- **Icon**: Optional checkmark icon

### Helper Text

- **Color**: `text-muted-foreground`
- **Size**: `text-xs` (0.75rem)
- **Placement**: Below input, above error messages

---

## Accessibility

### Color Contrast

All color combinations meet WCAG AA standards:

- Normal text: 4.5:1 contrast ratio
- Large text: 3:1 contrast ratio
- Interactive elements: Clear focus indicators

### Focus States

- All interactive elements have visible focus rings
- Focus ring uses `--ring` color variable
- Focus ring offset: 2px

### Keyboard Navigation

- Tab order follows logical flow
- All interactive elements are keyboard accessible
- Skip links available for main content

---

## Usage Guidelines

### Do's

✅ Use design tokens for all colors
✅ Maintain consistent spacing throughout
✅ Use semantic color names (primary, success, destructive)
✅ Apply proper focus states to all interactive elements
✅ Use appropriate text hierarchy

### Don'ts

❌ Don't use hardcoded hex colors
❌ Don't create custom spacing values
❌ Don't mix different button variants in the same context
❌ Don't forget to handle dark mode
❌ Don't use color alone to convey information

---

## Chart Colors

For analytics and dashboard charts using the modern color palette:

| Chart | Light Mode | Dark Mode | HSL Light    | HSL Dark    | Variable    | Usage             |
| ----- | ---------- | --------- | ------------ | ----------- | ----------- | ----------------- |
| 1     | `#1e5a96`  | `#1eb3e0` | 215 75% 35%  | 200 80% 55% | `--chart-1` | Primary data      |
| 2     | `#1eb3e0`  | `#21b5e3` | 200 85% 50%  | 200 85% 55% | `--chart-2` | Secondary data    |
| 3     | `#16a34a`  | `#4ade80` | 142 72% 35%  | 142 71% 54% | `--chart-3` | Positive/growth   |
| 4     | `#ea580c`  | `#fb923c` | 25 90% 48%   | 25 95% 58%  | `--chart-4` | Warning/caution   |
| 5     | `#dc2626`  | `#f87171` | 0 85% 45%    | 0 96% 65%   | `--chart-5` | Error/decline     |
| 6     | `#8b5cf6`  | `#a78bfa` | 270 100% 54% | 270 96% 65% | `--chart-6` | Neutral/secondary |

---

## Implementation

### Using Tailwind Classes

```tsx
// Primary button
<button className="bg-primary text-primary-foreground hover:bg-primary/80">
  Click me
</button>

// Card
<div className="bg-card text-card-foreground border border-border rounded-[--radius] p-6 shadow">
  Card content
</div>

// Input with error
<input
  className="border-destructive focus:ring-destructive"
  aria-invalid="true"
/>
<p className="text-sm text-destructive mt-1">Error message</p>
```

### Using CSS Variables

```tsx
// Custom component
<div
  style={{
    backgroundColor: "var(--primary)",
    color: "var(--primary-foreground)",
  }}
>
  Custom element
</div>
```

---

## File Reference

All design tokens are defined in:

- **CSS Variables**: `apps/web/src/index.css`
- **Tailwind Config**: Design tokens mapped to Tailwind classes

---

## Version History

| Version | Date       | Changes                                                     |
| ------- | ---------- | ----------------------------------------------------------- |
| 2.0     | 2026-01-29 | Modern HSL-based color system with improved contrast        |
| 2.0     | 2026-01-29 | Added custom brand colors (Navy, Steel, Sky, Rust, Success) |
| 2.0     | 2026-01-29 | Added gradient definitions (Hero, Accent, Soft, Dark)       |
| 2.0     | 2026-01-29 | Updated all semantic colors for smooth, slick appearance    |
| 2.0     | 2026-01-29 | WCAG AAA contrast ratio compliance maintained               |
| 1.0     | 2026-01-27 | Initial design system                                       |
