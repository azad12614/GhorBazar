# Epic 2 – US 2.1: Homepage / Landing Page

## Implementation Plan

> **Status:** Planning Phase  
> **Sprint Points:** 3  
> **Last Updated:** January 28, 2026

---

## 📋 User Story

| Attribute | Details |
|-----------|---------|
| **As a** | Buyer |
| **I want to** | See a welcoming homepage with key content |
| **So that** | I can discover products and navigate the platform easily |

---

## ✅ Acceptance Criteria

- [ ] Hero banner/carousel for promotions and side banner (admin-managed)
- [ ] Category showcase with icons/images for quick navigation
- [ ] Featured/Popular products section
- [ ] New arrivals section
- [ ] Search bar prominently displayed
- [ ] Responsive layout for all devices (Mobile, Tablet, Desktop)

---

## 🔒 Scope Constraints (DO NOT TOUCH)

The following are **strictly out of scope** for this user story:

- `user` table and authentication logic
- `account` table
- `buyer_profile` table
- `buyer_address` table
- `vendor_profile` table
- `vendor_document` table
- `verification` tables and workflows
- Any auth-related services, functions, or components

---

## 📁 File Structure Overview

### New Files to Create

```
packages/db/src/schema/
├── homepage.ts              # New schema for banners and homepage content

packages/db/src/functions/
├── homepage.ts              # Database functions for homepage data

packages/api/src/routers/
├── homepage.ts              # API router for homepage endpoints

apps/web/src/
├── routes/
│   ├── index.tsx            # Update existing homepage route
│   └── products/
│       ├── index.tsx        # All Products listing page route
│       └── $productId.tsx   # Product detail page (future US 2.3)
├── components/
│   └── homepage/
│       ├── hero-carousel.tsx         # Main hero banner carousel
│       ├── side-banners.tsx          # Side promotional banners
│       ├── category-showcase.tsx     # Category grid with icons
│       ├── product-card.tsx          # Reusable product card component
│       ├── featured-products.tsx     # Featured/Popular products section
│       ├── new-arrivals.tsx          # New arrivals section
│       ├── countdown-timer.tsx       # Countdown timer for deals
│       ├── search-bar.tsx            # Prominent search bar component
│       ├── product-filters.tsx       # Sidebar filter options
│       ├── all-products.tsx          # All products listing component
│       ├── pagination.tsx            # Pagination component
│       ├── products-grid.tsx         # Reusable products grid layout
│       ├── sort-options.tsx          # Sort dropdown component
│       ├── footer.tsx                # Site footer component
│       └── index.ts                  # Barrel export
```

---

## 📝 Detailed Task Breakdown

### Phase 1: Database Schema & Migrations

#### Task 1.1: Create Homepage Schema
**File:** `packages/db/src/schema/homepage.ts`

Create new database tables for homepage content management:

```
Tables to create:
├── banner                    # Main promotional banners
│   ├── id (text, PK)
│   ├── title (text)
│   ├── subtitle (text)
│   ├── image_url (text, required) - Supabase Storage URL
│   ├── link_url (text)
│   ├── link_text (text)
│   ├── position (enum: 'hero', 'side_top', 'side_bottom')
│   ├── display_order (integer)
│   ├── is_active (boolean)
│   ├── starts_at (timestamp)
│   ├── ends_at (timestamp)
│   ├── created_at (timestamp)
│   └── updated_at (timestamp)
│
├── featured_product          # Featured products configuration
│   ├── id (text, PK)
│   ├── product_id (text, FK → product)
│   ├── section_type (enum: 'featured', 'popular', 'deal')
│   ├── display_order (integer)
│   ├── discount_percentage (integer, nullable)
│   ├── deal_ends_at (timestamp, nullable)
│   ├── is_active (boolean)
│   ├── created_at (timestamp)
│   └── updated_at (timestamp)
```

**Acceptance Criteria:**
- [ ] Tables created with proper indexes
- [ ] RLS enabled on all tables
- [ ] Proper foreign key constraints
- [ ] Enums defined for position and section_type

---

