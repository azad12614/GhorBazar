# GhorBazar: Construction Materials Marketplace

## Product Requirements Document

---

### Project Information

| **Attribute**    | **Details**                                |
| ---------------- | ------------------------------------------ |
| Document Version | 4.3                                        |
| Created          | January 2026                               |
| Last Updated     | February 16, 2026                          |
| Authors          | Team Optima Ratio (Rakib and Azad)         |
| Team Composition | 2 Junior Developers                        |
| Project Nature   | Learning Project + Portfolio Demonstration |
| Project Type     | Full-Stack E-commerce Marketplace          |
| Domain           | Construction Materials                     |
| Target Market    | Bangladesh                                 |
| Current Status   | **Phase 1 (MVP) - Complete**               |

---

### Current Phase Status

**Phase 1: MVP - ✅ 100% COMPLETE!**

| Epic # | Epic Name                | Status      | Progress | Notes                                                 |
| ------ | ------------------------ | ----------- | -------- | ----------------------------------------------------- |
| 1      | User Management          | ✅ Complete | 100%     | All authentication & profiles working                 |
| 2      | Product Catalog          | ✅ Complete | 100%     | Vendor & admin product management done                |
| 3      | Shopping Cart & Checkout | ✅ Complete | 100%     | Full purchase flow with UX improvements               |
| 4      | Payment Integration      | ✅ Complete | 100%     | COD + bKash/Nagad manual verification                 |
| 5      | Order Management         | ✅ Complete | 100%     | Full order lifecycle for all user types               |
| 6      | Admin Dashboard          | ✅ Complete | 100%     | Platform metrics, user/vendor/order/payout management |
| 7      | Wishlist & Favorites     | ✅ Complete | 100%     | Save products, view/manage wishlist                   |

**Additional Completed:**

- ✅ SEO Meta Tags (Homepage, Products, Cart, Checkout with Open Graph/Twitter Cards)
- ✅ Quantity Input Clamping (Cart & Product Pages)
- ✅ Address Form Improvements (Optional labels, phone editing, auto-refresh)
- ✅ Simplified Payment Flow (Transaction ID only, duplicate prevention)

**🎉 Achievement: Full MVP Delivered by 2 Junior Developers!**

**Next Phase - High Priority Items:**

1. **Discount Coupon System** (Epic 11 - High demand for marketing)
2. **Delivery OTP Verification** (Security & fraud prevention)
3. **Advanced Search** (Fuzzy search, autocomplete, filters)
4. **Product Tags & Trending** (Better product discovery)

---

## Table of Contents

### 1. Executive Summary

- 1.1 Problem Statement
- 1.2 Proposed Solution
- 1.3 Value Proposition
- 1.4 Project Scope by Phase

### 2. Product Vision and Goals

- 2.1 Vision Statement
- 2.2 Project Goals
- 2.3 Product Principles

### 3. Target Audience

- 3.1 Primary User Segments
- 3.2 User Personas

### 4. Development Phases Overview

- 4.1 Sprint Point Reference Scale (Updated: 1-10)
- 4.2 Phase Summary
- 4.3 Complete Feature Map (19 Epics)

### 5. Phase 1: MVP (Critical)

- Epic 1: User Management System (26 points)
- Epic 2: Product Catalog & Management (21 points)
- Epic 3: Shopping Cart & Checkout (13 points)
- Epic 4: Payment Integration (10 points)
- Epic 5: Order Management (23 points)
- Epic 6: Admin Dashboard (21 points)
- Epic 7: Wishlist & Favorites (3 points)

### 6. Phase 2: High Priority

- Epic 8: Vendor Trust & Certification (8 points)
- Epic 9: Review & Rating System (8 points)
- Epic 10: Communication & Notifications (8 points)
- Epic 11: Promotional Tools (5 points)
- Epic 12: Vendor Analytics Dashboard (5 points)

### 7. Phase 3: Differentiating Features

- Epic 13: Construction Calculators (5 points)
- Epic 14: Price Comparison Engine (5 points)
- Epic 15: Bulk Order & RFQ System (8 points)

### 8. Phase 4: Advanced Features

- Epic 16: Professional Services Marketplace (8 points)
- Epic 17: Equipment Rental System (8 points)
- Epic 18: Rewards & Loyalty Program (8 points)
- Epic 19: Vendor Subscription System (5 points)

### 9. Non-Functional Requirements

- 9.1 Performance Requirements
- 9.2 Security Requirements
- 9.3 Compatibility Requirements
- 9.4 Localization

### 10. Success Metrics

- 10.1 Project Success Metrics (Learning Goals)
- 10.2 Portfolio Value Metrics
- 10.3 Product Success Metrics (If Launched)

### 11. Risk Assessment

- 11.1 Risk Matrix
- 11.2 Risk Details and Contingencies

### 12. Dependencies and Assumptions

- 12.1 External Dependencies
- 12.2 Assumptions

### 13. Glossary

---

## 1. Executive Summary

### 1.1 Problem Statement

The construction materials market in Bangladesh faces significant challenges that create friction for both buyers and sellers:

| Challenge             | Description                                                                      |
| --------------------- | -------------------------------------------------------------------------------- |
| **Fragmented Market** | Buyers struggle to find reliable vendors for quality construction materials      |
| **Price Opacity**     | No standardized pricing; buyers often overpay due to lack of comparison options  |
| **Trust Issues**      | Difficulty verifying vendor authenticity and product quality                     |
| **Limited Access**    | Rural and semi-urban areas have limited access to diverse construction materials |

### 1.2 Proposed Solution

GhorBazar is an e-commerce platform connecting buyers with verified vendors for construction materials. The platform features price comparison, intelligent tools for material estimation, and professional services—all unified in a single marketplace.

### 1.3 Value Proposition

**For Buyers:**

- One-stop shop for construction materials with price comparison across multiple sellers
- Verified vendors with trust badges ensuring reliability
- Construction calculators for accurate material estimation
- Access to professional services for complete project support

**For Vendors:**

- Access to a broader customer base beyond physical store limitations
- Digital storefront with minimal setup and maintenance
- Order management and analytics dashboard for business insights
- Trust building through verification badges and customer reviews

### 1.4 Project Scope by Phase

| Phase       | Focus              | Key Deliverables                                                                                                                           |
| ----------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Phase 1** | MVP                | Multi-vendor marketplace, authentication, product catalog, cart/checkout, payment integration, order management, admin dashboard, wishlist |
| **Phase 2** | Trust & Engagement | Communication & notifications, vendor certification, reviews/ratings, promotional tools, vendor analytics                                  |
| **Phase 3** | Differentiation    | Construction calculators, price comparison engine, bulk order/RFQ system                                                                   |
| **Phase 4** | Expansion          | Professional services marketplace, equipment rental, loyalty program, vendor subscriptions                                                 |

---

## 2. Product Vision and Goals

### 2.1 Vision Statement

> _"To become the trusted digital platform for construction materials in Bangladesh, empowering homeowners and builders to construct their dreams with transparency and ease."_

### 2.2 Project Goals

**Learning Objectives:**

- Build a complete, production-ready e-commerce platform
- Gain hands-on experience with full-stack development
- Create a portfolio-worthy project demonstrating real-world skills
- Practice agile methodologies and collaborative development

**Product Objectives:**

- Create a functional multi-vendor marketplace for construction materials
- Enable vendors to list and manage their products easily
- Provide buyers with a seamless shopping experience
- Implement construction-specific features that differentiate from generic marketplaces

### 2.3 Product Principles

| Principle        | Description                                                    |
| ---------------- | -------------------------------------------------------------- |
| **Simplicity**   | Focus on core features that work well before adding complexity |
| **User-Centric** | Intuitive UX for both buyers and vendors                       |
| **Reliability**  | Stable, bug-free core functionality                            |
| **Scalability**  | Architecture that supports future growth                       |

---

## 3. Target Audience

### 3.1 Primary User Segments

| Segment                   | Profile                     | Primary Need                     | Pain Point                                            |
| ------------------------- | --------------------------- | -------------------------------- | ----------------------------------------------------- |
| **Individual Homeowners** | Age 28-55, urban/semi-urban | Quality materials at fair prices | Uncertainty about vendor reliability and fair pricing |
| **Small Contractors**     | 2-10 employees              | Reliable supply, bulk pricing    | Cash flow constraints, inconsistent pricing           |
| **Vendors/Shop Owners**   | Small to medium businesses  | Reach customers beyond locality  | Limited to walk-in customers only                     |

### 3.2 User Personas

**Persona 1: Rafiq Ahmed (Homeowner)**

| Attribute      | Details                                                  |
| -------------- | -------------------------------------------------------- |
| **Age**        | 42                                                       |
| **Occupation** | Bank Manager                                             |
| **Goal**       | Building his first home                                  |
| **Challenge**  | No construction experience, worried about pricing        |
| **Quote**      | _"I want to compare prices and know I'm paying fairly."_ |

**Persona 2: Kamal Hossain (Contractor)**

| Attribute      | Details                                                        |
| -------------- | -------------------------------------------------------------- |
| **Age**        | 38                                                             |
| **Occupation** | Small contractor (5 workers)                                   |
| **Goal**       | Better material prices to improve margins                      |
| **Challenge**  | Cannot negotiate factory prices due to small volume            |
| **Quote**      | _"If I could get bulk prices, I could take on more projects."_ |

**Persona 3: Nasreen Begum (Vendor)**

| Attribute      | Details                                                      |
| -------------- | ------------------------------------------------------------ |
| **Age**        | 45                                                           |
| **Occupation** | Hardware shop owner                                          |
| **Goal**       | Sell products to more customers                              |
| **Challenge**  | Limited digital presence                                     |
| **Quote**      | _"I have good products but only locals know about my shop."_ |

---

## 4. Development Phases Overview

### 4.1 Sprint Point Reference Scale (Fibonacci: 1, 2, 3, 5, 8)

| Points | Criteria            | Description                                                                                    |
| :----: | ------------------- | ---------------------------------------------------------------------------------------------- |
| **1**  | Trivial             | Very simple task, minimal time required, no dependencies                                       |
| **2**  | Simple & Clear      | Well-defined task, no dependencies, straightforward implementation                             |
| **3**  | Moderate Complexity | Clear requirements but requires time and some research/coordination                            |
| **5**  | Complex             | Multiple dependencies, requires collaboration, or significant research                         |
| **8**  | Very Complex        | High complexity, involves multiple components, extensive coordination, or technical challenges |

**Note:** This project uses the Fibonacci sequence (1, 2, 3, 5, 8) for sprint point estimation. These are the only valid values.

### 4.2 Phase Summary

| Phase     | Priority       | Epics  | Sprint Points | Estimated Duration |
| --------- | -------------- | :----: | :-----------: | :----------------: |
| Phase 1   | P0 - Must Have |   7    |      117      |    6-8 sprints     |
| Phase 2   | P1 - High      |   5    |      34       |    2-3 sprints     |
| Phase 3   | P2 - Medium    |   3    |      18       |    1-2 sprints     |
| Phase 4   | P3 - Future    |   4    |      29       |    2-3 sprints     |
| **Total** | —              | **19** |    **198**    | **11-16 sprints**  |

_Based on 2-person junior developer team velocity of 18-22 points per 2-week sprint using Fibonacci scale (1, 2, 3, 5, 8)_

### 4.3 Complete Feature Map (19 Epics)

```
PHASE 1: MVP (Critical) - 7 Epics (117 points)
├── Epic 1: User Management System (26 points)
├── Epic 2: Product Catalog & Management (21 points)
├── Epic 3: Shopping Cart & Checkout (13 points)
├── Epic 4: Payment Integration (10 points)
├── Epic 5: Order Management (23 points)
├── Epic 6: Admin Dashboard (21 points)
└── Epic 7: Wishlist & Favorites (3 points)

PHASE 2: High Priority - 5 Epics (34 points)
├── Epic 8: Vendor Trust & Certification (8 points)
├── Epic 9: Review & Rating System (8 points)
├── Epic 10: Communication & Notifications (8 points)
├── Epic 11: Promotional Tools (5 points)
└── Epic 12: Vendor Analytics Dashboard (5 points)

PHASE 3: Differentiating Features - 3 Epics (18 points)
├── Epic 13: Construction Calculators (5 points)
├── Epic 14: Price Comparison Engine (5 points)
└── Epic 15: Bulk Order & RFQ System (8 points)

PHASE 4: Advanced Features - 4 Epics (29 points)
├── Epic 16: Professional Services Marketplace (8 points)
├── Epic 17: Equipment Rental System (8 points)
├── Epic 18: Rewards & Loyalty Program (8 points)
└── Epic 19: Vendor Subscription System (5 points)
```

---

## 5. Phase 1: MVP (Critical)

**Total Sprint Points: 117**

---

