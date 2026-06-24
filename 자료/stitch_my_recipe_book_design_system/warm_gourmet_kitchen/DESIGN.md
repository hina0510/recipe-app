---
name: Warm Gourmet Kitchen
colors:
  surface: '#FFFFFF'
  surface-dim: '#dbd9d9'
  surface-bright: '#fbf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f3'
  surface-container: '#efeded'
  surface-container-high: '#eae8e7'
  surface-container-highest: '#e4e2e2'
  on-surface: '#1b1c1c'
  on-surface-variant: '#5c403c'
  inverse-surface: '#303030'
  inverse-on-surface: '#f2f0f0'
  outline: '#916f6b'
  outline-variant: '#e6bdb8'
  surface-tint: '#bf0715'
  primary: '#b70011'
  on-primary: '#ffffff'
  primary-container: '#dc2626'
  on-primary-container: '#fff6f5'
  inverse-primary: '#ffb4ab'
  secondary: '#a73a00'
  on-secondary: '#ffffff'
  secondary-container: '#fd651e'
  on-secondary-container: '#571a00'
  tertiary: '#00682b'
  on-tertiary: '#ffffff'
  tertiary-container: '#008438'
  on-tertiary-container: '#e7ffe4'
  error: '#EF4444'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad6'
  primary-fixed-dim: '#ffb4ab'
  on-primary-fixed: '#410002'
  on-primary-fixed-variant: '#93000b'
  secondary-fixed: '#ffdbce'
  secondary-fixed-dim: '#ffb599'
  on-secondary-fixed: '#370e00'
  on-secondary-fixed-variant: '#7f2b00'
  tertiary-fixed: '#7ffc97'
  tertiary-fixed-dim: '#62df7d'
  on-tertiary-fixed: '#002109'
  on-tertiary-fixed-variant: '#005320'
  background: '#FFFFFF'
  on-background: '#1b1c1c'
  surface-variant: '#e4e2e2'
  success: '#16A34A'
  warning: '#D97706'
  info: '#2563EB'
  warm-gray: '#F5F5F5'
typography:
  headline-lg:
    fontFamily: Poppins
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
  headline-lg-mobile:
    fontFamily: Poppins
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 30px
  headline-md:
    fontFamily: Poppins
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Poppins
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: Poppins
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 20px
  body-lg:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: DM Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  label-md:
    fontFamily: DM Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: DM Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
  mono:
    fontFamily: Roboto Mono
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 6px
  xs: 3px
  sm: 6px
  md: 12px
  lg: 18px
  xl: 24px
  2xl: 36px
  3xl: 48px
  margin-mobile: 18px
  margin-desktop: 48px
  gutter: 12px
---

## Brand & Style

The design system is centered on a "warm foodie" aesthetic, prioritizing high-quality food photography and a tactile, inviting interface. It is designed to feel like a digital extension of a physical kitchen—functional, comforting, and personalized. The target audience includes home cooks and food enthusiasts who value efficiency in recipe management but desire a visually appetizing experience.

The design style is **Corporate / Modern** with a **Tactile** twist. It utilizes clean layouts and reliable systematic structures but introduces warmth through soft shadows, high-saturation "appetite" colors, and generous roundedness. Every interaction should feel supportive, reducing the cognitive load required to organize complex cooking steps.

**Core Brand Principles:**
- **Appetizing:** Use vibrant, warm hues to trigger hunger and passion for cooking.
- **Reliable:** Clear hierarchy and legible typography ensure recipes are readable even in a busy kitchen environment.
- **Approachable:** Soft corners and pill-shaped CTAs make the app feel friendly and easy to navigate.

## Colors

