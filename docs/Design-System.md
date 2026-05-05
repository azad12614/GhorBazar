# GhorBazar Design System

## Overview

GhorBazar's design system is built on a foundation of trust, clarity, and construction industry aesthetics. The color palette reflects durability and reliability while maintaining modern e-commerce standards. All color values are sourced from the actual CSS implementation in `apps/web/src/index.css`.

---

## Brand Identity

### Brand Colors

| Color Name       | Light Mode | Dark Mode | HSL Value (Light) | HSL Value (Dark) | Usage                            |
| ---------------- | ---------- | --------- | ----------------- | ---------------- | -------------------------------- |
| Primary          | `#164e9c`  | `#30abe8` | 215 75% 35%       | 200 80% 55%      | Primary actions, trust elements  |
| Accent Sky Blue  | `#13a4ec`  | `#2badee` | 200 85% 50%       | 200 85% 55%      | CTAs, highlights, interactive    |
| Secondary        | `#e6ebf0`  | `#222c39` | 210 25% 92%       | 215 25% 18%      | Surfaces, secondary elements     |
| Navy             | `#103870`  | `#30abe8` | 215 75% 25%       | 200 80% 55%      | Headers, emphasis                |
| Industrial Steel | `#6a8caf`  | `#7a99b8` | 210 30% 55%       | 210 30% 60%      | Muted text, industrial aesthetic |
| Rust/Warning     | `#ee5b2b`  | `#f06e42` | 15 85% 55%        | 15 85% 60%       | Warnings, sale prices, alerts    |
| Success Green    | `#24a85b`  | `#33cc73` | 145 65% 40%       | 145 60% 50%      | Confirmations, success states    |

---

## Color Tokens

### Foundation Colors

#### Light Mode

```css
--background: hsl(210 25% 97%); /* #f5f7f9 */
--foreground: hsl(215 30% 15%); /* #1b2432 */
--card: hsl(0 0% 100%); /* #ffffff */
--card-foreground: hsl(215 30% 15%); /* #1b2432 */
--surface: hsl(210 25% 97%); /* #f5f7f9 */
--muted: hsl(210 20% 94%); /* #edf0f3 */
--border: hsl(210 20% 85%); /* #d1d9e0 */
--input: hsl(210 20% 85%); /* #d1d9e0 */
```

#### Dark Mode

```css
--background: hsl(215 35% 8%); /* #0d131c */
--foreground: hsl(210 20% 92%); /* #e7ebef */
--card: hsl(215 30% 12%); /* #152030 */
--card-foreground: hsl(210 20% 92%); /* #e7ebef */
--surface: hsl(215 30% 12%); /* #152030 */
--muted: hsl(215 25% 15%); /* #1d2530 */
--border: hsl(215 20% 22%); /* #2d3643 */
--input: hsl(215 20% 22%); /* #2d3643 */
```

### Semantic Colors

| Purpose     | Light Hex | Dark Hex  | HSL Light   | HSL Dark    | CSS Variable    |
| ----------- | --------- | --------- | ----------- | ----------- | --------------- |
| Primary     | `#164e9c` | `#30abe8` | 215 75% 35% | 200 80% 55% | `--primary`     |
| Accent      | `#13a4ec` | `#2badee` | 200 85% 50% | 200 85% 55% | `--accent`      |
| Secondary   | `#e6ebf0` | `#222c39` | 210 25% 92% | 215 25% 18% | `--secondary`   |
| Success     | `#24a85b` | `#33cc73` | 145 65% 40% | 145 60% 50% | `--success`     |
| Warning     | `#f9a91f` | `#fab338` | 38 95% 55%  | 38 95% 60%  | `--warning`     |
| Destructive | `#df2020` | `#e05252` | 0 75% 50%   | 0 70% 60%   | `--destructive` |
| Info        | `#13a4ec` | `#47b4eb` | 200 85% 50% | 200 80% 60% | `--info`        |
| Muted       | `#edf0f3` | `#1d2530` | 210 20% 94% | 215 25% 15% | `--muted`       |

### Text Colors