### Epic 1: User Management System (26 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic establishes the authentication and authorization foundation for the entire platform. It encompasses buyer registration, login, and profile management, as well as vendor authentication and dashboard setup. The system implements role-based access control (Buyer, Vendor, Admin) and ensures secure session management. This is the critical first step that enables all other platform functionality—without user management, no other features can operate. The epic includes OAuth integration for social logins, password recovery flows, and the vendor onboarding process with document verification workflow. |
| **Business Value** | Foundation for all platform interactions; enables user tracking, personalization, and security                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Dependencies**   | None (foundational epic)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Total Points**   | **26**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

#### User Stories

**US-1.1: Buyer Authentication** `5 points` ✅ **COMPLETED**

| Attribute | Details                                                       |
| --------- | ------------------------------------------------------------- |
| As a      | Buyer                                                         |
| I want to | Register and login to the platform                            |
| So that   | I can create an account, access my orders, and start shopping |

**Acceptance Criteria:**

- ✅ User can register with email address
- ✅ Password validation (minimum 8 characters, zod validation)
- ✅ Terms acceptance required before registration
- ✅ Login with email and password
- ✅ Social login integration (Google OAuth)
- ✅ "Remember me" functionality for persistent sessions
- ✅ Forgot password flow with email reset link
- ✅ Basic session management with secure token handling
- ✅ Redirect to homepage on successful authentication

**Extra Implementations (Beyond Original PRD):**

- ✅ Field-level validation with real-time error display on all form inputs
- ✅ Advanced password strength requirements (uppercase, lowercase, number, special character)
- ✅ Dual-mode signup form with buyer/vendor toggle for unified registration experience
- ✅ Email verification system using OTP (6-digit code)
- ✅ OTP-based password reset flow with 10-minute expiration
- ✅ Modern toast notifications using Sonner library
- ✅ Responsive form design with TailwindCSS v4
- ✅ Email validation with onChange/onBlur triggers
- ✅ Name length validation with clear error messages
- ✅ Rate limiting on OTP endpoints (5 attempts per 15 minutes)
- ✅ OTP verification UI with dedicated pages (/verify-email, /forgot-password, /reset-password)
- ✅ Resend OTP functionality with 60-second countdown timer
- ✅ Gmail SMTP integration for transactional emails

**Phase 2 Enhancement:** Additional authentication methods (Magic Link, Passkey, Phone OTP) will be added in US-1.6.

---

**US-1.2: Vendor Authentication** `5 points` ✅ **COMPLETED**

| Attribute | Details                                          |
| --------- | ------------------------------------------------ |
| As a      | Vendor                                           |
| I want to | Register and authenticate my business account    |
| So that   | I can access the vendor portal and start selling |

**Acceptance Criteria:**

- ✅ Vendor registration with email
- ✅ Use Google auth for social login
- ✅ Basic business information capture (business name, contact)
- ✅ Secure login with email and password
- ✅ Session management for vendor accounts
- ✅ Role-based redirection to vendor dashboard
- ✅ Password recovery flow for vendors

**Extra Implementations (Beyond Original PRD):**

- ✅ Vendor-specific signup flow with business details (business name, phone number)
- ✅ Automatic role assignment to "vendor" upon registration
- ✅ Vendor profile creation on registration with verification status tracking
- ✅ Default verification status set to "pending" for admin approval workflow
- ✅ Post-OAuth onboarding completion flow for vendors who sign up via Google
- ✅ Role-based authentication guards preventing unauthorized access
- ✅ Protected vendor-only routes (/vendor/dashboard, /vendor/onboarding)
- ✅ Business phone number validation (Bangladesh format: 01[3-9]\d{8})
- ✅ Vendor dashboard route with basic profile display
- ✅ Email verification integration for vendor accounts

---

**US-1.3: Buyer Profile Management** `5 points` ✅ **COMPLETED**

| Attribute | Details                                                |
| --------- | ------------------------------------------------------ |
| As a      | Buyer                                                  |
| I want to | Manage my profile information                          |
| So that   | My details are up to date for orders and communication |

**Acceptance Criteria:**

- ✅ Edit profile information except email address
- ✅ Manage delivery addresses (add, edit, delete, set default)
- ✅ Change password functionality with current password verification
- ✅ View account creation date and last login
- ✅ Profile picture upload (optional)

**Extra Implementations (Beyond Original PRD):**

- ✅ Bangladesh-specific phone number validation (01[3-9]\d{8})
- ✅ Date of birth field with date picker component
- ✅ Multiple address support with automatic default flag handling
- ✅ Address labels (Home, Office, Other) for better organization
- ✅ Postal code validation (4-digit Bangladesh postal codes)
- ✅ Profile picture URL validation (data URI or HTTPS only)
- ✅ Settings page with tabbed interface (Profile, Addresses, Password)
- ✅ Address management modal with comprehensive form validation
- ✅ Automatic default address assignment when adding first address
- ✅ Full CRUD operations on addresses via API (create, read, update, delete)
- ✅ Real-time form validation with error messages
- ✅ Toast notifications for all operations (success/error feedback)

---

**US-1.4: Vendor Dashboard** `8 points` ✅ **COMPLETED**

| Attribute | Details                                                |
| --------- | ------------------------------------------------------ |
| As a      | Vendor                                                 |
| I want to | Access a comprehensive dashboard for my business       |
| So that   | I can manage my shop, products, and orders efficiently |

**Acceptance Criteria:**

- ✅ Multi-step vendor profile completion: Basic info → Business info → Documents upload
- ✅ Document uploads: Trade license, NID (National ID)
- ✅ Submission workflow for admin approval
- ✅ Pending status displayed until approved
- ✅ Dashboard overview with key metrics (orders, revenue, products)
- ✅ Quick access "Add Product" button prominently displayed
- ✅ Contact information management
- ✅ Products list view with quick actions
- ✅ Order summary widget

**Extra Implementations (Beyond Original PRD):**

- ✅ Multi-step onboarding wizard with visual step indicators and navigation
- ✅ File upload component with base64 encoding and Supabase Storage integration
- ✅ Document upload API endpoints (upload, get, update, delete) with full CRUD operations
- ✅ Vendor document database functions with verification status tracking
- ✅ Comprehensive verification status banners (pending, approved, rejected) with contextual messaging
- ✅ Metrics dashboard with 4 key cards (Products, Orders, Revenue, Pending Orders)
- ✅ Quick action buttons for Add Product, View Orders, View Analytics with disabled states
- ✅ Document verification status display with visual indicators and color coding
- ✅ Business profile summary card with all contact details and verification badge
- ✅ Responsive design for mobile, tablet, and desktop
- ✅ Integration with document verification workflow (pending → approved/rejected)
- ✅ Optional document upload (can skip documents step and upload later from dashboard)
- ✅ Document type support: Trade License, NID, Tax Certificate (extensible for future types)
- ✅ Document number tracking for each uploaded document
- ✅ Card-based UI with shadcn/ui components for consistency
- ✅ Tips and help text throughout onboarding process
- ✅ Supabase Storage bucket integration for secure document storage
- ✅ Manual admin approval workflow (documents remain pending until admin approves)

---

**US-1.5: Admin Authentication & Management** `3 points` ✅ **COMPLETED**

| Attribute | Details                                                             |
| --------- | ------------------------------------------------------------------- |
| As an     | Admin                                                               |
| I want to | Manage admin access through request/approval workflow               |
| So that   | Platform administration is secure and controlled by the first admin |

**Acceptance Criteria:**

- ✅ **First/Main Admin**: Admin account created directly in database
- ✅ **Admin Request System**: Regular users can request to become admin
- ✅ **Request Form**: User submits reason/justification for admin access request (min 20 chars, max 500 chars)
- ✅ **Request State Tracking**: Requests have status (pending, approved, rejected)
- ✅ **Request Uniqueness**: Users cannot submit duplicate requests
- ✅ **Admin Approval Workflow**: Admins review and approve/reject requests
- ✅ **Unified Admin Dashboard**: All admins access the same dashboard (no role differentiation)
- ✅ **Multiple Admin Support**: System supports multiple admin accounts after approval
- ✅ **Admin Role Enforcement**: Auth guard protects all admin routes (both frontend and API)
- ✅ **Admin Activity Logging**: All admin actions logged in table (audit trail)
- ✅ **No 2FA Required**: Since admins are approved by first admin, no OTP/2FA verification needed

**Extra Implementations (Beyond Original PRD):**

- ✅ Security: Admin request uniqueness enforced, all admin actions logged
- ✅ First admin account exists in database

---

**US-1.6: Enhanced Authentication Methods** `8 points` ⚠️ **PLANNED (Phase 2)**

| Attribute | Details                                                 |
| --------- | ------------------------------------------------------- |
| As a      | Buyer / Vendor                                          |
| I want to | Use modern authentication methods beyond email/password |
| So that   | Login is more convenient and secure                     |

**Acceptance Criteria:**

- **Magic Link Authentication**: Passwordless login via email link
  - User enters email, receives one-time login link
  - Click link to authenticate instantly
  - Link expires after 15 minutes
  - More secure than passwords (no password to steal/forget)

- **Passkey Support**: Biometric and hardware key authentication
  - Use fingerprint, Face ID, or security key to login
  - Based on WebAuthn/FIDO2 standards
  - Phishing-resistant, no password needed
  - Works across devices with passkey sync

- **Phone OTP**: SMS-based verification
  - Login with mobile number + OTP
  - Useful for users without email access
  - Rate limiting to prevent abuse

- **Social Login Expansion**: Add more providers
  - Currently: Google OAuth ✅
  - Add: Facebook, Apple Sign-In
  - LinkedIn for vendor accounts

- **Mailpit Integration for Local Development**:
  - Use Mailpit instead of Gmail SMTP locally
  - Test OTP flows without sending real emails
  - Faster development and debugging

**Benefits:**

- **For Users**: More convenient login options, better security, no password fatigue
- **For Platform**: Reduced password reset requests, better conversion rates, modern UX
- **For Developers**: Mailpit makes local testing easier

**User Experience:**

- Login page shows multiple options: Email/Password, Magic Link, Passkey, Social
- First-time passkey users get guided setup flow
- Returning users see their preferred method remembered
- Fallback options always available

**Security Considerations:**

- Magic links use cryptographically secure tokens
- Passkeys bound to domain (prevents phishing)
- Rate limiting on all authentication endpoints
- Audit logs for authentication events

**Priority:** Medium (Phase 2)

**Estimated Effort:** 8 points

---

### Epic 2: Product Catalog and Management (21 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic delivers the core product management capabilities that power the marketplace. Vendors can create, edit, and manage their product listings with rich details including multiple images, specifications, and pricing. Buyers can browse, search, and filter products using various criteria. The system supports construction-specific attributes like unit types (bag, piece, kg, sqft) and material specifications. This epic also includes the product detail page that showcases all product information and enables purchase decisions. Inventory tracking ensures accurate stock levels and automatic status updates when products go out of stock. |
| **Business Value** | Core marketplace functionality; enables product discovery and purchase decisions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Dependencies**   | Epic 1 (User Management)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Total Points**   | **21**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

#### User Stories

**US-2.1: Homepage / Landing Page** `3 points` ✅ **COMPLETED**

| Attribute | Details                                                  |
| --------- | -------------------------------------------------------- |
| As a      | Buyer                                                    |
| I want to | See a welcoming homepage with key content                |
| So that   | I can discover products and navigate the platform easily |

**Acceptance Criteria:**

- ✅ Hero banner/carousel for promotions (admin-managed)
- ✅ Category showcase with icons/images for quick navigation
- ✅ Featured/Popular products section
- ✅ New arrivals section
- ✅ Search bar prominently displayed
- ✅ Responsive layout for all devices

**Extra Implementations (Beyond Original PRD):**

- ✅ Dynamic hero carousel with multiple banner positions (hero, side_top, side_bottom)
- ✅ Side banners alongside main carousel for additional promotions
- ✅ "Today's Deals" section with countdown timer
- ✅ Vendor CTA banner encouraging vendor sign-ups
- ✅ Footer with comprehensive links and information
- ✅ Product cards with wishlist functionality
- ✅ Grid layout with responsive design (mobile, tablet, desktop)
- ✅ API endpoints for homepage data (banners, categories, featured products, new arrivals)
- ✅ Database functions for homepage content retrieval
- ✅ Banner positioning system for flexible content management

---

**US-2.2: Product Search and Filtering** `5 points` ✅ **COMPLETED**

| Attribute | Details                                        |
| --------- | ---------------------------------------------- |
| As a      | Buyer                                          |
| I want to | Search and filter products                     |
| So that   | I can find what I need quickly and efficiently |

**Acceptance Criteria:**

- ✅ Full-text search by product name, brand, description
- ✅ Category-based browsing and filtering
- ✅ Filter by: Category, Price range, Availability, Brand
- ✅ Sort options: Price (low to high, high to low), Newest, Popularity
- ✅ Clear all filters option
- ✅ Search result count display
- ✅ Responsive search with debouncing
- ⚠️ Recent searches history (logged-in users) - Not yet implemented

**Extra Implementations (Beyond Original PRD):**

