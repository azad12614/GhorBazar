# GhorBazar - Development TODO

## ✅ Completed: US-1.1 - Buyer Authentication

### Authentication Features

- ✅ User registration with email and password
- ✅ Comprehensive password validation (8+ chars, uppercase, lowercase, number, special character)
- ✅ Terms acceptance required before registration
- ✅ Login with email and password
- ✅ Google OAuth integration
- ✅ Remember me functionality (30-day persistent sessions)
- ✅ Email verification flow with Postmark
- ✅ Forgot password flow with email
- ✅ Reset password with token validation
- ✅ Session management with secure tokens
- ✅ User menu component with logout
- ✅ Auth middleware for protected routes

### Design & UI/UX

- ✅ Design System documentation (`docs/Design-System.md`)
- ✅ Split-screen login page with branding
- ✅ Themed auth forms with proper spacing and colors
- ✅ Loading states for all forms
- ✅ Error handling with user-friendly messages
- ✅ Success states with visual feedback
- ✅ Responsive design for all screen sizes
- ✅ Consistent button heights and input styling
- ✅ Google button with proper icon
- ✅ Password strength hints

### Technical Implementation

- ✅ Better Auth v1.4.9 integration
- ✅ Postmark email service integration
- ✅ Email templates with branded HTML
- ✅ Database schema for auth (users, sessions, verification tokens)
- ✅ Environment variables configuration
- ✅ Husky & Git Hooks (pre-commit with lint-staged)

---

## 📋 TODO: US-1.2 - Vendor Authentication

- [ ] Add role field to user schema (buyer/vendor)
- [ ] Vendor registration form with business info
- [ ] Business information fields (business name, contact, address)
- [ ] Role-based authentication flow
- [ ] Role-based redirection (buyers → home, vendors → dashboard)
- [ ] Vendor dashboard route
- [ ] Update auth forms to support role selection
- [ ] Vendor-specific session management
- [ ] add social login options for vendors (e.g., Google)

---

## 🔜 Next Steps

- [ ] Add rate limiting for auth endpoints
- [ ] Test Google OAuth with production credentials
- [ ] Implement session refresh tokens
- [ ] Add account deletion feature
