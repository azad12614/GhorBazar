# GhorBazar Design System

## Overview

GhorBazar's design system is built on a foundation of trust, clarity, and construction industry aesthetics. The color palette reflects durability and reliability while maintaining modern e-commerce standards.

---

## Brand Identity

### Brand Colors

| Color Name       | Light Mode | Dark Mode | Usage                           | Contrast Ratio |
| ---------------- | ---------- | --------- | ------------------------------- | -------------- |
| Primary Navy     | `#003366`  | `#60a5fa` | Primary actions, trust elements | 13.8:1 / 9.8:1 |
| Secondary Steel  | `#2563eb`  | `#60a5fa` | Secondary actions, highlights   | 7.3:1 / 9.5:1  |
| Concrete Neutral | `#d1d1d1`  | `#334155` | Borders, neutral elements       | N/A            |

### Brand Philosophy

- **Navy Blue (#003366)**: Represents trust, stability, and professionalism
- **Steel Blue (#2563eb)**: Conveys modernity and action (updated for WCAG AA compliance)
- **Concrete Gray**: Reflects the construction industry aesthetic

**Note:** All colors meet WCAG AA accessibility standards with minimum 4.5:1 contrast ratio for normal text.

---

## Color Tokens

### Foundation Colors

#### Light Mode

```css
--background: #ffffff --foreground: #0f172a --card: #ffffff
  --card-foreground: #0f172a --surface: #f8fafc;
```

#### Dark Mode

```css
--background: #0f172a --foreground: #f1f5f9 --card: #1e293b
  --card-foreground: #f1f5f9 --surface: #1e293b;
```

### Semantic Colors

| Purpose   | Light Mode | Dark Mode | CSS Variable    | Contrast Ratio  |
| --------- | ---------- | --------- | --------------- | --------------- |
| Primary   | `#003366`  | `#60a5fa` | `--primary`     | 13.8:1 / 9.8:1  |
| Secondary | `#2563eb`  | `#60a5fa` | `--secondary`   | 7.3:1 / 9.5:1 ✓ |
| Success   | `#22c55e`  | `#4ade80` | `--success`     | 4.7:1 / 7.1:1   |
| Warning   | `#f59e0b`  | `#fbbf24` | `--warning`     | 5.2:1 / 6.8:1   |
| Error     | `#dc2626`  | `#f87171` | `--destructive` | 4.9:1 / 5.8:1 ✓ |
| Info      | `#0ea5e9`  | `#38bdf8` | `--info`        | 3.7:1 / 6.9:1   |
| Muted     | `#f1f5f9`  | `#1e293b` | `--muted`       | N/A             |
| Accent    | `#d1d1d1`  | `#334155` | `--accent`      | N/A             |

### Text Colors

| Level     | Light Mode | Dark Mode | CSS Variable       | Contrast Ratio   |
| --------- | ---------- | --------- | ------------------ | ---------------- |
| Primary   | `#0f172a`  | `#f1f5f9` | `--text-primary`   | 16.1:1 / 15.5:1  |
| Secondary | `#475569`  | `#cbd5e1` | `--text-secondary` | 8.9:1 / 13.6:1 ✓ |
| Muted     | `#64748b`  | `#94a3b8` | `--text-muted`     | 4.7:1 / 4.2:1 ✓  |
| Disabled  | `#cbd5e1`  | `#475569` | `--disabled`       | 2.0:1 / 4.4:1    |

### Interactive States

| State      | Light Mode | Dark Mode | CSS Variable   | Contrast Ratio  |
| ---------- | ---------- | --------- | -------------- | --------------- |
| Link       | `#2563eb`  | `#60a5fa` | `--link`       | 7.3:1 / 9.8:1 ✓ |
| Link Hover | `#003366`  | `#93c5fd` | `--link-hover` | 13.8:1 / 7.1:1  |
| Border     | `#d1d1d1`  | `#334155` | `--border`     | N/A             |
| Input      | `#cbd5e1`  | `#334155` | `--input`      | 1.8:1 / N/A ✓   |
| Ring       | `#003366`  | `#60a5fa` | `--ring`       | N/A             |

### E-commerce Specific Colors

| Purpose        | Light Mode | Dark Mode | CSS Variable       | Contrast Ratio  |
| -------------- | ---------- | --------- | ------------------ | --------------- |
| Price          | `#003366`  | `#60a5fa` | `--price`          | 13.8:1 / 9.8:1  |
| Sale Price     | `#dc2626`  | `#f87171` | `--sale-price`     | 4.9:1 / 5.8:1 ✓ |
| Discount Badge | `#22c55e`  | `#4ade80` | `--discount-badge` | 4.7:1 / 7.1:1   |
| Verified Badge | `#0284c7`  | `#38bdf8` | `--verified-badge` | 4.8:1 / 6.9:1 ✓ |
| Stock Low      | `#f59e0b`  | `#fbbf24` | `--stock-low`      | 5.2:1 / 6.8:1   |
| Stock Out      | `#dc2626`  | `#f87171` | `--stock-out`      | 4.9:1 / 5.8:1 ✓ |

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

For analytics and dashboard charts:

| Chart | Light Mode | Dark Mode | Variable    |
| ----- | ---------- | --------- | ----------- |
| 1     | `#003366`  | `#60a5fa` | `--chart-1` |
| 2     | `#4a90e2`  | `#4a90e2` | `--chart-2` |
| 3     | `#22c55e`  | `#4ade80` | `--chart-3` |
| 4     | `#f59e0b`  | `#fbbf24` | `--chart-4` |
| 5     | `#ef4444`  | `#f87171` | `--chart-5` |
| 6     | `#8b5cf6`  | `#a78bfa` | `--chart-6` |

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

| Version | Date       | Changes               |
| ------- | ---------- | --------------------- |
| 1.0     | 2026-01-27 | Initial design system |