- ✅ Advanced filter UI with collapsible sections
- ✅ Real-time search with debouncing in header search bar
- ✅ Multiple filter options: subcategory, rating, in stock, on sale
- ✅ Sort by: price, date, popularity, rating
- ✅ Pagination with page size control (20, 40, 60 items per page)
- ✅ Product grid view with responsive layout
- ✅ Filter persistence in URL query parameters
- ✅ "All Products" page (/products/all) with comprehensive filtering
- ✅ Category-specific product listing
- ✅ API endpoint with comprehensive filter support
- ✅ Empty state handling for no results

---

**US-2.3: Product Detail Page** `5 points` ✅ **COMPLETED**

| Attribute | Details                                  |
| --------- | ---------------------------------------- |
| As a      | Buyer                                    |
| I want to | View complete product details            |
| So that   | I can make an informed purchase decision |

**Acceptance Criteria:**

- ✅ Image gallery with thumbnail navigation and zoom
- ✅ Product information: name, brand, specifications
- ✅ Price display with sale price indication if applicable
- ✅ Real-time stock status (In Stock, Low Stock, Out of Stock)
- ✅ Quantity selector with stock validation
- ✅ "Add to Cart" and "Buy Now" buttons
- ✅ Vendor information with link to shop
- ✅ Related products section (same category)
- ✅ Breadcrumb navigation

**Extra Implementations (Beyond Original PRD):**

- ✅ Multiple product images from `product_image` table with display order
- ✅ Image navigation arrows (prev/next) with hover reveal
- ✅ Image counter indicator (e.g., "1 / 5")
- ✅ Low stock warning message ("Only X left - order soon!")
- ✅ Out of stock overlay on product images
- ✅ Available stock count display
- ✅ Wishlist and share buttons
- ✅ Discount percentage badge with animation
- ✅ Unit type display (per piece, kg, bag, etc.)
- ✅ Minimum order quantity enforcement

---

**US-2.4: Product Listing** `5 points` ✅ **COMPLETED**

| Attribute | Details                               |
| --------- | ------------------------------------- |
| As a      | Vendor                                |
| I want to | Add and manage products in my shop    |
| So that   | Buyers can discover and purchase them |

**Acceptance Criteria:**

- ✅ Product name with validation (unique per vendor)
- ✅ Category and subcategory selection
- ✅ Brand information (optional)
- ✅ Rich text description and specifications
- ✅ Multiple image upload (up to 5 images, max 15MB each)
- ✅ Price setting with optional sale price
- ✅ Stock quantity management
- ✅ Unit type selection (piece, bag, kg, sqft, cft, meter, liter, gallon, etc.)
- ✅ Product status management: Draft, Active, Inactive
- ✅ Product listing page with pagination and filtering
- ✅ Edit existing products
- ✅ Delete products
- ✅ Image gallery management (add, delete, reorder)
- ✅ Auto-generated unique slugs
- ✅ Vendor verification check before product creation

---

**US-2.5: Inventory Management** `3 points` ✅ **COMPLETED** (Core features complete, advanced features deferred)

| Attribute | Details                                                       |
| --------- | ------------------------------------------------------------- |
| As a      | Vendor                                                        |
| I want to | Manage my product inventory                                   |
| So that   | Stock levels are accurate and buyers see correct availability |

**Acceptance Criteria:**

- ✅ View all products with current stock levels (via product listing page)
- ✅ Quick edit stock quantity inline - Click on stock number to edit directly
- ✅ Low stock alerts (configurable threshold) - Visual indicators on product cards
- ✅ Automatic status change to "Out of Stock" when quantity reaches 0
- ⚠️ Stock history log for audit purposes - Deferred to Phase 2
- ⚠️ Bulk stock update capability - Deferred to Phase 2

**Current Implementation:**

- ✅ Stock quantity management via product edit page
- ✅ Click stock number, enter new value, save with Enter or click checkmark
- ✅ Stock validation in cart operations
- ✅ Reserved stock tracking for orders
- ✅ Real-time stock availability display to buyers
- ✅ Stock status indicators (In Stock, Low Stock, Out of Stock)
- ✅ Automatic cart quantity adjustment when stock changes
- ✅ Keyboard shortcuts (Enter to save, Esc to cancel)
- ✅ Visual feedback with edit icon on hover

---

**US-2.6: Product Tags and Popular Products** `8 points` ⚠️ **PLANNED (Phase 2)**

| Attribute | Details                                                           |
| --------- | ----------------------------------------------------------------- |
| As a      | Buyer / Vendor / Admin                                            |
| I want to | Tag products and view trending vs all-time popular products       |
| So that   | Product discovery is improved through tags and popularity metrics |

**Acceptance Criteria:**

**Product Tags:**

- Admin/Vendor can add descriptive tags to products (e.g., "waterproof", "eco-friendly", "bestseller", "premium")
- Buyers can filter products by tags on listing page
- Tags displayed on product detail page as clickable chips
- Admin interface to create, edit, and delete tags
- Product recommendations based on similar tags
- Popular tags displayed on homepage for quick navigation

**Popular Products - Two Categories:**

1. **Trending Products (Time-Based):**
   - Shows products that are currently hot-selling
   - Based on recent activity (orders, views, cart additions in last 7-30 days)
   - More weight given to very recent activity
   - Displayed in "Trending Now" section on homepage
   - Updated frequently to reflect current trends
   - Minimum activity threshold to ensure quality

2. **All-Time Bestsellers (Historical):**
   - Shows consistently popular products over platform lifetime
   - Based on total orders, revenue, ratings, and reviews
   - Displayed in "Best Sellers" or "Customer Favorites" section
   - Updated less frequently (weekly)
   - Only includes products with recent activity to avoid showing outdated items

**Display Locations:**

- Homepage carousel for trending products
- Homepage grid for all-time bestsellers
- Product listing page with tag filters
- Product detail page showing related tagged products

---

### Epic 3: Shopping Cart and Checkout (13 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic implements the complete purchase flow from adding items to cart through order placement. The cart system handles multi-vendor scenarios, persists cart data for logged-in users, and validates stock availability in real-time. The checkout process guides buyers through address selection, payment method choice, and order confirmation. The system handles edge cases like out-of-stock items, price changes, and cart abandonment recovery. This is the critical conversion funnel that transforms browsing into revenue. |
| **Business Value** | Core conversion funnel; directly impacts revenue generation                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Dependencies**   | Epic 1 (User Management), Epic 2 (Product Catalog)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Total Points**   | **13**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

#### User Stories

**US-3.1: Cart Management** `5 points` ✅ **COMPLETED**

| Attribute | Details                                         |
| --------- | ----------------------------------------------- |
| As a      | Buyer                                           |
| I want to | Manage my shopping cart                         |
| So that   | I can review and modify items before purchasing |

**Acceptance Criteria:**

- ✅ Add products to cart from product page or listing
- ✅ Remove products from cart
- ✅ Update quantities with stock validation
- ✅ View cart summary with itemized totals
- ✅ Display vendor information for each item
- ✅ Handle out-of-stock scenarios gracefully (warning, disable checkout)
- ✅ Price change notifications if product price changed since adding
- ✅ Persist cart for logged-in users across sessions
- ✅ Guest cart with session storage (localStorage)
- ✅ Cart item count badge in header

**Extra Implementations (Beyond Original PRD):**

- ✅ Specific error messages for stock issues (e.g., "Only 5 units available" instead of generic errors)
- ✅ Automatic quantity adjustment when stock becomes limited (displays available stock in counter)
- ✅ Guest cart merging on login - seamlessly transfers guest cart items to user account
- ✅ Real-time stock validation with detailed warnings listing specific items with issues
- ✅ Stock availability badges on product images ("5 Available", "Out of Stock")
- ✅ Inline stock warnings with item details in cart
- ✅ Optimistic quantity updates with proper error rollback
- ✅ Cart sidebar with responsive design and smooth animations
- ✅ Free shipping threshold display with progress indicator
- ✅ Multi-vendor cart support with vendor information per item
- ✅ Smart stock validation (only checks when increasing quantity, allows decreasing)
- ✅ Quantity input clamping - users can type any value but it auto-clamps to available stock on blur/enter
- ✅ Applied across cart, product cards, and detail pages for consistent UX

---

**US-3.2: Checkout Flow** `8 points` ✅ **COMPLETED**

| Attribute | Details                       |
| --------- | ----------------------------- |
| As a      | Buyer                         |
| I want to | Complete my purchase smoothly |
| So that   | I can receive my products     |

**Acceptance Criteria:**

- ✅ Select existing delivery address or add new address inline
- ✅ Address validation with required fields
- ✅ Choose payment method (COD, digital wallets)
- ✅ Review complete order summary before placement
- ✅ Itemized breakdown: subtotal, delivery fee, taxes, total
- ✅ **Shipping Logic**: Admin-controlled platform-wide shipping fees (currently: 100 BDT or free over 5000 BDT subtotal)
- ⚠️ **Commission Tracking**: 5% platform commission calculated on product price only (excluding shipping) - Not yet implemented in order creation
- ⚠️ Apply coupon/promo code - Moved to high priority (see Epic 11, US-11.1)
- ⚠️ **Real-Time Shipping Rates** - Planned (see below)
- ✅ Place order with confirmation
- ✅ Order confirmation page with order ID and summary
- ✅ Prevent double submission with loading states
- ✅ Handle payment failures gracefully with error messages
- ⚠️ Email confirmation trigger on successful order - Skipped for now

**Extra Implementations (Beyond Original PRD):**

- ✅ Complete checkout page (/checkout route with 503 lines)
- ✅ Order creation API endpoint with cart validation
- ✅ Stock validation before order placement
- ✅ Order number generation (human-readable format)
- ✅ Multiple vendor order support in single checkout
- ✅ Order confirmation page (/order-confirmation.$orderId route)
- ✅ Address snapshot stored with order
- ✅ Guest cart merge on login
- ✅ Cart clearing after successful order
- ✅ Order status display with color-coded badges
- ✅ Estimated delivery date display (if set)
- ✅ Order notes support for special instructions
- ✅ Responsive design for mobile, tablet, desktop
- ✅ Loading states and error handling throughout flow
- ✅ Navigation guards (redirect non-authenticated users)
- ✅ Empty cart handling with proper messaging
- ✅ **Address Form Improvements**:
  - Label field is optional - auto-generated from city/district if not provided
  - Phone number field editable in checkout mode (previously read-only)
  - Auto-refresh checkout page after address added via query invalidation
  - Name and phone pre-populated from buyer profile for convenience
  - Buyer must provide delivery phone number in address form for coordination

**Phase 2 Enhancement:** Distance-based shipping rates will be implemented in US-3.3.

---

**US-3.3: Distance-Based Shipping Rates** `8 points` ⚠️ **PLANNED (Phase 2)**

| Attribute | Details                                               |
| --------- | ----------------------------------------------------- |
| As a      | Buyer / Vendor                                        |
| I want to | See fair shipping costs based on delivery distance    |
| So that   | I pay appropriate rates and vendors can control costs |

**Acceptance Criteria:**

**Current System:**

- Flat rate: 100 BDT per order
- Free shipping on orders over 5000 BDT
- Same rate regardless of delivery location or vendor

**Planned System - Distance-Based Calculation:**

- Shipping cost varies based on buyer and vendor locations
- Uses Bangladesh's 8 administrative divisions (Dhaka, Chittagong, Rajshahi, Khulna, Barisal, Sylhet, Rangpur, Mymensingh)
- Example rates:
  - Same division: 60 BDT
  - Nearby division: 100 BDT
  - Remote division: 150 BDT
- District-level precision for major cities

**Vendor Control:**

- Vendors set their business location (division, district)
- Vendors can customize shipping rates to different regions
- Vendors can set their own free shipping thresholds
- Vendor rates override platform defaults

**Multi-Vendor Orders:**

- Each vendor's shipping calculated separately
- Checkout shows shipping breakdown by vendor
- Transparent cost display helps buyer decision-making

**User Experience:**

- Buyers see shipping cost when adding delivery address
- Real-time calculation at checkout
- Clear breakdown for multi-vendor orders
- Vendors manage rates via dashboard

---

### Epic 4: Payment Integration (10 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic enables secure payment processing on the platform. The primary integration is with bKash, Bangladesh's leading mobile financial service, allowing digital payments. Cash on Delivery (COD) serves as a fallback and trust-building option for first-time buyers. **Platform retains shipping fees** paid by buyers to cover logistics costs. **5% commission** is deducted from vendor earnings, calculated on product price only (excluding shipping). The system generates professional invoices for all transactions and maintains complete payment records for accounting and dispute resolution. Payment status is tracked and synchronized with order status throughout the fulfillment process. |
| **Business Value** | Revenue enablement; enables digital transactions and financial tracking                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Dependencies**   | Epic 3 (Shopping Cart & Checkout)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Total Points**   | **10**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Status**         | ✅ **COMPLETED** - Schema complete, COD functional, bKash/Nagad manual payment with transaction ID functional, commission tracking via dynamic payout calculation (5% on product sales). Invoice generation moved to Phase 2 (Epic 10, US-10.3)                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