The color palette is rooted in culinary cues. **Primary Red (#DC2626)** is reserved strictly for high-priority interactive elements and main CTAs, signaling action and urgency. **Secondary Orange (#EA580C)** acts as an accent for dietary tags, favorites, and promotional highlights, adding warmth to the interface. **Tertiary Green (#16A34A)** is used for success states and "healthy" recipe indicators.

**Usage Guidelines:**
- **Primary:** Use for the main "Add Recipe" or "Start Cooking" buttons.
- **Neutral:** Use varying shades of gray for secondary text and borders to maintain high legibility without competing with food photography.
- **Backgrounds:** Maintain a clean white background to allow the colors of the food photos to remain the focal point.

## Typography

This design system uses a two-font pairing strategy to balance personality with extreme legibility. 

**Poppins** is used for headlines. Its geometric and open nature provides a modern, clean look for recipe titles and section headers. 

**DM Sans** is used for all body copy and labels. It is chosen for its high readability at smaller scales, which is critical for reading long lists of ingredients or multi-step cooking instructions on a mobile device.

**Key Rules:**
- Use `headline-lg` for recipe titles on detail screens.
- Use `body-lg` for ingredient lists to ensure they are readable from a distance while cooking.
- Use `mono` for cooking times, calorie counts, or specific measurement data.

## Layout & Spacing

The layout follows a **Fluid Grid** model optimized for mobile-first usage. It utilizes a 6px base unit to ensure a consistent rhythmic progression between elements.

**Mobile (Default):**
- 4-column layout.
- 18px outside margins.
- 12px gutters.
- "One-thumb" reachability: Critical actions (Save, Edit, Add) should be placed in the bottom 30% of the screen.

**Desktop/Tablet:**
- 12-column layout.
- Fixed maximum content width of 1200px.
- 48px outside margins.
- Content reflow: Recipe cards should transition from a single-column list on mobile to a multi-column grid on larger screens.

## Elevation & Depth

Visual hierarchy is established using **Tonal Layers** combined with **Ambient Shadows**. This approach creates a sense of physical stacking, making the UI feel like a series of cards or recipe notes placed on a kitchen counter.

- **Level 0 (Background):** Pure white or `#F5F5F5` to provide a clean base.
- **Level 1 (Cards/Inputs):** Small, diffused shadow (3px blur, 8% opacity) to subtly lift ingredients or recipe cards from the background.
- **Level 2 (Active/Elevated):** Medium shadow (12px blur, 12% opacity) for cards being interacted with or dragged.
- **Level 3 (Modals/Bottom Sheets):** Large, deep shadow (32px blur, 20% opacity) to provide significant focus on top of the main UI.

Shadows should always use a very slight tint of the Primary color (Red) in the shadow color to maintain the "warm" aesthetic even in the depth effects.

## Shapes

The shape language is consistently rounded to evoke a friendly, approachable feeling. 

- **Cards & Inputs:** Use a 12px (`rounded-md`) radius. This provides a soft container for food photos without appearing overly bubbly.
- **Modals & Bottom Sheets:** Use a 16px (`rounded-lg`) radius on top corners to distinguish "system" level overlays.
- **CTAs & Search:** Use a **Pill-shaped** (9999px) radius. This identifies them immediately as the most important interactive elements on the page.
- **Images:** All recipe thumbnails must follow the container's 12px radius for a cohesive look.

## Components

### Buttons
- **Primary CTA:** Pill-shaped, Primary Red background, white text. High-elevation shadow on press.
- **Secondary:** Pill-shaped, Primary Red 1.5px border, transparent background, Primary Red text.
- **Ghost:** Transparent background, dark gray text, no border.

### Cards
- **Recipe Card:** 12px radius, level 1 shadow. Features a 16:9 image aspect ratio at the top with a 12px top-radius crop. Padding of 18px for content.
- **Ingredient Card:** 12px radius, no shadow, subtle `#E5E5E5` border. Used for list items in the "View Recipe" mode.

### Inputs
- **Text Fields:** 12px radius, 42px height. 1.5px border in light gray, turning Primary Red on focus.
- **Search Bar:** Pill-shaped, 12px leading icon, level 1 shadow for a floating appearance.

### Chips
- **Dietary/Category Chips:** Pill-shaped, Neutral Warm Gray background. Selected state uses Primary Red background with white text.

### Lists
- **Ingredient List:** 64px row height, 1px divider. Includes a checkbox slot (20px, 6px radius) for "shopping list" functionality.

### Modals & Bottom Sheets
- **Bottom Sheets:** 16px top-radius. Use a centered "grabber" handle at the top. Level 3 shadow for depth.