#### Task 1.2: Update Schema Index
**File:** `packages/db/src/schema/index.ts`

- [ ] Export new homepage schema

---

#### Task 1.3: Generate & Run Migration
**Commands:**
```bash
bun run db:generate
bun run db:push
```

- [ ] Migration generated successfully
- [ ] Schema pushed to database

---

### Phase 2: Database Functions

#### Task 2.1: Create Homepage DB Functions
**File:** `packages/db/src/functions/homepage.ts`

```typescript
Functions to implement:
├── getActiveBanners(position?: BannerPosition)
│   └── Returns active banners filtered by position, ordered by display_order
│
├── getFeaturedProducts(sectionType: SectionType, limit?: number)
│   └── Returns featured products with full product details
│
├── getActiveCategories(limit?: number)
│   └── Returns active categories ordered by display_order
│
├── getNewArrivals(limit?: number)
│   └── Returns recently added active products
│
├── getTodaysDeals()
│   └── Returns products with active deals (deal_ends_at > now)
│
└── getAllProducts(options: PaginationOptions & FilterOptions)
    ├── PaginationOptions: { page: number, limit: number }
    ├── FilterOptions: { categoryId?, priceMin?, priceMax?, rating?, inStock?, onSale?, sortBy?, sortOrder? }
    └── Returns: { products: Product[], totalCount: number, totalPages: number, currentPage: number }
```

**Acceptance Criteria:**
- [ ] All functions properly typed with Drizzle
- [ ] Efficient queries with proper joins
- [ ] Pagination support where applicable

---

### Phase 3: API Layer

#### Task 3.1: Create Homepage Router
**File:** `packages/api/src/routers/homepage.ts`

```typescript
Endpoints to implement:
├── homepage.getBanners
│   ├── Input: { position?: 'hero' | 'side_top' | 'side_bottom' }
│   └── Output: Banner[]
│
├── homepage.getCategories
│   ├── Input: { limit?: number }
│   └── Output: Category[]
│
├── homepage.getFeaturedProducts
│   ├── Input: { type: 'featured' | 'popular' | 'deal', limit?: number }
│   └── Output: Product[]
│
├── homepage.getNewArrivals
│   ├── Input: { limit?: number }
│   └── Output: Product[]
│
├── homepage.getTodaysDeals
│   ├── Input: {}
│   └── Output: { products: Product[], endsAt: Date }
│
└── homepage.getAllProducts
    ├── Input: {
    │     page?: number (default: 1),
    │     limit?: number (default: 20, max: 100),
    │     categoryId?: string,
    │     subcategoryId?: string,
    │     priceMin?: number,
    │     priceMax?: number,
    │     rating?: number,
    │     inStock?: boolean,
    │     onSale?: boolean,
    │     sortBy?: 'price' | 'createdAt' | 'popularity' | 'rating',
    │     sortOrder?: 'asc' | 'desc',
    │     search?: string
    │   }
    └── Output: {
          products: Product[],
          pagination: {
            totalCount: number,
            totalPages: number,
            currentPage: number,
            pageSize: number,
            hasNextPage: boolean,
            hasPreviousPage: boolean
          }
        }
```

**Acceptance Criteria:**
- [ ] All endpoints are public (no auth required for homepage)
- [ ] Proper Zod validation on inputs
- [ ] Consistent error handling

---

#### Task 3.2: Register Homepage Router
**File:** `packages/api/src/routers/index.ts`

- [ ] Import and add `homepageRouter` to `appRouter`

---

### Phase 4: UI Components

#### Task 4.1: Create Search Bar Component
**File:** `apps/web/src/components/homepage/search-bar.tsx`

**Features:**
- Prominent search input with icon
- Placeholder text: "Search for products..."
- Responsive sizing (full width on mobile, fixed on desktop)
- Keyboard shortcut indicator (Ctrl+K or ⌘+K)
- Focus states following design system

**Responsive Behavior:**
| Breakpoint | Behavior |
|------------|----------|
| Mobile (<640px) | Full width, sticky below header |
| Tablet (640-1024px) | Centered, 70% width |
| Desktop (>1024px) | Fixed width ~500px, in header |

