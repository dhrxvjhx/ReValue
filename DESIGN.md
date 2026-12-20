# Design System Strategy: Eco-Modern Editorial

## 1. Overview & Creative North Star
The **Creative North Star** for this design system is **"The Living Archive."** 

We are moving away from the "industrial" feel of traditional recycling apps toward an editorial, high-end experience that treats sustainability as a premium lifestyle choice. This design system breaks the rigid, templated grid through intentional asymmetry, overlapping illustrative elements, and a high-contrast typography scale. By treating the UI as a series of layered, organic surfaces, we create a digital environment that feels as breathable as a physical forest.

The experience is defined by:
- **Intentional Breathing Room:** Generous use of the spacing scale to elevate content.
- **Tonal Depth:** Replacing harsh lines with shifts in natural hues.
- **Glassmorphic Tactility:** Using frosted surfaces to suggest transparency in the waste-to-reward process.

---

## 2. Colors
Our palette is rooted in the "Earthy Green" spectrum, utilizing tonal variations to define structure rather than structural lines.

### Role Differentiation
*   **User (Earth-Centric):** Primary use of `primary` (#4d6245) and `secondary_fixed` (#c8eead). Warm tones promote a feeling of growth and gamification.
*   **Agent (Forest-Professional):** Focus on `on_tertiary_fixed_variant` (#364d24) and `primary_fixed_dim` (#b6cdaa). A darker, more focused teal-green to represent efficiency.
*   **Admin (Charcoal-Status):** Utilizes `inverse_surface` (#2e312f) as the base with `secondary_fixed` (#c8eead) as a high-contrast status accent.

### The "No-Line" Rule
**Explicit Instruction:** Do not use 1px solid borders for sectioning. Section boundaries must be defined solely through background color shifts. For example, a `surface_container_low` (#f2f4f0) card should sit on a `surface` (#f8faf6) background. 

### Surface Hierarchy & Nesting
Treat the UI as physical layers. Each "inner" container should use a progressively lighter or darker tier to define importance.
*   **Base:** `surface` (#f8faf6)
*   **Card Backgrounds:** `surface_container_lowest` (#ffffff)
*   **Inactive/Background Elements:** `surface_container` (#eceeeb)

### The "Glass & Gradient" Rule
For floating action buttons or high-priority gamification badges, use Glassmorphism.
*   **Glass Style:** `background: rgba(248, 250, 246, 0.6); backdrop-filter: blur(12px);`
*   **Signature Textures:** Use subtle linear gradients for CTAs (e.g., transitioning from `primary` (#4d6245) to `primary_container` (#657b5c)) to add a satin, professional finish.

---

## 3. Typography
We utilize a pairing of **Plus Jakarta Sans** for expressive, editorial headlines and **Inter** for high-legibility functional data.

*   **Display (Plus Jakarta Sans):** Used for reward totals and milestone celebrations. The large scale (`display-lg`: 3.5rem) creates a sense of achievement.
*   **Headline (Plus Jakarta Sans):** Used for page titles and section headers. High-contrast sizing communicates authority without weight.
*   **Body & Labels (Inter):** Reserved for instructional text and agent data. The neutral nature of Inter ensures that complex waste metrics remain readable at smaller scales.

---

## 4. Elevation & Depth
Hierarchy is achieved through **Tonal Layering**, not structural rigidity.

### The Layering Principle
Depth is created by "stacking" surface-container tiers. For the PWA, a reward card should be `surface_container_lowest` (#ffffff) placed on top of a `surface_container_low` (#f2f4f0) page background. This creates a soft, natural lift.

### Ambient Shadows
Shadows must be "ambient," mimicking natural light.
*   **Shadow Token:** `box-shadow: 0 8px 32px rgba(25, 28, 26, 0.06);` (Using a tinted version of `on_surface`).
*   Avoid dark grey shadows. The shadow should feel like a soft glow of depth.

### The "Ghost Border" Fallback
If a border is required for accessibility in input fields, use a **Ghost Border**: `outline_variant` (#c4c8bb) at 20% opacity. 100% opaque borders are strictly forbidden.

---

## 5. Components

### Buttons
*   **Primary:** Rounded `full` (9999px). Gradient background (`primary` to `primary_container`).
*   **Secondary:** Rounded `md` (1.5rem). `surface_container_highest` background with `on_surface` text.
*   **Tertiary:** No background. Text-only with an illustrative icon from the "Eco-Modern" set.

### Cards & Progress Bars
*   **Glassmorphic Cards:** Used for the User’s "Daily Impact." 16px blur, `surface_container_lowest` at 70% opacity, 32px (`xl`) corner radius.
*   **Progress Bars:** Background is `surface_container_high`. The "fill" is a gradient of `secondary` (#476733). Forbid the use of harsh container lines; let the color shift define the progress.

### Inputs & Chips
*   **Chips:** Use `secondary_fixed` (#c8eead) for active states. Use `sm` (0.5rem) spacing between chips to maintain the "airy" feel.
*   **Inputs:** Forbid standard boxes. Use a "bottom-line only" or "tonal block" approach using `surface_variant` (#e1e3df) with a `md` (1.5rem) corner radius.

---

## 6. Do's and Don'ts

### Do:
*   **Do** overlap illustrative icons (like the Earth or Leaf icons) slightly over the edge of glassmorphic cards to create an editorial, non-linear feel.
*   **Do** use the `24` (8.5rem) spacing for hero section bottom margins to give the UI room to breathe.
*   **Do** use `plusJakartaSans` for all numerical data related to rewards to make "earning" feel celebratory.

### Don't:
*   **Don't** use 1px solid lines to separate list items. Use a `3` (1rem) vertical gap and a subtle background shift on hover.
*   **Don't** use high-saturation reds for error states. Use the `error` (#ba1a1a) token sparingly, paired with an icon to ensure accessibility.
*   **Don't** settle for a flat grid. If three cards are in a row, consider staggering their vertical alignment by a `2` (0.7rem) spacing unit to create an organic, "hand-placed" look.

---

## 7. V2 Additions

Everything above is the original design system. This section only adds what it left open.

### Naming
*   The product name is **ReValue**. "The Living Archive" is the internal design direction and never appears in the UI.
*   **RePoints** is the balance a user spends. **XP** is only for levels.

### Theme
Light and dark follow the device. Settings has a Device / Light / Dark choice, stored on the device.

### Dark palette
Taken from the dark Stitch screens. Token names are the same in both themes. Values live in `tailwind.config.js`.

| Token | Light | Dark |
| --- | --- | --- |
| `surface` | #f8faf6 | #191c1a |
| `surface-container-low` | #f2f4f0 | #232623 |
| `surface-container-lowest` (cards) | #ffffff | #2e312f |
| `surface-container` | #eceeeb | #2e312f |
| `surface-container-high` | #e7e9e5 | #3a3d3a |
| `surface-container-highest` | #e1e3df | #444743 |
| `on-surface` | #191c1a | #eceeeb |
| `on-surface-variant` | #43483f | #c4c8bb |
| `outline` | #74796e | #8e9287 |
| `primary` | #4d6245 | #b6cdaa |
| `secondary` | #476733 | #c8eead |
| `secondary-container` | #c8eead | #364d24 |
| `error` | #ba1a1a | #ffb4ab |

`outline` is for icons and decoration. Text uses `on-surface` or `on-surface-variant`.

### Accessibility
*   Text contrast is at least 4.5:1 in both themes.
*   Tap targets are at least 44px.
*   Keyboard focus shows a 2px `secondary` outline.
*   Motion is turned off when the device asks for reduced motion.
