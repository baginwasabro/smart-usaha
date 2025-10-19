# SmartUsaha.id Design Guidelines

## Design Approach

**Hybrid Strategy:** Combining marketplace visual appeal with business management efficiency.

**Marketplace Reference:** Drawing from successful Indonesian e-commerce platforms (Tokopedia, Shopee) with trust-building elements and product discovery focus.

**Management System:** Material Design principles for data-heavy dashboards, ensuring clarity and professional appearance for business operations.

## Core Design Principles

1. **Dual Identity System:** Distinct visual treatment for marketplace (warm, inviting) vs. business tools (professional, efficient)
2. **Trust & Credibility:** Prominent badges, ratings, and verification indicators for UMKM/BUMDes/Koperasi
3. **Mobile-First:** Indonesian market prioritizes mobile access
4. **Progressive Disclosure:** Complex features revealed gradually to accommodate varying tech literacy

## Color Palette

### Marketplace (Public Pages)
- **Primary:** 217 91% 60% (Vibrant blue - trust and reliability)
- **Secondary:** 142 76% 36% (Indonesian green - growth, local business)
- **Accent:** 38 92% 50% (Warm orange - call-to-action, urgency)
- **Background Light:** 0 0% 98%
- **Background Dark:** 217 33% 17%

### Business Dashboard
- **Primary:** 217 71% 53% (Professional blue)
- **Success:** 142 71% 45% (Financial gains)
- **Warning:** 38 92% 50% (Alerts, low stock)
- **Danger:** 0 84% 60% (Critical issues)
- **Neutral:** 217 20% 25% (Charts, data viz)

### Text Colors
- Light mode: 217 33% 17% (primary text), 217 20% 40% (secondary)
- Dark mode: 0 0% 98% (primary text), 0 0% 70% (secondary)

## Typography

**Font Families:**
- **Primary (Display/Headings):** Plus Jakarta Sans (modern, friendly, supports Indonesian characters)
- **Secondary (Body/UI):** Inter (excellent readability for data tables and forms)
- **Monospace (Financial Data):** JetBrains Mono (numbers, currency, reports)

**Scale:**
- Hero: text-5xl md:text-6xl font-bold
- Section Headers: text-3xl md:text-4xl font-semibold
- Card Titles: text-xl font-semibold
- Body: text-base
- Small/Meta: text-sm
- Financial Numbers: text-lg md:text-2xl font-mono

## Layout System

**Spacing Primitives:** Consistent use of 4, 8, 12, 16, 24 units (p-4, gap-8, space-y-12, mt-16, py-24)

**Container Widths:**
- Max content: max-w-7xl
- Forms/Reports: max-w-4xl
- Reading content: max-w-3xl
- Dashboard cards: w-full with responsive grids

**Grid Systems:**
- Product Grid: grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4
- Dashboard Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6
- Form Layouts: grid-cols-1 md:grid-cols-2 gap-6

## Component Library

### Marketplace Components
**Product Card:**
- Image with 4:3 aspect ratio, lazy loading
- Business type badge (UMKM/BUMDes/Koperasi) in top-left corner
- Star rating with review count
- Price with large, bold display
- Add to cart button with icon
- Quick view overlay on hover (desktop)

**Category Filters:**
- Horizontal scroll on mobile
- Multi-select dropdowns for desktop
- Active state with colored indicators
- Clear all filters option

**Hero Section:**
- Full-width background with gradient overlay (from primary to secondary)
- Dual CTA buttons: "Mulai Berjualan" (primary solid) and "Belanja Sekarang" (secondary outline with blur backdrop)
- Search bar with auto-suggest dropdown
- Trust indicators below fold (merchant count, transaction volume)

### Business Dashboard Components
**Analytics Cards:**
- Glass-morphism effect with subtle borders
- Large numbers with mono font
- Trend indicators (up/down arrows with percentage)
- Icon in corner representing metric type
- Subtle gradient backgrounds matching data type (green for revenue, blue for assets)

**Charts & Graphs:**
- Line charts for trends (revenue, sales)
- Donut charts for category breakdowns
- Bar charts for comparative data
- Consistent color mapping across all visualizations
- Interactive tooltips with detailed breakdowns

**Data Tables:**
- Sticky headers on scroll
- Alternating row colors for readability
- Action buttons in dropdown menu (overflow menu pattern)
- Status badges with semantic colors
- Pagination with row count selector
- Export buttons (PDF, Excel) in table header

**Financial Forms:**
- Clean, spacious layouts with generous padding
- Labels above inputs (not floating)
- Date pickers with calendar popup
- Currency inputs with "Rp" prefix
- File upload with drag-drop zone showing preview
- Submit buttons fixed to bottom on mobile

### Navigation Components
**Public Header:**
- Sticky navigation with shadow on scroll
- Mega menu for categories (on desktop)
- Cart icon with item count badge
- Profile dropdown after login
- Search prominent on all viewports

**Business Sidebar:**
- Collapsible on mobile (hamburger menu)
- Active state with colored left border
- Icon + text labels
- Module grouping with subtle dividers
- User profile card at top

## Images

### Hero Section (Landing Page)
- **Large hero image:** Full-width banner showing Indonesian UMKM products in authentic settings (traditional crafts, local food products, cooperative workers)
- Overlay gradient from 217 91% 60% at 60% opacity
- Image dimensions: 1920x800px for desktop, mobile uses cropped version

### Product Images
- Consistent 4:3 aspect ratio across all product cards
- Minimum 800x600px resolution
- White or neutral background for clarity
- Support for image galleries (5 images max per product)

### Dashboard Graphics
- Icon illustrations for empty states (no products, no transactions)
- Chart placeholder graphics during data loading
- Business profile placeholders for unuploaded logos

### Trust Elements
- Badge graphics for UMKM/BUMDes/Koperasi certification
- Payment method logos
- Security certification icons in footer

## Interaction Patterns

**Micro-interactions (Minimal):**
- Button scale on press (scale-95)
- Card elevation on hover (subtle shadow increase)
- Loading spinners for async operations
- Toast notifications for actions (success/error)

**Transitions:**
- Page transitions: Simple fade (150ms)
- Modal appearances: Scale from center (200ms)
- Dropdown menus: Slide down (150ms)
- No parallax or complex scroll animations

## Responsive Breakpoints

- Mobile: < 768px (single column, bottom navigation for business panel)
- Tablet: 768px - 1024px (2-column grids, collapsible sidebar)
- Desktop: > 1024px (full multi-column layouts, permanent sidebar)

## Accessibility & Dark Mode

- WCAG AA contrast ratios maintained
- Focus indicators with 2px colored outline
- Dark mode toggle in user preferences
- Consistent dark backgrounds for forms and inputs (217 33% 17%)
- Charts use colorblind-friendly palettes