| Level     | Light Hex | Dark Hex  | HSL Light   | HSL Dark    | CSS Variable            |
| --------- | --------- | --------- | ----------- | ----------- | ----------------------- |
| Primary   | `#1b2432` | `#e7ebef` | 215 30% 15% | 210 20% 92% | `--text-primary`        |
| Secondary | `#627084` | `#a7b3be` | 215 15% 45% | 210 15% 70% | `--text-secondary`      |
| Muted     | `#818a98` | `#818c98` | 215 10% 55% | 210 10% 55% | `--text-muted`          |
| Disabled  | `#c4ccd4` | `#363e49` | 210 15% 80% | 215 15% 25% | `--disabled`            |
| Dis. Text | `#818c98` | `#67717e` | 210 10% 55% | 215 10% 45% | `--disabled-foreground` |

### Interactive States

| State      | Light Hex | Dark Hex  | HSL Light   | HSL Dark    | CSS Variable   |
| ---------- | --------- | --------- | ----------- | ----------- | -------------- |
| Link       | `#1193d4` | `#47b4eb` | 200 85% 45% | 200 80% 60% | `--link`       |
| Link Hover | `#164e9c` | `#71c8f4` | 215 75% 35% | 200 85% 70% | `--link-hover` |
| Border     | `#d1d9e0` | `#2d3643` | 210 20% 85% | 215 20% 22% | `--border`     |
| Input      | `#d1d9e0` | `#2d3643` | 210 20% 85% | 215 20% 22% | `--input`      |
| Ring       | `#164e9c` | `#30abe8` | 215 75% 35% | 200 80% 55% | `--ring`       |

### E-commerce Specific Colors

| Purpose        | Light Hex | Dark Hex  | HSL Light   | HSL Dark    | CSS Variable       |
| -------------- | --------- | --------- | ----------- | ----------- | ------------------ |
| Price          | `#164e9c` | `#30abe8` | 215 75% 35% | 200 80% 55% | `--price`          |
| Sale Price     | `#df2020` | `#e05252` | 0 75% 50%   | 0 70% 60%   | `--sale-price`     |
| Discount Badge | `#24a85b` | `#33cc73` | 145 65% 40% | 145 60% 50% | `--discount-badge` |
| Verified Badge | `#1193d4` | `#47b4eb` | 200 85% 45% | 200 80% 60% | `--verified-badge` |
| Stock Low      | `#f9a91f` | `#fab338` | 38 95% 55%  | 38 95% 60%  | `--stock-low`      |
| Stock Out      | `#df2020` | `#e05252` | 0 75% 50%   | 0 70% 60%   | `--stock-out`      |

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

| Size    | Value    | CSS Variable | Usage                  |
| ------- | -------- | ------------ | ---------------------- |
| Default | 0.625rem | `--radius`   | Cards, buttons, inputs |
| None    | 0        | -            | Sharp corners          |
| Full    | 9999px   | -            | Circular elements      |

### Rounded Border Guidelines

- **Default rounded**: `rounded-[--radius]` for cards, inputs, and containers
- **Soft pill**: `rounded-full` for badges, tags, and count chips
- **Large panels**: `rounded-xl` or `rounded-2xl` for feature blocks and hero cards

```tsx
// Standard rounded card
<div className="rounded-[--radius] border border-border bg-card shadow">...</div>

// Pill badge
<span className="rounded-full border border-border px-3 py-1 text-sm">Verified</span>
```

---

## Custom Brand Colors

| Token   | Light Hex | Dark Hex  | HSL Light   | HSL Dark    | Usage                            |
| ------- | --------- | --------- | ----------- | ----------- | -------------------------------- |
| Navy    | `#103870` | `#30abe8` | 215 75% 25% | 200 80% 55% | Headers, emphasis, authority     |
| Steel   | `#6a8caf` | `#7a99b8` | 210 30% 55% | 210 30% 60% | Industrial aesthetic, muted text |
| Sky     | `#13a4ec` | `#42b6f0` | 200 85% 50% | 200 85% 60% | Bright CTAs, energy, action      |
| Rust    | `#ee5b2b` | `#f06e42` | 15 85% 55%  | 15 85% 60%  | Warnings, sales, urgency         |
| Success | `#24a85b` | `#33cc73` | 145 65% 40% | 145 60% 50% | Confirmations, approvals         |