#### User Stories

**US-4.1: bKash/Nagad Manual Payment with Transaction ID** `5 points` ✅ **COMPLETED**

| Attribute | Details                                                        |
| --------- | -------------------------------------------------------------- |
| As a      | Buyer                                                          |
| I want to | Pay using bKash/Nagad and provide my transaction ID            |
| So that   | I can complete my purchase digitally without automated gateway |

**Acceptance Criteria:**

- ✅ Payment method selection (bKash/Nagad) enabled on checkout page
- ✅ Modal form appears when user clicks "Place Order" with bKash/Nagad selected
- ✅ Modal displays clear step-by-step payment instructions:
  - **Step 1:** Open your bKash/Nagad mobile app
  - **Step 2:** Send payment to merchant number: [DISPLAY_MERCHANT_NUMBER]
  - **Step 3:** Amount to pay: [DISPLAY_ORDER_TOTAL] BDT
  - **Step 4:** Complete the payment in your app
  - **Step 5:** Enter the Transaction ID you received from bKash/Nagad below
- ✅ Transaction ID input field in modal with validation (numeric only, exactly 10 digits)
- ✅ Submit button to create order with transaction ID
- ✅ Transaction ID stored in payment record with duplicate checking
- ✅ Duplicate transaction ID prevention - system validates uniqueness before accepting
- ✅ Order created with "processing" payment status for bKash/Nagad
- ✅ Confirmation message displayed to user after order placement
- ✅ Handle form errors gracefully (empty transaction ID, invalid format, duplicate transaction ID)
- ✅ Transaction ID displayed in order confirmation page with verification message
- ✅ Payment status synchronization with order status (processing → pending manual verification by seller)
- ✅ Admin verification UI displays buyer's transaction ID for easy cross-reference

---

**US-4.2: Cash on Delivery** `5 points` ✅ **COMPLETED**

| Attribute | Details                                      |
| --------- | -------------------------------------------- |
| As a      | Buyer                                        |
| I want to | Pay on delivery                              |
| So that   | I can pay when I receive and verify products |

**Acceptance Criteria:**

- ✅ COD option available at checkout
- ✅ Order marked as "Payment Pending" status
- ✅ COD availability rules (configurable via platform settings)
- ✅ Mark as paid upon delivery confirmation
- ✅ COD fee display if applicable

**Extra Implementations (Beyond Original PRD):**

- ✅ Full COD workflow implemented with immediate order confirmation
- ✅ Payment record created with "pending" status
- ✅ Stock deduction immediate on COD order placement
- ✅ COD verification function for admin/delivery confirmation
- ✅ Payment completion tracking on delivery
- ✅ Order status automatically updates to "payment_confirmed" on COD verification

**Commission & Payout Notes for Epic 4:**

- ✅ **Commission Tracking**: 5% platform commission implemented via dynamic calculation in payout system (not stored per-order, calculated at payout time from delivered order items)
- ✅ **Shipping Fee Retention**: Platform retains shipping fees (configurable via `platform_setting` table: `delivery_fee`, `free_delivery_threshold`)
- ✅ **Vendor Payout Calculation**: Net payout = (Product Subtotal - 5% Commission). Shipping fee excluded from both vendor payout and commission calculation
- ✅ **Payout Schema**: `vendor_payout` table stores `totalSales`, `commissionRate` (default 5.00), `commissionAmount`, `netPayout` per period
- ✅ **Admin Feature**: Full vendor payout management at `/iamadmin/payouts` (see Epic 6, US-6.5)
- ⚠️ **Per-Order Commission Storage**: Commission is not stored on individual `order`/`orderItem` records; it is calculated dynamically at payout generation time. This is sufficient for MVP but per-order tracking could be added later

---

### Epic 5: Order Management (23 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic provides comprehensive order tracking and management capabilities for all user types. **Admin controls the entire order lifecycle** including payment confirmation and all delivery status updates. Buyers can view their order history with a **unified delivery status for the entire order**, track updates, and request cancellations. Vendors have **read-only access** to their orders to view details and prepare items for pickup/delivery. The system maintains a complete audit trail of all order state changes. Cancellation and refund workflows handle the complex scenarios of returning products and processing refunds. Category management (admin function) is included here to support order organization and reporting. |
| **Business Value** | Operational foundation; enables order fulfillment and customer satisfaction                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Dependencies**   | Epic 3 (Checkout), Epic 4 (Payment)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Total Points**   | **23**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Status**         | ✅ **COMPLETED** - Full order management with buyer/vendor UIs, cancel/refund flows, payment confirmation, and stock management                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

#### User Stories

**US-5.1: Order Placement and Confirmation** `5 points` ✅ **COMPLETED**

| Attribute | Details                                 |
| --------- | --------------------------------------- |
| As a      | Buyer                                   |
| I want to | Receive clear order confirmation        |
| So that   | I know my order was placed successfully |

**Acceptance Criteria:**

- ✅ Order confirmation page with all details
- ✅ Unique order ID generated (human-readable format: ORD-YYYYMM-XXXXX)
- ⚠️ Email confirmation sent immediately - Deferred to Epic 10
- ✅ Order summary: items, quantities, prices, delivery address
- ✅ Expected delivery timeframe indication
- ✅ Link to track order

**Extra Implementations (Beyond Original PRD):**

- ✅ Order confirmation page route (/order-confirmation.$orderId)
- ✅ Order creation API endpoint (createOrder)
- ✅ Order number auto-generation with timestamp (human-readable format: ORD-YYYYMM-XXXXX)
- ✅ Address snapshot stored with order
- ✅ Multi-vendor order support
- ✅ Stock reservation on order creation
- ✅ Order tracking table for status history
- ✅ Payment integration with order flow
- ✅ Cart clearing after successful order

**Phase 2 Enhancement:** Sequential order numbers will be implemented in US-5.7.

---

**US-5.2: Buyer Order History** `5 points` ✅ **COMPLETED**

| Attribute | Details                                    |
| --------- | ------------------------------------------ |
| As a      | Buyer                                      |
| I want to | View my order history                      |
| So that   | I can track my purchases and reorder items |

**Acceptance Criteria:**

- ✅ List of all orders with status indicators
- ✅ Filter by status (All, Pending, Shipped, Delivered, Cancelled)
- ✅ Order details view with complete information
- ✅ Basic order tracking (status timeline)
- ✅ Reorder functionality (add same items to cart)

**Extra Implementations (Beyond Original PRD):**

- ✅ Pill-style status filter tabs with active state highlighting
- ✅ Paginated order list (10 per page) with Previous / Next controls
- ✅ Order cards showing item count, date with Clock icon, chevron navigation
- ✅ Full order detail page with 2-column layout (main content + sticky sidebar)
- ✅ Order timeline with visual connector dots, status labels, and timestamps
- ✅ Delivery address card with full address snapshot from order
- ✅ Payment information card with method and status badge
- ✅ Sticky order summary sidebar — subtotal, delivery fee, tax, discount breakdown
- ✅ Reorder button adds all previous order items back to cart with toast feedback
- ✅ Estimated delivery date display when available
- ✅ Order notes support
- ✅ Product thumbnails in order item rows with sale-price indication
- ✅ Distinct empty states for "no orders" vs "no orders match filter"
- ✅ Breadcrumb navigation (Dashboard → My Orders)
- ✅ Dashboard integration — recent orders widget (last 3) + total order count
- ✅ Error / not-found state for invalid or unauthorised order IDs

---

**US-5.3: Vendor Order View** `5 points` ✅ **COMPLETED**

| Attribute | Details                                 |
| --------- | --------------------------------------- |
| As a      | Vendor                                  |
| I want to | View incoming orders and their status   |
| So that   | I can prepare items for pickup/delivery |

**Acceptance Criteria:**

- ✅ View incoming orders with status grouping
- ✅ Order list with comprehensive filters (11 status filters: All, Pending, Payment Pending, Processing, Ready to Ship, Shipped, In Transit, Delivered, Cancelled, Refund Requested, Refunded)
- ✅ **READ-ONLY ACCESS** - Vendors cannot update order status (admin-controlled)
- ✅ View complete order details with full timeline and tracking history
- ✅ Customer contact information for delivery coordination (snapshot in order)
- ✅ Order notes display for customer special instructions
- ⚠️ Print packing slip / shipping label - Deferred to Phase 2

**Extra Implementations (Beyond Original PRD):**

- ✅ Vendor order list page with paginated table, status filter, links to detail
- ✅ Vendor order detail page fully read-only with timeline, items, delivery info
- ✅ Removed all vendor order mutation endpoints from vendor router
- ✅ Replaced action buttons with read-only "Order Summary" card with message: "Order status is managed by admin"
- ✅ All order status update logic moved to admin-only endpoints in `admin` router
- ✅ Order items filtered to show only vendor's own items

---

**US-5.4: Order Cancellation and Refund** `5 points` ✅ **COMPLETED**

| Attribute | Details                              |
| --------- | ------------------------------------ |
| As a      | Buyer                                |
| I want to | Cancel my order if needed            |
| So that   | I can change my mind before shipping |

**Acceptance Criteria:**

- ✅ Cancel option available before order enters `in_transit` status (cancellable statuses: `pending`, `payment_pending`, `payment_confirmed`, `processing`, `ready_to_ship`, `shipped`)
- ✅ Cancellation reason input (required text field with validation)
- ✅ **Refund policy implementation:**
  - **Buyer cancel before shipped (pre-ship):** Full refund = order total
  - **Buyer cancel after shipped:** Partial refund = total − 2 × delivery fee (buyer bears return shipping)
  - **Vendor cancel:** Full refund to buyer (only allowed when payment not yet completed)
- ✅ **Two-step refund workflow:**
  1. Buyer cancels → order status set to `refund_requested` (if payment completed)
  2. Vendor confirms refund sent → order status set to `refunded`
- ✅ Order status updated to `cancelled` then `refund_requested` (if payment was completed)
- ✅ Refund amount calculation and tracking with clear display to both buyer and vendor
- ✅ Stock restoration on cancellation:
  - COD orders: restore `stockQuantity` (was deducted at order creation)
  - Digital payment orders: release `reservedStock` (was reserved at order creation)
- ⚠️ Email notifications to vendor/buyer - Deferred to Epic 10

**Extra Implementations (Beyond Original PRD):**

- ✅ Complete refund calculation logic with delivery fee handling
- ✅ Stock restoration system for COD and digital payment orders
- ✅ Two-step refund workflow with proper status tracking
- ✅ Cancellation validation preventing cancellation after `in_transit` status

---

**US-5.5: Category Structure** `3 points` ✅ **COMPLETED**

| Attribute | Details                                     |
| --------- | ------------------------------------------- |
| As an     | Admin                                       |
| I want to | Manage product categories                   |
| So that   | Products are organized logically for buyers |

**Acceptance Criteria:**

- ✅ Create, edit, delete categories and subcategories (2 levels deep)
- ✅ Category image and icon management
- ✅ Category status (active/inactive)
- ✅ Reorder categories for display priority
- ✅ Category assignment validation for products

**Extra Implementations (Beyond Original PRD):**

- ✅ Initial categories seeded: Cement & Binding Materials, Steel & Reinforcement, Bricks & Blocks, Sand & Aggregate, Paints & Finishes, Tiles & Flooring, Plumbing Materials, Electrical Materials
- ✅ Category hierarchy validation preventing infinite loops
- ✅ Category reordering with drag-and-drop interface
- ✅ Category product count display in admin interface

---

**US-5.6: Secure Delivery & Payment Verification (Blind Dual-OTP)** `8 points` ⚠️ **PLANNED (Phase 2)**

| Attribute | Details                                                    |
| --------- | ---------------------------------------------------------- |
| As an     | Admin / Platform                                           |
| I want to | Ensure secure delivery and accurate COD payment collection |
| So that   | We prevent delivery fraud and payment discrepancies        |

**Problem:**
Currently, delivery confirmation is manual with no verification system. This creates risks:

- Delivery disputes (buyer vs agent claims)
- COD payment discrepancies
- No proof of actual delivery handoff

**Solution: Two-Step OTP Verification at Doorstep**

When order is marked "In Transit", system generates two unique codes:

**What Buyer Receives (via Email/SMS):**

- OTP 1 (Match Code): 4-digit code to verify delivery agent identity
- OTP 2 (Release Code): 4-digit code to confirm delivery completion

**What Delivery Agent Receives (via Email/SMS):**