---

#### Task 4.2: Create Hero Carousel Component
**File:** `apps/web/src/components/homepage/hero-carousel.tsx`

**Features:**
- Use Embla Carousel for smooth transitions
- Auto-play with 5-second interval
- Pause on hover
- Navigation dots at bottom
- Previous/Next arrow buttons
- Touch/swipe support for mobile
- Lazy loading images
- **CTA button on each banner slide:**
  - Button text from banner.linkText or default "Shop Now"
  - Links to banner.linkUrl or `/products` if no URL specified
  - Button positioned bottom-left or center of banner image

**Responsive Behavior:**
| Breakpoint | Layout |
|------------|--------|
| Mobile | Full width, 200px height |
| Tablet | Full width, 300px height |
| Desktop | ~65% width (beside side banners), 400px height |

---

#### Task 4.3: Create Side Banners Component
**File:** `apps/web/src/components/homepage/side-banners.tsx`

**Features:**
- Two stacked promotional cards
- "Flash Sale" badge on top banner
- "Trending Now" badge on bottom banner
- Hover effects with subtle scale
- **CTA buttons with links:**
  - Top banner: "Shop Now →" → `/products?onSale=true`
  - Bottom banner: "View Collection →" → `/products?section=popular`

**Responsive Behavior:**
| Breakpoint | Behavior |
|------------|----------|
| Mobile | Hidden or stacked below hero |
| Tablet | Hidden or below hero |
| Desktop | Visible beside hero carousel (~35% width) |

---

#### Task 4.4: Create Category Showcase Component
**File:** `apps/web/src/components/homepage/category-showcase.tsx`

**Features:**
- Dropdown mega-menu on "All Categories" button
- Grid layout with category icons
- Subcategories visible on hover/click
- **Each category links to filtered products:**
  - Category link: `/products?categoryId={categoryId}`
  - Subcategory link: `/products?categoryId={categoryId}&subcategoryId={subcategoryId}`
- "Browse All Products" link at bottom: `/products`
- Smooth animation on open/close

**Categories (from design reference):**
- Electronics (Smartphones, Laptops, Headphones, Cameras, Smart Watches)
- Fashion (Men's Clothing, Women's Clothing, Shoes, Bags, Accessories)
- Home & Living (Furniture, Kitchenware, Bedding, Decor, Lighting)
- Beauty & Personal Care
- Books & Stationery
- Sports & Outdoors
- Grocery & Food
- Baby & Kids
- Automotive

**Responsive Behavior:**
| Breakpoint | Layout |
|------------|--------|
| Mobile | Full-screen overlay menu |
| Tablet | Dropdown with 2-3 columns |
| Desktop | Large mega-menu dropdown with 3-4 columns |

---

#### Task 4.5: Create Product Card Component
**File:** `apps/web/src/components/homepage/product-card.tsx`

**Features:**
- Product image with lazy loading
- Discount badge (top-left, e.g., "-70%")
- Wishlist heart button (top-right)
- "Quick View" overlay on hover
- Platform badge (e.g., "Fetch Choice")
- Product name (2-line truncation)
- Star rating with review count
- Price with strikethrough original if on sale
- Free shipping badge (if applicable)
- "Add to Cart" and "Buy Now" buttons

**Props Interface:**
```typescript
interface ProductCardProps {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  salePrice?: number;
  rating?: number;
  reviewCount?: number;
  discountPercentage?: number;
  isFreeShipping?: boolean;
  isPlatformChoice?: boolean;
  vendorName: string;
}
```

**Responsive Behavior:**
| Breakpoint | Card Width |
|------------|------------|
| Mobile | 2 cards per row |
| Tablet | 3-4 cards per row |
| Desktop | 4-5 cards per row |

---

#### Task 4.6: Create Countdown Timer Component
**File:** `apps/web/src/components/homepage/countdown-timer.tsx`

**Features:**
- Display hours, minutes, seconds
- Real-time countdown
- Styled number boxes
- "Ends in:" label

---