---

## Gradients

### Primary Gradients

```css
/* Hero Gradient - Navy to Sky */
--gradient-hero: linear-gradient(
  135deg,
  hsl(215 75% 25%) 0%,
  hsl(200 85% 45%) 100%
);

/* Accent Gradient - Sky to Teal */
--gradient-accent: linear-gradient(
  135deg,
  hsl(200 85% 50%) 0%,
  hsl(180 75% 45%) 100%
);

/* Soft Background Gradient */
--gradient-soft: linear-gradient(
  135deg,
  hsl(210 25% 97%) 0%,
  hsl(200 30% 94%) 100%
);

/* Card Gradient */
--gradient-card: linear-gradient(
  180deg,
  hsl(0 0% 100%) 0%,
  hsl(210 20% 98%) 100%
);

/* Dark Mode Hero Gradient */
--gradient-hero-dark: linear-gradient(
  135deg,
  hsl(215 35% 15%) 0%,
  hsl(200 60% 25%) 100%
);

/* Dark Mode Soft Gradient */
--gradient-soft-dark: linear-gradient(
  135deg,
  hsl(215 35% 8%) 0%,
  hsl(215 30% 12%) 100%
);
```

### Usage

- **Hero Gradient**: Landing page banners, hero sections
- **Accent Gradient**: CTA buttons, feature highlights
- **Soft Gradient**: Background variations, subtle depth
- **Card Gradient**: Elevated card surfaces

---

## Shadows

### Elevation Levels

```css
/* Light Mode */
--shadow-sm: 0 1px 2px 0 hsl(215 30% 15% / 0.04);
--shadow:
  0 2px 8px -2px hsl(215 30% 15% / 0.08), 0 2px 4px -2px hsl(215 30% 15% / 0.04);
--shadow-md:
  0 8px 16px -4px hsl(215 30% 15% / 0.1), 0 4px 8px -4px hsl(215 30% 15% / 0.06);
--shadow-lg:
  0 20px 40px -8px hsl(215 30% 15% / 0.12),
  0 8px 16px -8px hsl(215 30% 15% / 0.08);

/* Dark Mode */
--shadow-sm: 0 1px 2px 0 hsl(0 0% 0% / 0.2);
--shadow: 0 2px 8px -2px hsl(0 0% 0% / 0.3), 0 2px 4px -2px hsl(0 0% 0% / 0.2);
--shadow-md:
  0 8px 16px -4px hsl(0 0% 0% / 0.4), 0 4px 8px -4px hsl(0 0% 0% / 0.3);
--shadow-lg:
  0 20px 40px -8px hsl(0 0% 0% / 0.5), 0 8px 16px -8px hsl(0 0% 0% / 0.4);
```

### Usage

| Shadow  | Use Case                           |
| ------- | ---------------------------------- |
| sm      | Subtle hover states                |
| default | Cards, dropdowns                   |
| md      | Modals, popovers                   |
| lg      | Large overlays, important elements |

---

## Glassmorphism (Blurred Background)

Use glass surfaces for overlays and floating UI to add depth without sacrificing contrast. The `.glass` utility is defined in `apps/web/src/index.css`.

```css
.glass {
  background: hsl(0 0% 100% / 0.8);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.dark .glass {
  background: hsl(215 30% 12% / 0.8);
}
```

### Usage

```tsx
// Glass card overlay
<div className="glass rounded-[--radius] border border-border shadow-md">
  <h3 className="text-foreground font-semibold">Quick Summary</h3>
  <p className="text-muted-foreground text-sm">Floating info panel</p>
</div>
```

**Guidelines**

- Always use `text-foreground` or `text-muted-foreground` for text inside glass elements.
- Pair with a subtle border (`border-border`) and a shadow (`shadow-md`).
- Avoid stacking multiple glass layers.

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