- Order details (address, items, amount)
- Link to mobile verification portal
- Portal has empty OTP fields (agent doesn't see the codes)

**At the Doorstep - The Handshake:**

| Step | Who             | What Happens                        | Why                                       |
| ---- | --------------- | ----------------------------------- | ----------------------------------------- |
| 1    | Agent arrives   | Asks buyer for OTP 1 (Match Code)   | Proves agent is at correct address        |
| 2    | Agent enters    | Types OTP 1 in portal               | System confirms agent identity to buyer   |
| 3    | Buyer inspects  | Checks products, pays if COD        | Normal delivery process                   |
| 4    | Buyer satisfied | Gives OTP 2 (Release Code) to agent | Digital signature of satisfaction         |
| 5    | Agent enters    | Types OTP 2 in portal               | Order marked delivered, payment confirmed |

**Security & Fraud Prevention:**

- **Prevents fake deliveries:** Agent can't mark delivered without buyer's codes
- **Prevents payment theft:** OTP 2 confirms buyer actually paid (for COD)
- **Prevents false claims:** System has proof of verification at doorstep
- **Prevents wrong deliveries:** OTP 1 ensures agent is at right location
- **Auto-expiry:** Codes expire after 24 hours
- **Limited attempts:** Maximum 5 tries prevents guessing
- **One-time use:** Each code works only once

**What Changes After Success:**

- Order status → Delivered
- Payment status → Completed (if COD)
- Vendor gets payment notification
- Buyer gets confirmation message
- Delivery tracked with timestamp

**Benefits:**

- **For Buyers:** Proof of delivery, security against fraud, confidence in COD payments
- **For Agents:** Clear verification process, protection against false claims
- **For Vendors:** Assured payment on COD, fewer disputes, faster payout processing
- **For Platform:** Reduced support burden, trust building, scalable COD system

**User Experience:**

- Buyer gets clear SMS: "Your order #123 is coming! OTP 1: 4567, OTP 2: 8901. Share OTP 1 when agent arrives, OTP 2 after checking products."
- Agent gets portal link: Simple mobile page to enter OTPs
- Admin sees: Delivery verification status in order management

**Priority:** High (Phase 2) - Critical for scaling COD and building trust

**Estimated Effort:** 8 points

---

**US-5.7: Sequential Order Numbers** `5 points` ⚠️ **PLANNED (Phase 2)**

| Attribute | Details                                            |
| --------- | -------------------------------------------------- |
| As a      | Admin / Buyer / Vendor                             |
| I want to | Order numbers to be sequential and predictable     |
| So that   | Orders are easier to track and no duplicates occur |

**Acceptance Criteria:**

**Current System:**

- Order Number: `ORD-YYYYMM-XXXXX` with random 5-digit number
- Possible (though unlikely) duplicate numbers

**Planned System:**

- Order Number: `ORD-YYYYMMDD-NNNNN` with sequential counter
- Example: `ORD-20260216-00042` (42nd order on Feb 16, 2026)
- Counter resets daily at midnight
- Guaranteed unique numbers

**Benefits:**

- **No Duplicates:** Sequential counter ensures 100% uniqueness
- **Easy Tracking:** Orders naturally sorted by date and sequence
- **Better Support:** Customer service can quickly locate orders by number
- **Scalability:** Supports up to 99,999 orders per day

**User Impact:**

- Order numbers easier to read and communicate
- Sequential numbering feels more professional
- Simpler for customer service and accounting

**Priority:** Medium (Phase 2)

**Estimated Effort:** 5 points

---

### Epic 6: Admin Dashboard (21 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic provides platform administrators with comprehensive tools to monitor, manage, and control all aspects of the marketplace. The dashboard offers real-time visibility into platform health metrics including user counts, order volumes, and revenue. Admins can manage users and vendors, approve or reject vendor applications, and handle disputes. Content management capabilities allow updating promotional banners and site settings. This is the command center for platform operations and ensures quality control across all vendors and transactions. - Full admin dashboard at `/iamadmin` with platform metrics, user/vendor management, order oversight, content management, and payout features |
| **Business Value** | Operational control; enables platform governance and quality assurance                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Dependencies**   | Epic 1 (User Management), Epic 5 (Order Management)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Total Points**   | **21**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Status**         | ✅ **COMPLETED**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

#### User Stories

**US-6.1: Platform Overview** `5 points` ✅ **COMPLETED**

| Attribute | Details                               |
| --------- | ------------------------------------- |
| As an     | Admin                                 |
| I want to | See platform metrics at a glance      |
| So that   | I can monitor overall platform health |

**Acceptance Criteria:**

- ✅ Total registered users count (buyers and vendors separately)
- ✅ Total orders with status breakdown
- ✅ Revenue overview (total platform revenue)
- ✅ Recent activity feed (admin activity log with timestamps)
- ❌ ~~Key performance indicators (KPIs) widgets~~ - Removed for MVP simplification
- ❌ ~~Date range selection for metrics~~ - Removed for MVP simplification

**Extra Implementations (Beyond Original PRD):**

- ✅ Admin dashboard route at `/iamadmin` (`apps/web/src/routes/iamadmin/index.tsx`)
- ✅ Stats cards: Buyers count, Vendors count, Total Orders, Total Revenue, Total Products, Pending Vendor Documents, Pending Admin Requests
- ✅ Order status breakdown visualization
- ✅ Recent admin activity log with admin info and timestamps
- ✅ API endpoints: `admin.getPlatformMetrics()` and `admin.getRecentActivity()`
- ✅ Auth guard on all admin routes
- ✅ Responsive sidebar navigation with 9 admin sections (Dashboard, Users, Vendors, Orders, Categories, Banners, Settings, Payouts, Admin Requests)

---

**US-6.2: User and Vendor Management** `5 points` ✅ **COMPLETED**

| Attribute | Details                                           |
| --------- | ------------------------------------------------- |
| As an     | Admin                                             |
| I want to | Manage users and vendors                          |
| So that   | I can maintain platform quality and handle issues |

**Acceptance Criteria:**

- ✅ View all users with search and filters (paginated table with role filter)
- ✅ View all vendors with verification status (filterable by pending/approved/rejected)
- ✅ Approve or reject vendor documents with feedback (document review workflow)
- ✅ Suspend or activate vendor accounts (sets verification to "suspended"/"approved")
- ❌ View user activity history - Removed for MVP simplification
- ❌ Edit user details if needed - Removed for MVP simplification
- ❌ Export user data for reporting - Removed for MVP simplification

**Extra Implementations (Beyond Original PRD):**

- ✅ User management page at `/iamadmin/users` with paginated table, role filter, search
- ✅ Vendor management page at `/iamadmin/vendors` with verification status filter, search
- ✅ Vendor detail dialog with document review (approve/reject each document)
- ✅ Auto-approve vendor profile when all documents approved
- ✅ Auto-reject vendor profile when any document rejected
- ✅ Suspend/reactivate vendor actions with activity logging
- ✅ API endpoints: `getAllUsers`, `getAllVendors`, `getVendorById`, `approveVendorDocument`, `rejectVendorDocument`, `suspendVendor`, `reactivateVendor`
- ✅ Admin activity logging for all user/vendor management actions

---

**US-6.3: Order Oversight** `5 points` ✅ **COMPLETED**

| Attribute | Details                                      |
| --------- | -------------------------------------------- |
| As an     | Admin                                        |
| I want to | View and manage all orders                   |
| So that   | I can handle disputes and operational issues |

**Acceptance Criteria:**

- ✅ View all orders with comprehensive filters (status, search, pagination)
- ✅ Order detail view with complete history and timeline
- ✅ Ability to update order status (admin controls all status transitions)
- ✅ Confirm COD payments after delivery
- ✅ Confirm digital payment verification (bKash/Nagad transaction IDs)
- ✅ Process refunds for cancelled/refund_requested orders
- ❌ ~~Dispute resolution tools~~ - Removed for MVP simplification
- ❌ ~~Order export for accounting~~ - Removed for MVP simplification

**Extra Implementations (Beyond Original PRD):**

- ✅ Order list page at `/iamadmin/orders` with paginated table, status filter, search
- ✅ Order detail page at `/iamadmin/orders.$orderId` with full order info, items, delivery address, payment card, tracking timeline
- ✅ Inline order status update actions on order list page
- ✅ COD payment verification button (marks payment as completed)
- ✅ Digital payment verification with transaction ID display
- ✅ Refund processing dialog with reason textarea and confirm button
- ✅ Refund info display (amount and reason when payment is refunded)
- ✅ API endpoints: `getAllOrders`, `getOrderById`, `updateOrderStatus`, `verifyCODPayment`, `verifyDigitalPayment`, `processRefund`
- ✅ `adminProcessRefund` DB function with validation, payment status update, stock restoration, and activity logging

---

**US-6.4: Category and Content Management** `3 points` ✅ **COMPLETED**

| Attribute | Details                                   |
| --------- | ----------------------------------------- |
| As an     | Admin                                     |
| I want to | Manage categories and site content        |
| So that   | The platform stays organized and engaging |

**Acceptance Criteria:**

- ✅ Manage product categories with full CRUD (create, edit, delete categories and subcategories)
- ✅ Update homepage banners and promotional content (full banner management)
- ✅ Site settings configuration (commission rate, delivery fees, support contact, announcements)
- ⚠️ Featured products management - Featured products work but no admin toggle (managed via product listing)
- ✅ Announcement banner control via platform settings

**Extra Implementations (Beyond Original PRD):**

- ✅ Category management page at `/iamadmin/categories` with tree view, expand/collapse subcategories
- ✅ Category CRUD: create, update, delete categories and subcategories with auto-slug generation
- ✅ Product count display per category, delete blocked if category has products
- ✅ Banner management page at `/iamadmin/banners` with image preview cards
- ✅ Banner CRUD: create, update, delete banners with position labels (hero, side_top, side_bottom)
- ✅ Toggle banner active/hidden status
- ✅ Platform settings page at `/iamadmin/settings` with default and custom settings
- ✅ Default settings: commission_rate, min_order_amount, free_delivery_threshold, delivery_fee, announcement, support_email, support_phone
- ✅ Custom settings CRUD for extensible configuration
- ✅ `platform_setting` table with key/value/description fields
- ✅ API endpoints: `getCategories`, `createCategory`, `updateCategory`, `deleteCategory`, `createSubcategory`, `updateSubcategory`, `deleteSubcategory`, `getBanners`, `createBanner`, `updateBanner`, `deleteBanner`, `getSettings`, `upsertSetting`

---

**US-6.5: Vendor Payout Management** `3 points` ✅ **COMPLETED**

| Attribute | Details                                        |
| --------- | ---------------------------------------------- |
| As an     | Admin                                          |
| I want to | Manage vendor payouts and commission tracking  |
| So that   | I can track earnings and pay vendors correctly |

**Acceptance Criteria:**

- ✅ View all vendors in payout dashboard
- ✅ Display vendor sales summary for selected period (current month, custom date range)
- ✅ Calculate total product sales (sum of all order item subtotals for vendor)
- ✅ Calculate 5% platform commission on product sales only (excluding shipping)
- ✅ Display net payout amount (Total Sales - 5% Commission)
- ✅ Mark monthly payouts as "Paid" with payment confirmation
- ✅ Payout history tracking (all past payouts with dates and amounts)
- ✅ Vendor-specific payout detail view (breakdown by order)
- ✅ Export vendor payout summary (CSV/PDF)
- ✅ Filter vendors by payout status (Pending, Paid, All)

**Extra Implementations (Beyond Original PRD):**

- ✅ `vendor_payout` table with `payout_status` enum created in `packages/db/src/schema/admin.ts`
- ✅ Migration `0012` applied for vendor_payout table
- ✅ 6 DB functions in `packages/db/src/functions/payout.ts` (getVendorPayoutSummary, getVendorPayoutDetail, createVendorPayout, markPayoutAsPaid, getVendorPayoutHistory, getAllPayouts)
- ✅ 6 admin API endpoints added to `packages/api/src/routers/admin.ts`
- ✅ Full payout dashboard UI at `/iamadmin/payouts` with month navigation, vendor summary table, status filters, search, CSV export, vendor detail dialog, mark-as-paid workflow
- ✅ Payouts nav link added to admin sidebar
- ✅ Business Logic: Shipping fees excluded from vendor payout, commission calculated as 5% of total product sales only

---

### Epic 7: Wishlist and Favorites (3 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic enables buyers to save products they're interested in for future purchase. The wishlist feature increases engagement by allowing users to curate products without commitment, encouraging return visits. Users can easily move wishlist items to their cart when ready to purchase. Price drop notifications for wishlist items create urgency and drive conversions. This feature provides valuable data about user interests that can inform marketing and inventory decisions. |
| **Business Value** | Increases engagement and return visits; improves conversion through saved intent                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Dependencies**   | Epic 1 (User Management), Epic 2 (Product Catalog)                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Total Points**   | **3**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Status**         | ✅ **COMPLETED** - Full wishlist functionality implemented                                                                                                                                                                                                                                                                                                                                                                                                                                  |

#### User Stories

**US-7.1: Wishlist Management** `3 points` ✅ **COMPLETED**

| Attribute | Details                              |
| --------- | ------------------------------------ |
| As a      | Buyer                                |
| I want to | Save products to my wishlist         |
| So that   | I can purchase them later when ready |

**Acceptance Criteria:**

- ✅ Add products to wishlist from product page or listing (heart icon)
- ✅ Remove products from wishlist
- ✅ View dedicated wishlist page with all saved items
- ✅ "Move to Cart" action for wishlist items
- ✅ Wishlist item count in header
- ✅ Out-of-stock indication for wishlist items
- ⚠️ Price change notifications for wishlist items - Deferred to Phase 2 (Epic 10)
- ⚠️ Share wishlist option (optional) - Deferred to Phase 2

**Implementation:**

- ✅ Database: Wishlist table with user/product relations
- ✅ Database Functions: 6 functions (add, remove, toggle, get, isIn, count)
- ✅ API Router: Complete wishlist endpoints (packages/api/src/routers/wishlist.ts)
- ✅ Wishlist Page: Dedicated /wishlist route with responsive grid
- ✅ Heart Icon Integration: Product cards and detail page connected to API
- ✅ Header Badge: Wishlist count displayed with navigation
- ✅ Stock Indicators: Out of stock and low stock badges
- ✅ Move to Cart: One-click add from wishlist
- ✅ Auth Guards: Login required for wishlist
- ✅ Toast Notifications: Success/error feedback

**Extra Implementations (Beyond Original PRD):**

- ✅ Optimistic UI updates with query invalidation
- ✅ Automatic wishlist status checking on product pages
- ✅ Empty state with call-to-action
- ✅ Responsive grid layout (1/2/3 columns)
- ✅ Sale badges with discount percentages
- ✅ Vendor name display
- ✅ Delete confirmation with icons
- ✅ Disabled states during mutations
- ✅ Keyboard navigation support

---

## 6. Phase 2: High Priority

**Total Sprint Points: 41**

---

### Epic 8: Vendor Trust and Certification (8 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Description**    | This epic builds trust between buyers and vendors through a comprehensive verification and certification system. Vendors submit business documents (trade license, NID) which admins verify to confirm legitimacy. Verified vendors receive trust badges displayed on their profile and products. Additional badges like "Top Seller" reward high-performing vendors. The vendor shop setup process is integrated here, allowing verified vendors to customize their storefront with branding elements. This system differentiates legitimate businesses from potential fraudsters and increases buyer confidence. |
| **Business Value** | Increases buyer confidence and platform credibility; reduces fraud risk                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Dependencies**   | Epic 1 (User Management), Epic 6 (Admin Dashboard)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Total Points**   | **8**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

#### User Stories

**US-8.1: Vendor Verification Workflow** `3 points`

| Attribute | Details                                          |
| --------- | ------------------------------------------------ |
| As an     | Admin                                            |
| I want to | Verify vendor documents and credentials          |
| So that   | Only legitimate vendors can sell on the platform |

**Acceptance Criteria:**

- Document verification workflow with review queue
- Verification status tracking: Pending, Under Review, Verified, Rejected
- Rejection with feedback for resubmission
- Verification badge automatically displayed upon approval
- Verification expiry and renewal workflow (annual)
- Audit trail of verification decisions

---

**US-8.2: Trust Badges Display** `2 points`

| Attribute | Details                           |
| --------- | --------------------------------- |
| As a      | Buyer                             |
| I want to | See trust badges on vendors       |
| So that   | I know which vendors are reliable |

**Acceptance Criteria:**

- Display "Verified" badge for document-verified vendors
- Display "Top Seller" badge based on performance criteria
- Badge visibility on product cards, product pages, and vendor profile
- Badge tooltip explaining what each badge means
- Badge criteria transparency

---

**US-8.3: Vendor Shop Setup** `3 points`

| Attribute | Details                                               |
| --------- | ----------------------------------------------------- |
| As an     | Approved vendor                                       |
| I want to | Set up and customize my shop profile                  |
| So that   | Buyers can learn about my business and trust my brand |

**Acceptance Criteria:**

- Shop name (unique across platform)
- Logo upload with size guidelines
- Banner image upload with customization options
- Shop description with rich text
- Shop settings configuration (shop name, logo, banner, description)
- Contact information display
- Business hours (optional)
- Shop location/service area
- Product showcase on shop page
- Shop URL/slug customization

---

### Epic 9: Review and Rating System (8 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic implements social proof mechanisms through product reviews and vendor ratings. Only verified purchasers can leave reviews, ensuring authenticity. Reviews include star ratings, written feedback, and optional photos. Vendor ratings aggregate from individual order experiences, providing an overall service quality score. Vendors can respond to reviews, enabling dialogue and issue resolution. The review system helps buyers make informed decisions and motivates vendors to maintain high service standards. |
| **Business Value** | Social proof and quality assurance; helps buyers make decisions and vendors improve                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Dependencies**   | Epic 2 (Product Catalog), Epic 5 (Order Management)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Total Points**   | **8**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Status**         | ⚠️ **PARTIALLY IMPLEMENTED** - US-9.1 fully complete (product reviews with create/edit/delete, 30-day edit window, verified purchase badges, rating aggregation), US-9.2 not started                                                                                                                                                                                                                                                                                                                                              |

#### User Stories

**US-9.1: Product Reviews** `5 points` ✅ **COMPLETED**

| Attribute | Details                                         |
| --------- | ----------------------------------------------- |
| As a      | Buyer                                           |
| I want to | Review products I purchased                     |
| So that   | I can share my experience and help other buyers |

**Acceptance Criteria:**

- ✅ Star rating (1-5 stars) required with visual star selector
- ✅ Written review (10-2000 characters, optional)
- ✅ Only verified purchasers can review (order must be delivered, validated via orderItemId)
- ✅ Edit review within 30 days via EditReviewModal
- ✅ Delete review functionality on My Reviews page
- ✅ Review display on product page with pagination (10 per page)
- ✅ Review summary with aggregate rating and review count
- ✅ Verified purchase badge on reviews

**Extra Implementations (Beyond Original PRD):**

- ✅ Complete review workflow with WriteReviewModal and EditReviewModal components
- ✅ "Write Review" buttons on order detail page for each delivered item
- ✅ Review status indicators (green checkmark with "Review submitted" text when reviewed)
- ✅ Yellow alert banner on orders list showing reviewable product count with CTA
- ✅ My Reviews page (/reviews route) with full CRUD operations:
  - View all user reviews with product information
  - Edit reviews within 30-day window
  - Delete reviews with confirmation
  - View products awaiting review with quick write button
- ✅ ReviewableProducts identification system:
  - API endpoint to get all products user can review
  - Count display on dashboard and orders list
  - Direct navigation to product pages for review submission
- ✅ ProductReviews component with pagination and loading states
- ✅ ReviewSummary component with star rating visualization
- ✅ Automatic product rating calculation and update on review submission/edit/delete
- ✅ Review text character limit: 2000 chars (increased from standard 1000)
- ✅ Modal close behavior fixes (closes immediately after submission)
- ✅ Double submission prevention with isPending guards
- ✅ Page reload after review submission to update product rating display
- ✅ Type-safe implementation with proper TypeScript interfaces (no "any" types)
- ✅ Mobile-responsive design with Tailwind CSS
- ✅ Toast notifications for all operations (success/error feedback)
- ✅ Comprehensive error handling and validation
- ✅ Real-time review count updates across all pages
- ✅ Integration with dashboard "My Reviews" quick link

---

**US-9.2: Vendor Ratings** `3 points`

| Attribute | Details                                   |
| --------- | ----------------------------------------- |
| As a      | Buyer                                     |
| I want to | Rate vendors based on my order experience |
| So that   | Others know about their service quality   |

**Acceptance Criteria:**

- Overall vendor rating calculated from order experiences
- Rating criteria: Product quality, Delivery speed, Communication
- Display aggregate rating on vendor profile
- Rating breakdown visualization
- Seller response option to reviews
- Rating trends over time (for vendor dashboard)

---

### Epic 10: Communication and Notifications (8 points)

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic ensures users stay informed about important events and updates through multiple communication channels. Email notifications cover critical events like order confirmations, status updates, and password resets. In-app notifications provide real-time alerts within the platform interface. The notification system is configurable, allowing users to manage their preferences. Proper communication builds trust and reduces support inquiries by keeping users proactively informed about their orders and account activities. |
| **Business Value** | User engagement and trust; reduces support burden through proactive communication                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Dependencies**   | Epic 1 (User Management), Epic 5 (Order Management)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Total Points**   | **8**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

#### User Stories

**US-10.1: Email Notifications** `3 points`

| Attribute | Details                                 |
| --------- | --------------------------------------- |
| As a      | User                                    |
| I want to | Receive email notifications             |
| So that   | I stay informed about important updates |

**Acceptance Criteria:**

- Order confirmation email with details
- Order status update emails (shipped, delivered)
- Vendor approval/rejection notification
- Password reset email
- Welcome email on registration
- Email templates with consistent branding
- Unsubscribe option for marketing emails
- Email delivery tracking and retry logic

---

**US-10.2: In-App Notifications** `3 points`

| Attribute | Details                                       |
| --------- | --------------------------------------------- |
| As a      | User                                          |
| I want to | See notifications within the app              |
| So that   | I don't miss important updates while browsing |

**Acceptance Criteria:**

- Notification bell icon in header with unread count badge
- Dropdown list of recent notifications
- Mark individual or all as read
- Click notification to navigate to relevant page
- Notification types: Order updates, Reviews, Promotions, System alerts
- Notification preferences management

---

**US-10.3: Invoice Generation** `2 points`

| Attribute | Details                                             |
| --------- | --------------------------------------------------- |
| As a      | Buyer                                               |
| I want to | Receive an invoice for my purchase                  |
| So that   | I have a record for my records and potential claims |

**Acceptance Criteria:**

- Auto-generate invoice on order completion
- PDF download option from order details
- Invoice includes: Order ID, date, items, quantities, prices, taxes, totals
- Seller information on invoice
- Buyer information and delivery address
- Invoice numbering system

---

### Epic 11: Promotional Tools

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic provides marketing and promotional capabilities to drive sales and customer acquisition. Admins can create platform-wide coupon codes with various discount types and usage restrictions. Vendors can set sale prices on their products to compete for buyers. The promotional system supports percentage and fixed-amount discounts, validity periods, and usage limits. Promotional badges on products highlight deals to buyers, and the checkout process automatically applies valid promotions. |
| **Business Value** | Drives sales and customer acquisition; enables marketing campaigns                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Dependencies**   | Epic 2 (Product Catalog), Epic 3 (Shopping Cart)                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Total Points**   | **5**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Priority**       | **HIGH (Moved to Phase 1 Extended / Early Phase 2)** - Discount coupons are critical for customer acquisition and retention campaigns                                                                                                                                                                                                                                                                                                                                                                          |

#### User Stories

**US-11.1: Coupon System** `3 points` ⚠️ **PRIORITY FEATURE - PLANNED**

| Attribute | Details                          |
| --------- | -------------------------------- |
| As an     | Admin                            |
| I want to | Create and manage coupon codes   |
| So that   | We can run promotional campaigns |

**Acceptance Criteria:**

**Coupon Creation (Admin):**

- Create coupon codes (auto-generate random codes or use custom code)
- Set discount type:
  - Percentage discount (e.g., "10% off")
  - Fixed amount discount (e.g., "500 BDT off")
- Set minimum order value (e.g., "Valid only on orders above 2000 BDT")
- Set maximum discount cap for percentage coupons (e.g., "Max 1000 BDT off")
- Set validity period (start and end date)
- Control usage limits:
  - Total platform uses (e.g., "First 100 customers only")
  - Per-user limit (e.g., "Each customer can use once")
- Optional restrictions:
  - Specific categories only (e.g., "Only for Cement products")
  - Specific products only
  - Specific vendors only
  - First-time buyers only
- Coupon status management (Active, Inactive, Expired, Exhausted)

**Coupon Application (Buyer):**

- Enter coupon code at checkout
- See real-time validation results
- View discount breakdown in order summary
- Clear error messages when coupon is invalid:
  - "Coupon has expired"
  - "Minimum order value not met"
  - "You've already used this coupon"
  - "Coupon doesn't apply to items in your cart"
- Apply discount to product subtotal (before shipping and taxes)
- One coupon per order (no stacking)
- Option to remove applied coupon

**Coupon Management (Admin Dashboard):**

- View all coupons with status, usage count, expiry
- Edit existing coupons (dates, limits, discount value)
- Deactivate coupons before expiry
- Delete unused coupons
- Duplicate coupons to create similar promotions quickly
- View performance metrics:
  - Total redemptions
  - Total discount amount given
  - Revenue impact
  - Conversion rate from coupon campaigns
- Search and filter coupons

**User Experience Examples:**

- **Welcome Campaign:** "WELCOME10" gives 10% off first order (min 1000 BDT, max 500 BDT discount)
- **Flash Sale:** "FLASH500" gives 500 BDT off orders above 5000 BDT (valid for 24 hours, first 50 users)
- **Category Promo:** "CEMENT15" gives 15% off all cement products
- **Vendor Boost:** "VENDOR123" gives discount on specific vendor's products

**Benefits:**

- **Customer Acquisition:** Attract new buyers with first-purchase discounts
- **Sales Boost:** Drive purchases during slow periods with time-limited offers
- **Category Push:** Promote specific product categories
- **Loyalty:** Reward repeat customers with exclusive codes
- **Marketing Campaigns:** Support social media and email marketing initiatives

**Priority:** **HIGH** - Moved to Phase 1 Extended / Early Phase 2

**Estimated Effort:** 5 points

---

**US-11.2: Vendor Discounts** `2 points`

| Attribute | Details                               |
| --------- | ------------------------------------- |
| As a      | Vendor                                |
| I want to | Set discounts on my products          |
| So that   | I can attract more buyers and compete |

**Acceptance Criteria:**

- Set sale price with original price display
- Discount validity period (start and end date)
- Display discount percentage badge on product
- Strikethrough original price on product page
- Bulk discount application to multiple products
- Discount scheduling for planned promotions

---

### Epic 12: Vendor Analytics Dashboard

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic provides vendors with business intelligence tools to understand their performance and make data-driven decisions. Sales analytics show revenue trends, order volumes, and top-selling products. Performance metrics track fulfillment rates, customer satisfaction, and response times. Visualizations make complex data accessible, and export capabilities support external analysis. This empowers vendors to optimize their operations and grow their business on the platform. |
| **Business Value** | Vendor enablement and retention; helps vendors succeed and stay on platform                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Dependencies**   | Epic 1 (User Management - Vendor Dashboard), Epic 5 (Order Management)                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Total Points**   | **5**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

#### User Stories

**US-12.1: Sales Analytics** `3 points`

| Attribute | Details                                  |
| --------- | ---------------------------------------- |
| As a      | Vendor                                   |
| I want to | See my sales data and trends             |
| So that   | I can understand my business performance |

**Acceptance Criteria:**

- Revenue over time (daily, weekly, monthly charts)
- Orders count and trends visualization
- Best selling products ranking
- Sales by category breakdown
- Customer insights (repeat vs new)
- Date range selection for all metrics
- Comparison with previous period
- Export data to CSV

---

**US-12.2: Performance Metrics** `2 points`

| Attribute | Details                          |
| --------- | -------------------------------- |
| As a      | Vendor                           |
| I want to | See my performance metrics       |
| So that   | I can improve my service quality |

**Acceptance Criteria:**

- Order fulfillment rate percentage
- Average customer rating
- Return/cancellation rate
- Average order processing time
- Response time metrics (if messaging implemented)
- Performance benchmarks vs platform average
- Improvement recommendations

---

## 7. Phase 3: Differentiating Features

**Total Sprint Points: 25**

---

### Epic 13: Construction Calculators

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Description**    | This epic delivers construction-specific tools that differentiate GhorBazar from generic marketplaces. Material calculators help buyers estimate quantities needed for their projects, reducing waste and ensuring adequate supply. Each calculator uses industry-standard formulas and supports local units common in Bangladesh construction. The calculators integrate with the shopping experience by allowing users to add calculated quantities directly to their cart. This value-added feature positions GhorBazar as a knowledgeable partner in construction projects, not just a vendor directory. |
| **Business Value** | Unique value-add; increases engagement and conversions through utility                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Dependencies**   | Epic 2 (Product Catalog), Epic 3 (Shopping Cart)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Total Points**   | **5**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

#### User Stories

**US-13.1: Cement Calculator** `3 points`

| Attribute | Details                                      |
| --------- | -------------------------------------------- |
| As a      | Buyer                                        |
| I want to | Calculate cement requirements for my project |
| So that   | I can order the right quantity without waste |

**Acceptance Criteria:**

- Input fields: Area (sqft), thickness, mix ratio selection
- Output: Cement bags, sand quantity, aggregate quantity
- Support for different work types (plastering, flooring, masonry)
- Unit conversion support
- "Add to Cart" option for calculated cement products
- Save calculation for reference

---

**US-13.2: Paint Calculator** `2 points`

| Attribute | Details                                |
| --------- | -------------------------------------- |
| As a      | Buyer                                  |
| I want to | Calculate paint requirements           |
| So that   | I know exactly how much paint to order |

**Acceptance Criteria:**

- Input fields: Wall area (or dimensions), number of coats
- Account for doors/windows deduction
- Output: Paint quantity in liters
- Coverage rate assumptions displayed
- "Add to Cart" option linking to paint products

---

**US-13.3: Brick Calculator** `2 points`

| Attribute | Details                                |
| --------- | -------------------------------------- |
| As a      | Buyer                                  |
| I want to | Calculate brick requirements           |
| So that   | I order the correct amount for my wall |

**Acceptance Criteria:**

- Input fields: Wall dimensions (length, height, thickness)
- Brick size selection (standard sizes)
- Mortar allowance calculation
- Output: Number of bricks needed (with wastage factor)
- "Add to Cart" option linking to brick products

---

### Epic 14: Price Comparison Engine

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic implements intelligent price comparison across vendors selling similar products. The system groups identical or equivalent products from different vendors, enabling side-by-side comparison. Buyers can see prices, ratings, and delivery options in a comparison view, making it easy to find the best deal. This transparency drives competitive pricing among vendors and builds buyer trust. The comparison engine uses product matching algorithms based on brand, specifications, and category. |
| **Business Value** | Drives competitive pricing and buyer trust; key differentiator for platform                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Dependencies**   | Epic 2 (Product Catalog), Epic 9 (Review & Rating)                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Total Points**   | **5**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

#### User Stories

**US-14.1: Compare Products Across Vendors** `5 points`

| Attribute | Details                                         |
| --------- | ----------------------------------------------- |
| As a      | Buyer                                           |
| I want to | Compare the same product from different vendors |
| So that   | I can get the best deal                         |

**Acceptance Criteria:**

- Group same/similar products based on matching criteria
- Price comparison table view
- Show vendor ratings alongside price
- Delivery time/cost comparison
- Sort by price, rating, or delivery speed
- "Compare" checkbox on product listings
- Side-by-side specification comparison
- Direct "Add to Cart" from comparison view

---

### Epic 15: Bulk Order and RFQ System

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic captures the B2B segment by enabling bulk order requests and quote negotiations. Contractors and large buyers can submit Request for Quote (RFQ) to multiple vendors simultaneously, specifying quantities and requirements. Vendors receive and respond to these requests with competitive quotes. The buyer can compare quotes and accept the best offer. This system enables larger transaction values and serves the professional construction market that requires negotiated pricing for volume purchases. |
| **Business Value** | Captures B2B segment; enables higher order values and contractor relationships                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Dependencies**   | Epic 1 (User Management), Epic 2 (Product Catalog)                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Total Points**   | **8**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

#### User Stories

**US-15.1: Bulk Order Request** `5 points`

| Attribute | Details                                 |
| --------- | --------------------------------------- |
| As a      | Contractor                              |
| I want to | Request bulk pricing from vendors       |
| So that   | I can get better rates for large orders |

**Acceptance Criteria:**

- Bulk order request form with product selection
- Specify quantities and delivery requirements
- Delivery timeline specification
- Submit request to multiple relevant vendors
- Track request status
- Receive and view quotes from vendors
- Quote comparison view

---

**US-15.2: RFQ Management (Vendor)** `3 points`

| Attribute | Details                        |
| --------- | ------------------------------ |
| As a      | Vendor                         |
| I want to | Respond to bulk order requests |
| So that   | I can win large orders         |

**Acceptance Criteria:**

- View incoming RFQ notifications
- RFQ details with buyer requirements
- Submit quote with pricing and terms
- Quote validity period setting
- Negotiate through counter-offers
- Track quote status (pending, accepted, rejected)
- Win rate analytics

---

## 8. Phase 4: Advanced Features

**Total Sprint Points: 42**

---

### Epic 16: Professional Services Marketplace

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic expands the platform to include professional construction services alongside materials. Engineers, architects, contractors, and other professionals can register and offer their services. Buyers can search for and book professionals based on their project needs. The system handles professional profiles with qualifications, portfolios, and service areas. This creates a complete construction ecosystem where buyers can source both materials and expertise, increasing platform stickiness and revenue opportunities. |
| **Business Value** | Complete solution offering; new revenue stream; increases platform value                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Dependencies**   | Epic 1 (User Management), Epic 9 (Review & Rating)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Total Points**   | **8**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

#### User Stories

**US-16.1: Professional Registration** `3 points`

| Attribute | Details                                        |
| --------- | ---------------------------------------------- |
| As a      | Professional (engineer, architect, contractor) |
| I want to | Register and list my services                  |
| So that   | I can find clients for my expertise            |

**Acceptance Criteria:**

- Professional profile creation with service type
- Qualification and certification uploads
- Experience details and specializations
- Portfolio upload (project photos, descriptions)
- Service area specification (locations served)
- Rate card (hourly/project-based)
- Admin verification workflow
- Profile visibility controls

---

**US-16.2: Professional Search and Booking** `5 points`

| Attribute | Details                                  |
| --------- | ---------------------------------------- |
| As a      | Buyer                                    |
| I want to | Find and hire construction professionals |
| So that   | I can get expert help for my project     |

**Acceptance Criteria:**

- Search by profession type (engineer, architect, plumber, etc.)
- Filter by location, experience, rating, availability
- View detailed profiles with portfolios
- Review and ratings display
- Booking request submission with project details
- Professional accepts/declines/negotiates
- Booking confirmation and scheduling
- In-platform messaging for coordination

---

### Epic 17: Equipment Rental System

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic adds equipment rental capabilities to serve construction projects that need temporary access to tools and machinery. Equipment owners can list items with rental rates and availability calendars. Renters can search, check availability, and book equipment for specified periods. The system handles security deposits, rental periods, and return processing. This serves both individual homeowners and contractors who need equipment without purchase commitment. |
| **Business Value** | Complete solution offering; additional revenue stream; serves project-based needs                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Dependencies**   | Epic 1 (User Management), Epic 4 (Payment Integration)                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Total Points**   | **8**                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

#### User Stories

**US-17.1: Equipment Listing** `3 points`

| Attribute | Details                        |
| --------- | ------------------------------ |
| As an     | Equipment owner                |
| I want to | List my equipment for rent     |
| So that   | I can earn from idle equipment |

**Acceptance Criteria:**

- Equipment registration with details and photos
- Rental rates configuration (daily, weekly, monthly)
- Availability calendar management
- Delivery options and charges
- Security deposit specification
- Equipment condition documentation
- Rental terms and conditions

---

**US-17.2: Equipment Rental Booking** `5 points`

| Attribute | Details                                    |
| --------- | ------------------------------------------ |
| As a      | Buyer                                      |
| I want to | Rent construction equipment                |
| So that   | I can use it for my project without buying |

**Acceptance Criteria:**

- Search and filter equipment by type, location
- Availability calendar check
- Book for specified rental period
- Security deposit payment processing
- Rental agreement generation
- Pickup/delivery coordination
- Return processing and condition check
- Deposit refund handling

---

### Epic 18: Rewards and Loyalty Program

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic implements a customer retention program through points and tiered benefits. Buyers earn points on purchases that can be redeemed for discounts on future orders. Tier levels (Bronze, Silver, Gold) unlock progressive benefits as customers increase their lifetime value. The program encourages repeat purchases, increases customer lifetime value, and creates switching costs. Analytics track program effectiveness and member engagement. |
| **Business Value** | Increases retention and lifetime value; creates competitive moat                                                                                                                                                                                                                                                                                                                                                                                            |
| **Dependencies**   | Epic 1 (User Management), Epic 5 (Order Management)                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Total Points**   | **8**                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

#### User Stories

**US-18.1: Points System** `5 points`

| Attribute | Details                         |
| --------- | ------------------------------- |
| As a      | Buyer                           |
| I want to | Earn points on my purchases     |
| So that   | I can get rewards and discounts |

**Acceptance Criteria:**

- Earn points per order (configurable rate, e.g., 1 point per ৳100)
- View current points balance on profile
- Points history with transaction details
- Redeem points for discounts at checkout
- Points expiry policy (e.g., 12 months)
- Bonus points promotions support

---

**US-18.2: Loyalty Tiers** `3 points`

| Attribute | Details                        |
| --------- | ------------------------------ |
| As a      | Buyer                          |
| I want to | Unlock benefits as I shop more |
| So that   | I'm rewarded for my loyalty    |

**Acceptance Criteria:**

- Tier levels: Bronze (default), Silver, Gold
- Tier qualification criteria (points or spend thresholds)
- Tier benefits: Extra discounts, priority support, exclusive access
- Progress tracking toward next tier
- Tier status display on profile
- Tier downgrade policy and notifications

---

### Epic 19: Vendor Subscription System

| Attribute          | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description**    | This epic implements a subscription model for vendors, creating predictable revenue and incentivizing vendor investment in the platform. Subscription tiers offer different feature sets, from a free tier with basic listings to premium tiers with advanced analytics, more listings, and promotional tools. The system handles billing, upgrades, downgrades, and cancellations. This aligns vendor success with platform success and provides resources to improve platform capabilities. |
| **Business Value** | Predictable revenue stream; vendor commitment and investment                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Dependencies**   | Epic 1 (User Management - Vendor), Epic 4 (Payment Integration)                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Total Points**   | **5**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

#### User Stories

**US-19.1: Subscription Plans** `3 points`

| Attribute | Details                                           |
| --------- | ------------------------------------------------- |
| As a      | Vendor                                            |
| I want to | Choose a subscription plan                        |
| So that   | I can access features appropriate for my business |

**Acceptance Criteria:**

- Plan tiers: Free, Silver, Gold (or Basic, Professional, Enterprise)
- Feature matrix clearly displayed per tier
- Product listing limits per tier
- Analytics access levels per tier
- Promotional tool access per tier
- Commission rate differences (if applicable)
- Plan comparison page

---

**US-19.2: Subscription Management** `2 points`

| Attribute | Details                                       |
| --------- | --------------------------------------------- |
| As a      | Vendor                                        |
| I want to | Manage my subscription                        |
| So that   | I can upgrade, downgrade, or cancel as needed |

**Acceptance Criteria:**

- View current plan details and benefits
- Upgrade option with prorated billing
- Downgrade option (effective next billing cycle)
- Billing history and invoices
- Cancel subscription with feedback
- Grace period for payment failures
- Renewal notifications

---

## 9. Non-Functional Requirements

### 9.1 Performance Requirements

| Category      | Requirement        | Target                       |
| ------------- | ------------------ | ---------------------------- |
| Response Time | Page load time     | < 5 seconds on 3G connection |
| Response Time | Search results     | < 3 seconds                  |
| Capacity      | Concurrent users   | 100 initially                |
| Capacity      | Product catalog    | Up to 10,000 products        |
| Capacity      | Order processing   | Up to 50 orders per day      |
| Availability  | Uptime             | 99% during business hours    |
| Maintenance   | Scheduled downtime | Off-peak hours only          |

### 9.2 Security Requirements

| Area                 | Current Implementation                           | Planned Enhancement                              |
| -------------------- | ------------------------------------------------ | ------------------------------------------------ |
| **Authentication**   | ✅ Secure password storage (hashed)              | ⚠️ Rate limiting on login/signup (Phase 2)       |
|                      | ✅ Secure session management                     | ⚠️ Multi-factor authentication options (Phase 2) |
| **Data Protection**  | ✅ Encrypted connections (HTTPS)                 | ⚠️ Additional data encryption at rest (Phase 3)  |
|                      | ✅ Input validation on all forms                 |                                                  |
| **Access Control**   | ✅ Role-based permissions (Buyer, Vendor, Admin) | ⚠️ Fine-grained permissions (Phase 3)            |
|                      | ✅ Protected API endpoints                       |                                                  |
| **Fraud Prevention** | ✅ Duplicate transaction ID checking             | ⚠️ Delivery OTP verification (Phase 2)           |
|                      | ✅ Admin payment verification                    | ⚠️ Advanced fraud detection (Phase 3)            |
| **Monitoring**       | ✅ Admin activity logging                        | ⚠️ Comprehensive security logging (Phase 2)      |
|                      |                                                  | ⚠️ Real-time threat detection (Phase 3)          |

### 9.3 Compatibility Requirements

| Category         | Supported Platforms                                                  |
| ---------------- | -------------------------------------------------------------------- |
| Desktop Browsers | Chrome, Firefox, Safari, Edge (latest versions)                      |
| Mobile Browsers  | Chrome for Android, Safari for iOS                                   |
| Device Support   | Responsive design for mobile, tablet, desktop (minimum width: 320px) |

### 9.4 Localization

| Attribute | Specification                                     |
| --------- | ------------------------------------------------- |
| Language  | English (Primary)                                 |
| Currency  | Bangladesh Taka (BDT / ৳)                         |
| Units     | Local units supported (cft, bag, piece, kg, sqft) |

### 9.5 SEO and Discoverability

**Current Implementation (Completed):**

✅ **Search Engine Optimization:**

- Page titles optimized for search (50-60 characters)
- Meta descriptions for all pages (150-160 characters)
- Dynamic product pages with name, price, category in title
- Social sharing tags (Open Graph, Twitter Cards)
- Proper page structure for search engine crawlers

**Examples:**

- Homepage: "GhorBazar - Construction Materials Marketplace in Bangladesh"
- Product: "Premium Portland Cement 50kg - Cement - GhorBazar"
- Category: "Steel & Reinforcement Products - GhorBazar"

✅ **Social Media Sharing:**

- Optimized preview cards when sharing on Facebook, Twitter
- Product images display correctly in social posts
- Engaging descriptions for better click-through

**Planned Enhancements (Phase 2):**

⚠️ **Structured Data:**

- Rich snippets for products in search results
- Star ratings visible in Google search
- Price and availability shown in search listings

⚠️ **XML Sitemap:**

- Help search engines discover all pages
- Automatic updates when new products added

⚠️ **Advanced Search Features:**

| Feature              | What It Does                                                  | Priority | Benefit                                    |
| -------------------- | ------------------------------------------------------------- | -------- | ------------------------------------------ |
| **Fuzzy Search**     | Finds products even with typos (e.g., "cment" finds "cement") | High     | Better results, fewer "no results" pages   |
| **Autocomplete**     | Suggests products as you type                                 | High     | Faster search, better user experience      |
| **Faceted Filters**  | Filter by multiple things at once (price + category + vendor) | Medium   | Find exactly what you want quickly         |
| **Smart Ranking**    | Best matches show first                                       | Medium   | Relevant results on top                    |
| **Search Analytics** | Track what people search for                                  | Low      | Understand customer needs, improve catalog |
| **Synonym Support**  | "Steel rod" and "sariya" find same products (local terms)     | Low      | Works with how customers actually talk     |

**Current Search (Basic):**

- Simple keyword matching
- Works for exact product names

**Future Search (Phase 2):**

- Tolerates typos and variations
- Suggests as you type
- Ranks by relevance
- Understands local terms and synonyms

### 9.6 Logging and Error Monitoring

**Current Situation:**

- ✅ Admin actions are logged (who did what, when)
- ✅ Basic error messages shown to users
- ⚠️ No centralized system to track errors across the platform
- ⚠️ No way to monitor performance issues
- ⚠️ Limited security event tracking

**Planned System (Phase 2):**

**Application Monitoring:**

- **Error Tracking:** Automatically capture and report all errors
  - Know immediately when something breaks
  - See which errors affect most users
  - Get stack traces and context to fix issues fast

- **Performance Monitoring:** Track slow pages and API calls
  - Identify bottlenecks before users complain
  - Monitor database query speed
  - Alert when response times exceed acceptable limits

**Activity Logging:**

- **User Actions:** Track important activities for accountability
  - Order placement and cancellations
  - Payment submissions
  - Profile and address changes
  - Product creation/updates (vendors)

- **Security Events:** Monitor for suspicious behavior
  - Failed login attempts
  - Unusual access patterns
  - Account security changes
  - API abuse attempts

**Admin Capabilities:**

- View recent errors and their frequency
- See which features are slowest
- Search activity logs by user, action, or date
- Generate audit reports for compliance
- Set up alerts for critical issues

**Benefits:**

- **For Users:** Faster bug fixes, better performance, more reliable platform
- **For Support:** Quick diagnosis of user-reported issues with full context
- **For Development:** Data-driven optimization, proactive issue detection
- **For Security:** Early detection of attacks or abuse patterns
- **For Business:** Compliance with audit requirements, quality metrics

**What Gets Logged:**

- All errors (with user context but no sensitive data)
- Critical user actions (orders, payments, refunds)
- Security events (login attempts, access denials)
- Performance metrics (slow queries, API response times)
- Admin actions (already implemented)

**Data Retention:**

- Recent logs: 90 days for quick access
- Audit logs: 1 year for compliance
- Aggregated metrics: Kept indefinitely

**Priority:** High (Phase 2)

**Estimated Effort:** 5 points

---

## 10. Success Metrics

### 10.1 Project Success Metrics (Learning Goals)

| Metric             | Target                | Measurement Method                   |
| ------------------ | --------------------- | ------------------------------------ |
| Feature Completion | 100% of MVP features  | All Phase 1 user stories completed   |
| Code Quality       | Maintainable codebase | Consistent patterns, documented code |
| Documentation      | Comprehensive docs    | README, API docs, deployment guide   |
| Testing Coverage   | Critical paths tested | Core flows have automated tests      |
| Deployment         | Successfully deployed | Live, accessible URL                 |

### 10.2 Portfolio Value Metrics

| Metric                     | Target              | Significance                            |
| -------------------------- | ------------------- | --------------------------------------- |
| Multi-vendor functionality | Fully working       | Demonstrates complex data relationships |
| Payment integration        | At least 1 gateway  | Shows third-party API integration       |
| Role-based access          | 3 user roles        | Demonstrates authorization patterns     |
| Dashboard analytics        | Charts and stats    | Shows data visualization ability        |
| Responsive design          | All screen sizes    | Frontend competency                     |
| Calculator tools           | Working calculators | Domain-specific features                |

### 10.3 Product Success Metrics (If Launched)

| Category    | Metric               | Target               |
| ----------- | -------------------- | -------------------- |
| User        | Registered buyers    | 100 in first month   |
| User        | Registered vendors   | 10 in first month    |
| User        | Monthly active users | 50                   |
| Transaction | Orders placed        | 20/month             |
| Transaction | Conversion rate      | 2% of visitors       |
| Transaction | Average order value  | BDT 5,000            |
| Quality     | Error rate           | < 5% of transactions |
| Quality     | Page load time       | < 5 seconds          |
| Quality     | User satisfaction    | Positive feedback    |

---

## 11. Risk Assessment

### 11.1 Risk Matrix

| Risk                       | Probability | Impact | Mitigation Strategy                                               |
| -------------------------- | :---------: | :----: | ----------------------------------------------------------------- |
| Scope Creep                |    High     |  High  | Strict phase-wise development; defer Phase 2-4 until MVP complete |
| Time Constraints           |   Medium    |  High  | Prioritize ruthlessly; use timeboxing                             |
| Payment Integration Issues |   Medium    |  High  | Start early; have COD as fallback                                 |
| Team Coordination          |   Medium    | Medium | Regular syncs; clear task ownership                               |
| Learning Curve             |   Medium    | Medium | Allocate time for learning; use familiar tools                    |
| Feature Complexity         |   Medium    | Medium | Keep MVP simple; add complexity in later phases                   |
| Deployment Challenges      |     Low     | Medium | Plan deployment early; use managed services                       |

### 11.2 Risk Details and Contingencies

**Scope Creep**

- Risk: Adding Phase 2-4 features before MVP completion
- Mitigation: Document all additional ideas; enforce strict phase gates
- Contingency: Cut features if timeline slips

**Payment Integration**

- Risk: bKash API integration may be complex or have approval delays
- Mitigation: Research requirements early; ensure COD always works
- Contingency: Launch with COD only; add bKash post-launch

**Team Coordination**

- Risk: Parallel development causes merge conflicts or duplicated work
- Mitigation: Clear epic ownership; daily standups; feature branches
- Contingency: Pair programming for complex integrations

**Feature Complexity**

- Risk: Later phase features (RFQ, Professional Services) may be more complex than estimated
- Mitigation: Detailed planning before starting each phase; MVP version of each feature
- Contingency: Simplify feature scope; defer to next iteration

---

## 12. Dependencies and Assumptions

### 12.1 External Dependencies

| Dependency          | Purpose                                | Criticality |
| ------------------- | -------------------------------------- | ----------- |
| bKash API           | Payment gateway integration            | High        |
| Email Service       | Notifications and transactional emails | High        |
| Cloud Hosting       | Application deployment                 | High        |
| Domain Registration | Public access                          | Medium      |

### 12.2 Assumptions

| Assumption                                               | Impact if Invalid         |
| -------------------------------------------------------- | ------------------------- |
| Team members can dedicate consistent time to the project | Timeline delays           |
| Basic infrastructure costs are acceptable                | Budget constraints        |
| Bengali language support is not required for MVP         | Limited market reach      |
| Mobile app is not needed (responsive web is sufficient)  | User experience trade-off |
| Phase 2-4 features will be developed after MVP is stable | Delayed feature delivery  |

---

## 13. Glossary

| Term          | Definition                                                               |
| ------------- | ------------------------------------------------------------------------ |
| MVP           | Minimum Viable Product - Phase 1 core features                           |
| COD           | Cash on Delivery                                                         |
| SKU           | Stock Keeping Unit - unique product identifier                           |
| OTP           | One-Time Password                                                        |
| RFQ           | Request for Quote - bulk order inquiry                                   |
| Epic          | Large feature composed of multiple user stories                          |
| User Story    | Feature description from user perspective                                |
| Sprint        | Fixed time period for development (typically 2 weeks)                    |
| Sprint Points | Relative measure of complexity based on clarity, dependencies, and scope |

---

_Document End_