#### Task 4.7: Create Featured Products Section
**File:** `apps/web/src/components/homepage/featured-products.tsx`

**Features:**
- "Today's Deals" section with countdown timer
- Horizontal scrollable product carousel
- Navigation arrows
- **"View All →" link** (top-right corner)
  - Links to `/products?onSale=true` for Today's Deals
  - Links to `/products?section=featured` for Featured Products
- Uses ProductCard component
- Section heading with link layout:
  ```
  [Today's Deals] [Ends in: 09:43:01]        [View All →]
  ```

---

#### Task 4.8: Create New Arrivals Section
**File:** `apps/web/src/components/homepage/new-arrivals.tsx`

**Features:**
- Grid of newest products
- "New Arrivals" heading
- **"View All →" link** (top-right corner)
  - Links to `/products?sortBy=createdAt&sortOrder=desc`
  - Hover effect with arrow animation
- Uses ProductCard component
- Section heading with link layout:
  ```
  [New Arrivals]                                [View All →]
  ```

---

#### Task 4.9: Create Product Filters Component
**File:** `apps/web/src/components/homepage/product-filters.tsx`

**Features:**
- Collapsible sidebar for product listing pages
- **Price Range Filter:**
  - Dual-handle range slider
  - Min/Max input fields
  - Quick price range buttons (Under ৳500, ৳500-৳2,000, ৳2,000-৳5,000, ৳5,000-৳10,000, Over ৳10,000)
- **Rating Filter:**
  - Star rating options (4★ & above, 3★ & above, 2★ & above, 1★ & above)
  - Visual star icons
- **Quick Filters:**
  - Free Shipping checkbox
  - In Stock checkbox
  - On Sale checkbox
- Clear all filters button
- Apply filters button (mobile)

**Props Interface:**
```typescript
interface ProductFiltersProps {
  onFilterChange: (filters: FilterState) => void;
  initialFilters?: FilterState;
  isOpen?: boolean;
  onClose?: () => void;
}

interface FilterState {
  priceMin?: number;
  priceMax?: number;
  rating?: number;
  freeShipping?: boolean;
  inStock?: boolean;
  onSale?: boolean;
}
```

**Responsive Behavior:**
| Breakpoint | Behavior |
|------------|----------|
| Mobile (<640px) | Full-screen slide-out drawer with overlay |
| Tablet (640-1024px) | Collapsible sidebar, can be toggled |
| Desktop (>1024px) | Fixed sidebar (~250px width) |

---

#### Task 4.10: Create Footer Component
**File:** `apps/web/src/components/homepage/footer.tsx`

**Features:**
- **Company Info Section:**
  - Logo and tagline
  - Brief description
  - Social media links (Facebook, Instagram, Twitter, LinkedIn)
- **Quick Links:**
  - About Us
  - Contact Us
  - Careers
  - Press
- **Customer Service:**
  - Help Center
  - Returns & Refunds
  - Shipping Info
  - Track Order
  - FAQs
- **For Vendors:**
  - Sell on GhorBazar
  - Vendor Dashboard
  - Vendor Policies
  - Success Stories
- **Legal:**
  - Terms & Conditions
  - Privacy Policy
  - Cookie Policy
- **Newsletter Subscription:**
  - Email input field
  - Subscribe button
  - "Get exclusive deals" text
- **Payment Methods:**
  - bKash logo
  - Cash on Delivery icon
- **App Download (Future):**
  - App Store badge placeholder
  - Play Store badge placeholder
- **Copyright:**
  - © 2026 GhorBazar. All rights reserved.
  - Made with ❤️ in Bangladesh

**Responsive Behavior:**
| Breakpoint | Layout |
|------------|--------|
| Mobile (<640px) | Single column, collapsible sections |
| Tablet (640-1024px) | 2-3 column grid |
| Desktop (>1024px) | Full 4-5 column layout |

---

#### Task 4.11: Create Sort Options Component
**File:** `apps/web/src/components/homepage/sort-options.tsx`

**Features:**
- Dropdown for sorting products
- **Sort Options:**
  - Relevance (default)
  - Price: Low to High
  - Price: High to Low
  - Newest First
  - Popularity (most viewed)
  - Top Rated
