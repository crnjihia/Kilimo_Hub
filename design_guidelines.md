# Design Guidelines: Digital Farming Assistant

## Design Approach

**Selected System**: Material Design 3 with agricultural adaptations
**Justification**: Information-dense farming productivity tool requiring clear visual hierarchy, established UI patterns for forms and data display, and excellent accessibility standards suitable for users with varying digital literacy levels.

## Core Design Elements

### Typography

**Font Family**: 
- Primary: 'Inter' or 'Roboto' via Google Fonts CDN
- Headings: 600-700 weight
- Body: 400-500 weight
- Labels/Meta: 500 weight

**Hierarchy**:
- Page titles: text-3xl md:text-4xl font-bold
- Section headers: text-2xl font-semibold
- Card titles: text-lg font-semibold
- Body text: text-base leading-relaxed
- Labels: text-sm font-medium uppercase tracking-wide
- Meta info (dates, status): text-sm

### Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16 for consistent rhythm
- Component padding: p-4 to p-6
- Section spacing: py-8 md:py-12
- Card gaps: gap-4 to gap-6
- Button padding: px-6 py-3 (large touch targets)

**Grid Structure**:
- Container: max-w-7xl mx-auto px-4
- Dashboard cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Forms: max-w-2xl single column for clarity
- Reports: grid-cols-1 lg:grid-cols-2 gap-8

### Component Library

**Navigation**:
- Top bar with app logo, user profile, notification bell
- Mobile: Hamburger menu with slide-out drawer
- Desktop: Horizontal nav with icon + label combinations
- Active state: Bold text with subtle indicator

**Dashboard Cards**:
- Elevated cards with rounded-lg borders
- Header with icon (Heroicons) + title + action button
- Content area with generous padding (p-6)
- Footer for metadata or quick actions
- Min height to maintain visual balance

**Weather Display**:
- Large current temperature display (text-5xl)
- Icon representation of conditions (sun, cloud, rain)
- 7-day forecast: horizontal scroll cards on mobile, grid on desktop
- Prominent alert banners for weather warnings (rounded-lg, p-4, border-l-4)

**Crop Cards**:
- Thumbnail placeholder or uploaded image (aspect-square, rounded-lg)
- Crop name (text-lg font-semibold)
- Status badge (inline-flex, px-3 py-1, rounded-full, text-xs font-medium)
- Metadata grid: planting date, harvest date, field location
- Action buttons at bottom (View Details, Add Activity)

**Activity Timeline**:
- Vertical timeline with left-aligned icons in circles
- Connecting lines between activities
- Each entry: date, activity type, cost, notes
- Photo thumbnails if uploaded (clickable lightbox)
- Chronological ordering (newest first)

**Forms**:
- Large, clear input fields (p-3, text-base)
- Floating labels or top labels with 2-unit gap
- Helper text below inputs (text-sm, mt-1)
- Dropdown selects with clear chevron indicators
- Date pickers with calendar icon
- Photo upload: Dashed border dropzone with upload icon
- Submit buttons: Full width on mobile, w-auto on desktop
- Form sections separated by py-6 spacing

**Reminder Cards**:
- Icon indicating reminder type (bell, cloud-rain, calendar)
- Bold message text
- Due date/time in smaller text
- Action buttons: Mark Done (primary), Snooze (secondary)
- Dismissible with smooth fade-out

**Reports/Charts**:
- Use simple bar/line representations (CSS-based or chart library)
- Clear axis labels and legends
- Data tables: striped rows, hover states, responsive scroll on mobile
- Summary metrics: Large number displays with descriptive labels below

**Buttons**:
- Primary actions: px-6 py-3, rounded-lg, font-medium
- Secondary: outlined version with same size
- Icon buttons: p-3, rounded-full for compact actions
- Floating action button (FAB): Fixed bottom-right for "Add Crop" or "Add Activity"

**Status Badges**:
- Planted/Growing/Harvested states
- inline-flex, px-3 py-1, rounded-full, text-xs uppercase font-semibold

**Empty States**:
- Centered icon (large, simplified)
- Explanatory text (text-lg)
- Clear CTA button to add first item
- py-16 vertical padding for breathing room

### Accessibility Features

- Minimum 44x44px touch targets for all interactive elements
- Clear focus indicators (ring-2 ring-offset-2)
- ARIA labels for icon-only buttons
- Semantic HTML throughout (header, nav, main, section)
- Form labels explicitly associated with inputs
- Sufficient text contrast ratios
- Responsive text sizing (base-size increases on larger screens)

## Images

**Hero Section**: Not applicable - this is a dashboard/productivity app, lead directly with functional content

**Crop Management**: Placeholder images for crops (use subtle farming-related patterns or icons until user uploads photos)

**Activity Photos**: User-uploaded images displayed as thumbnails in timeline, clickable to full view

**Weather Icons**: Use icon library (Heroicons weather icons or Material Icons) for weather conditions

**Empty States**: Simple line-art illustrations of farming scenes (tractor, crops, sun) as decorative elements

## Responsive Behavior

- Mobile-first approach: Stack all elements vertically
- Tablet (md): 2-column grids for cards, side-by-side forms
- Desktop (lg): 3-column dashboard, enhanced navigation, more horizontal space utilization
- Maintain large touch targets across all breakpoints
- Weather forecast: Horizontal scroll on mobile, grid on desktop

## Offline Indicator

- Persistent top banner when offline (slim, dismissible)
- Sync status icon in navigation bar
- Visual feedback during sync operations

This design creates a professional, accessible farming management tool that balances information density with clarity and ease of use for farmers with varying technical backgrounds.