- **Color**: `text-destructive`
- **Size**: `text-sm` (0.875rem)
- **Spacing**: `mt-1` below input
- **Icon**: Optional error icon before text

### Success States

- **Color**: `text-success`
- **Size**: `text-sm` (0.875rem)

### Helper Text

- **Color**: `text-muted-foreground`
- **Size**: `text-xs` (0.75rem)
- **Placement**: Below input, above error messages

---

## Accessibility

### Color-Independent Communication

Information is **never conveyed by color alone**:

- **Success states**: Green + ✓ checkmark icon + text label
- **Error states**: Red + ✗ icon + descriptive error message
- **Warning states**: Amber background + ⚠ icon + text explanation
- **Stock status**: Color badge + text label ("In Stock", "Low Stock", "Out of Stock")
- **Links**: Color + underline/context + hover state change
- **Disabled**: Reduced opacity + `cursor-not-allowed` + `pointer-events-none`

### Focus States

- All interactive elements have visible focus rings using `--ring` color
- Focus ring offset: 2px

### Keyboard Navigation

- Tab order follows logical flow
- All interactive elements are keyboard accessible
- Skip links available for main content

---

## Chart Colors

| Chart | Light Hex | Dark Hex  | HSL Light   | HSL Dark    | Variable    | Usage           |
| ----- | --------- | --------- | ----------- | ----------- | ----------- | --------------- |
| 1     | `#164e9c` | `#30abe8` | 215 75% 35% | 200 80% 55% | `--chart-1` | Primary data    |
| 2     | `#13a4ec` | `#42b6f0` | 200 85% 50% | 200 85% 60% | `--chart-2` | Secondary data  |
| 3     | `#24a85b` | `#33cc73` | 145 65% 40% | 145 60% 50% | `--chart-3` | Positive/growth |
| 4     | `#f9a91f` | `#fab338` | 38 95% 55%  | 38 95% 60%  | `--chart-4` | Warning/caution |
| 5     | `#df2020` | `#e05252` | 0 75% 50%   | 0 70% 60%   | `--chart-5` | Error/decline   |
| 6     | `#8c3cdd` | `#9957db` | 270 70% 55% | 270 65% 60% | `--chart-6` | Neutral/extra   |

---

## Usage Guidelines

### Do's

✅ Use design tokens (CSS variables) for all colors — never hardcode hex values
✅ Maintain consistent spacing using Tailwind's scale
✅ Use `--primary` instead of `--accent` for small text in light mode
✅ Pair semantic colors with icons and text labels, never color alone
✅ Use `--foreground` text on warning/success backgrounds in light mode
✅ Apply proper focus states using `--ring` to all interactive elements
✅ Test both light and dark modes for every component
✅ Use appropriate text hierarchy (primary → secondary → muted)

### Don'ts

❌ Don't use `--accent`, `--success`, or `--warning` as standalone small text colors in light mode
❌ Don't create custom spacing values outside Tailwind's scale
❌ Don't mix different button variants in the same action context
❌ Don't forget to handle dark mode for every component
❌ Don't use color alone to convey information (always add icons, labels, or patterns)
❌ Don't use disabled styling on active/interactive elements

---

## Implementation

### Using Tailwind Classes

```tsx
// Primary button
<button className="bg-primary text-primary-foreground hover:bg-primary/80">
  Click me
</button>

// Card with proper contrast
<div className="bg-card text-card-foreground border border-border rounded-[--radius] p-6 shadow">
  <h3 className="text-foreground font-semibold">Title</h3>
  <p className="text-muted-foreground text-sm">Description</p>
</div>

// Price display
<span className="text-price font-bold">৳1,200</span>
<span className="text-sale-price font-bold">৳999</span>

// Warning with accessible pattern (dark text on warning bg)
<div className="bg-warning/15 text-foreground border-l-4 border-warning p-3">
  <span className="font-semibold">⚠ Low Stock</span>
</div>

// Input with error
<input className="border-destructive focus:ring-destructive" aria-invalid="true" />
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
- **Tailwind Config**: Design tokens mapped via `@theme inline` block in `index.css`