- Selected sort indicator
- Responsive design

**Props Interface:**
```typescript
interface SortOptionsProps {
  value: string;
  onChange: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
}
```

---

#### Task 4.12: Create Products Grid Component
**File:** `apps/web/src/components/homepage/products-grid.tsx`

**Features:**
- Reusable grid layout for product listings
- Responsive grid (2/3/4/5 columns)
- Loading skeleton states
- Empty state with illustration
- Uses ProductCard component
- Grid/List view toggle option

**Props Interface:**
```typescript
interface ProductsGridProps {
  products: Product[];
  isLoading?: boolean;
  viewMode?: 'grid' | 'list';
  columns?: { mobile: number; tablet: number; desktop: number };
}
```

---

#### Task 4.13: Create Pagination Component
**File:** `apps/web/src/components/homepage/pagination.tsx`

**Features:**
- Page number buttons (max 7 visible)
- Previous/Next buttons
- First/Last page buttons
- Current page indicator
- Ellipsis for skipped pages
- "Showing X-Y of Z products" label
- Items per page selector (20, 40, 60, 100)
- Keyboard navigation (Arrow keys)
- URL query param sync

**Props Interface:**
```typescript
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  isLoading?: boolean;
}
```

**Pagination Logic:**
```
Example with currentPage=5, totalPages=10:
[First] [<] [3] [4] [5] [6] [7] ... [10] [>] [Last]

Example with currentPage=1, totalPages=3:
[1] [2] [3] [>]

Example with currentPage=8, totalPages=15:
[First] [<] [1] ... [6] [7] [8] [9] [10] ... [15] [>] [Last]
```

**Responsive Behavior:**
| Breakpoint | Visible Pages |
|------------|---------------|
| Mobile (<640px) | 3 page numbers + controls |
| Tablet (640-1024px) | 5 page numbers + controls |
| Desktop (>1024px) | 7 page numbers + controls |

**Important: NO INFINITE SCROLL**
- Always use pagination for product listings
- Prevents performance issues with large datasets
- Better UX for browsing and navigation
- SEO-friendly with page URLs
- User can bookmark specific pages

---

#### Task 4.14: Create All Products Component
**File:** `apps/web/src/components/homepage/all-products.tsx`

**Features:**
- Full product listing page layout
- Combines ProductFilters + ProductsGrid + Pagination
- Breadcrumb navigation
- Active filters display with remove option
- Results count ("Showing 1,234 products")
- Filter toggle button (mobile)
- Sort dropdown integration
- Grid/List view toggle
- Scroll to top on page change

**Layout Structure:**
```
Desktop:
┌────────────────────────────────────────────┐
│ Home > Products                            │
│ ┌─────────┬──────────────────────────────┐ │
│ │ Filters │ Sort: [Dropdown▼] [Grid/List]│ │
│ │         │ Showing 1,234 products       │ │
│ │ Price   ├──────────────────────────────┤ │
│ │ [slider]│ [Product] [Product] [Product]│ │
│ │         │ [Product] [Product] [Product]│ │
│ │ Rating  │ [Product] [Product] [Product]│ │
│ │ ★★★★+  │                              │ │
│ │         ├──────────────────────────────┤ │
│ │ Quick   │  [< 1 2 3 4 5 ... 62 >]      │ │
│ │ ☑ Free  │  Showing 1-20 of 1,234       │ │
│ └─────────┴──────────────────────────────┘ │
└────────────────────────────────────────────┘

Mobile:
┌────────────────────────────────┐
│ ← Products                     │
│ [Filter] Sort: [Dropdown▼]     │
│ 1,234 products                 │
├────────────────────────────────┤
│ [Product] [Product]            │
│ [Product] [Product]            │
│ [Product] [Product]            │
├────────────────────────────────┤
│  [< 1 2 3 4 5 >]               │
└────────────────────────────────┘
```

---

#### Task 4.15: Create Barrel Export
**File:** `apps/web/src/components/homepage/index.ts`

- [ ] Export all homepage components

---

### Phase 5: Routes Integration

#### Task 5.1: Update Homepage Route
**File:** `apps/web/src/routes/index.tsx`

**Layout Structure:**
```
┌─────────────────────────────────────────────────────┐
│                    Header                           │
│  [Logo] [All Products] [Search Bar.......] [Icons]  │
├─────────────────────────────────────────────────────┤
│ [All Categories ▼] | Shop by category               │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────────────────┐  ┌─────────────────┐  │
│  │                          │  │  Flash Sale     │  │
│  │     Hero Carousel        │  │  Up to 50% OFF  │  │
│  │    (Auto-rotating)       │  ├─────────────────┤  │
│  │                          │  │  Trending Now   │  │
│  │  [< Prev]     [Next >]   │  │  Popular Items  │  │
│  └──────────────────────────┘  └─────────────────┘  │
│                                                     │
├─────────────────────────────────────────────────────┤
│  Today's Deals  Ends in: [09:43:01]      View All → │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐           │
│  │ -70%│ │ -70%│ │ -70%│ │ -70%│ │ -70%│   [→]     │
│  │     │ │     │ │     │ │     │ │     │           │
│  │ $XX │ │ $XX │ │ $XX │ │ $XX │ │ $XX │           │
│  └─────┘ └─────┘ └─────┘ └─────┘ └─────┘           │
│                                                     │
├─────────────────────────────────────────────────────┤
│  Featured Products                        View All →│
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐                   │
│  │     │ │     │ │     │ │     │                   │
│  └─────┘ └─────┘ └─────┘ └─────┘                   │
│                                                     │
├─────────────────────────────────────────────────────┤
│  New Arrivals                             View All →│
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐                   │
│  │     │ │     │ │     │ │     │                   │
│  └─────┘ └─────┘ └─────┘ └─────┘                   │
│                                                     │
├─────────────────────────────────────────────────────┤
│                     Footer                          │
│  ┌──────────┬──────────┬──────────┬──────────────┐  │
│  │ Company  │ Customer │ Vendors  │ Newsletter   │  │
│  │ About    │ Help     │ Sell     │ [Email...  ] │  │
│  │ Contact  │ Returns  │ Dashboard│ [Subscribe]  │  │
│  │ Careers  │ Shipping │ Policies │              │  │
│  └──────────┴──────────┴──────────┴──────────────┘  │
│  ┌────────────────────────────────────────────────┐ │
│  │ Payment: [bKash] [COD]  │  Social: [f][t][i]   │ │
│  │      © 2026 GhorBazar. All rights reserved.   │ │
│  └────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

**Implementation:**
- [ ] Remove existing placeholder content
- [ ] Integrate all homepage components
- [ ] Add footer to layout
- [ ] Use TanStack Query for data fetching
- [ ] Loading skeletons for each section
- [ ] Error handling with fallback UI

---

#### Task 5.2: Create All Products Route
**File:** `apps/web/src/routes/products/index.tsx`

**Features:**
- Dedicated route for /products page
- Integrated with AllProducts component
- URL query params for filters and pagination:
  - `/products?page=2&sort=price_asc&category=electronics`
  - `/products?priceMin=500&priceMax=5000&rating=4`
  - `/products?search=cement&page=1`
- Sync URL with filter/pagination state
- Browser back/forward navigation support
- Meta tags for SEO (title, description)
- Open Graph tags for social sharing

**Route Implementation:**
```typescript
export const Route = createFileRoute('/products/')({
  component: ProductsPage,
  validateSearch: (search) => {
    return {
      page: Number(search?.page) || 1,
      limit: Number(search?.limit) || 20,
      sortBy: search?.sortBy || 'createdAt',
      sortOrder: search?.sortOrder || 'desc',
      categoryId: search?.categoryId,
      priceMin: search?.priceMin ? Number(search.priceMin) : undefined,
      priceMax: search?.priceMax ? Number(search.priceMax) : undefined,
      rating: search?.rating ? Number(search.rating) : undefined,
      inStock: search?.inStock === 'true',
      onSale: search?.onSale === 'true',
      search: search?.search || '',
    };
  },
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ deps: { search } }) => {
    // Prefetch products data
    return await queryClient.ensureQueryData(
      orpc.homepage.getAllProducts.queryOptions(search)
    );
  },
});
```

**Acceptance Criteria:**
- [ ] URL params properly synchronized
- [ ] Filters persist on page reload
- [ ] Back button works correctly
- [ ] Pagination changes update URL
- [ ] Loading states handled
- [ ] SEO meta tags implemented

---

### Phase 6: Styling & Responsiveness

#### Task 6.1: Mobile Optimization (< 640px)
- [ ] Full-width hero carousel
- [ ] Hidden side banners (or stacked below)
- [ ] 2-column product grid
- [ ] Touch-friendly interactions
- [ ] Hamburger menu for categories
- [ ] Sticky search bar
- [ ] Filter drawer (slide-out from left)
- [ ] Single-column footer with collapsible sections
- [ ] Compact pagination (3 page numbers)
- [ ] Items per page selector in dropdown
- [ ] Floating "Filter" button for All Products page

#### Task 6.2: Tablet Optimization (640px - 1024px)
- [ ] Hero carousel with side banners below
- [ ] 3-4 column product grid
- [ ] Collapsible category menu
- [ ] Optimized touch targets
- [ ] Toggleable filter sidebar
- [ ] 2-3 column footer grid
- [ ] Standard pagination (5 page numbers)
- [ ] Grid/List view toggle visible

#### Task 6.3: Desktop Optimization (> 1024px)
- [ ] Side-by-side hero + banners layout
- [ ] 4-5 column product grid
- [ ] Mega-menu for categories
- [ ] Hover effects enabled
- [ ] Fixed filter sidebar (250px width)
- [ ] Full 4-5 column footer layout
- [ ] Full pagination (7 page numbers)
- [ ] Keyboard navigation for pagination
- [ ] Sticky filters on scroll

---

### Phase 7: Testing & Validation

#### Task 7.1: Component Testing
- [ ] Unit tests for countdown timer logic
- [ ] Carousel navigation tests
- [ ] Product card rendering tests
- [ ] Filter state management tests
- [ ] Footer link validation
- [ ] Pagination navigation tests
- [ ] Sort options functionality tests
- [ ] URL query param synchronization tests

#### Task 7.2: Integration Testing
- [ ] API endpoint testing
- [ ] Data fetching with loading states
- [ ] Error boundary testing
- [ ] Pagination with filters integration
- [ ] URL state persistence on navigation
- [ ] Back/forward browser navigation

#### Task 7.3: Responsive Testing
- [ ] Chrome DevTools device simulation
- [ ] Real device testing (if available)
- [ ] Cross-browser testing (Chrome, Firefox, Safari)

---

## 📊 Technical Specifications

### Image Storage (Supabase Storage)

**Bucket Structure:**
```
banners/
├── hero/
│   └── {banner_id}.webp
└── side/
    └── {banner_id}.webp

categories/
└── icons/
    └── {category_slug}.svg

products/
└── {product_id}/
    ├── thumbnail.webp
    └── images/
        └── {image_id}.webp
```

**Image Optimization:**
- Use WebP format for banners and products
- SVG for category icons
- Responsive srcset for different screen sizes
- Lazy loading with blur placeholders

---

### API Response Types

```typescript
// Banner
interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  linkText: string | null;
  position: 'hero' | 'side_top' | 'side_bottom';
}

// Category (for showcase)
interface CategoryShowcase {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  image: string | null;
  subcategories: {
    id: string;
    name: string;
    slug: string;
  }[];
}

// Featured Product
interface FeaturedProduct {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl: string;
  price: number;
  salePrice: number | null;
  discountPercentage: number | null;
  dealEndsAt: Date | null;
  vendorName: string;
  rating: number | null;
  reviewCount: number;
  isFreeShipping: boolean;
}
```

---

## 📅 Estimated Timeline

| Phase | Tasks | Duration |
|-------|-------|----------|
| Phase 1 | Database Schema | 2-3 hours |
| Phase 2 | DB Functions (with pagination) | 2-3 hours |
| Phase 3 | API Layer (with pagination) | 3-4 hours |
| Phase 4 | UI Components (11 total) | 8-10 hours |
| Phase 5 | Routes Integration | 3-4 hours |
| Phase 6 | Responsive Polish | 3-4 hours |
| Phase 7 | Testing | 2-3 hours |
| Phase 8 | Navigation Links | 1-2 hours |
| **Total** | | **24-33 hours** |

---

---

### Phase 8: Navigation Links

#### Task 8.1: Update Header Component
**File:** `apps/web/src/components/header.tsx`

**Add Navigation:**
- [ ] Add "Products" or "Shop" link in header navigation
- [ ] Link should route to `/products`
- [ ] Highlight active state when on products page
- [ ] Responsive: Show in mobile hamburger menu

**Desktop Header Layout:**
```
[Logo] [Products] [Categories ▼] [Search Bar] [Wishlist] [Cart] [Account]
```

**Mobile Header Layout:**
```
[☰] [Logo]                    [🔍] [❤] [🛒] [👤]
Menu:
├─ Home
├─ Products (All)
├─ Categories
├─ Deals
└─ Account
```

---

#### Task 8.2: Add "View All" Links to Homepage Sections

**Featured Products Section:**
- [ ] Add "View All →" link in section header
- [ ] Link to `/products?section=featured`
- [ ] Visible on hover/always visible

**New Arrivals Section:**
- [ ] Add "View All →" link in section header
- [ ] Link to `/products?sortBy=createdAt&sortOrder=desc`
- [ ] Visible on hover/always visible

**Today's Deals Section:**
- [ ] Add "View All →" link in section header
- [ ] Link to `/products?onSale=true`
- [ ] Visible on hover/always visible

**Category Showcase:**
- [ ] Each category card links to `/products?categoryId={id}`
- [ ] Subcategory links to `/products?categoryId={id}&subcategoryId={subId}`
- [ ] "Browse All Categories" link to `/products`

---

#### Task 8.3: Add Call-to-Action Buttons

**Hero Carousel Banners:**
- [ ] Each banner can have CTA button
- [ ] "Shop Now" button links to banner's link_url or `/products`
- [ ] Button styling matches design system

**Side Banners:**
- [ ] "Shop Now →" button on Flash Sale banner
- [ ] Link to `/products?onSale=true`
- [ ] "View Collection →" button on Trending banner
- [ ] Link to `/products?section=popular`

---

## 🔗 Dependencies

### Required Packages (Already Installed)
- `embla-carousel-react` - For hero carousel
- `lucide-react` - For icons
- `framer-motion` - For animations
- `@tanstack/react-query` - For data fetching

### Design System References
- Follow color tokens from `docs/Design-System.md`
- Use existing UI components from `apps/web/src/components/ui/`
- Maintain WCAG AA accessibility compliance

---

## ⚠️ Risk Considerations

1. **Image Loading Performance**: Implement lazy loading and optimize image sizes
2. **Carousel Accessibility**: Ensure keyboard navigation and screen reader support
3. **Empty States**: Handle cases where no banners/products exist
4. **API Latency**: Use loading skeletons to improve perceived performance

---

## 📌 Notes

- All database tables use RLS (Row Level Security) enabled by default
- Banner/Featured product management will be part of Admin Dashboard (Epic 6)
- For initial testing, seed data will be required (can be added via migration)
- The homepage should work for both authenticated and unauthenticated users

---

## ✨ Success Criteria

1. Homepage loads within 2 seconds on 3G connection
2. All sections display correctly on mobile, tablet, and desktop
3. Carousel auto-plays and is accessible via keyboard
4. Products display with proper pricing and badges
5. Category mega-menu works smoothly
6. No layout shifts during loading
7. All interactive elements are touch-friendly on mobile
8. **All "View All" links navigate to /products with correct filters**
9. **"Products" link visible in header on all pages**
10. **Category cards and subcategories link to filtered product pages**
11. **Banner CTA buttons link to appropriate product pages**
