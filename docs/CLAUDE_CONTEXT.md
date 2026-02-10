# GhorBazar - Claude Context File

> **Purpose**: This file maintains project context for Claude Code sessions to ensure consistency and quick onboarding.

## ⚠️ Important Reminders

- **Always use `bun`** as the package manager (NOT npm, yarn, or pnpm)
- Run commands with `bun run <script>` or `bunx <package>`
- Install packages with `bun add <package>` or `bun add -D <package>`

## Project Overview

**GhorBazar** is a monorepo project using Bun's native workspace features for managing multiple applications and shared packages.

- **Type**: Full-stack web application with mobile support
- **Package Manager**: Bun 1.3.6
- **Build System**: Bun native workspaces
- **Language**: TypeScript (ESNext)

## Tech Stack

### Frontend (apps/web)

- **Framework**: React 19.2.3
- **Build Tool**: Vite 7.0.2
- **Routing**: TanStack Router 1.141.1
- **State Management**: TanStack Query 5.80.6
- **Styling**: Tailwind CSS 4.1.3
- **UI Components**: Base UI, shadcn, class-variance-authority
- **Forms**: React Hook Form 7.71.1 & TanStack Form 1.23.5
- **Tables**: TanStack Table 8.21.3
- **Animation**: Framer Motion 12.29.2
- **Carousel**: Embla Carousel 8.6.0
- **Theme**: next-themes 0.4.6
- **Notifications**: Sonner 2.0.3
- **Icons**: Lucide React 0.525.0

### Backend (apps/server)

- **Framework**: Hono 4.8.2
- **Runtime**: Bun
- **API**: oRPC 1.12.2 (with OpenAPI, Zod integration)
- **Build**: tsdown 0.16.5

### Database (packages/db)

- **Database**: PostgreSQL (via Supabase)
- **ORM**: Drizzle ORM 0.45.1
- **Driver**: pg 8.17.1
- **Validation**: Drizzle-Zod 0.8.3

### Authentication (packages/auth)

- **Library**: Better Auth 1.4.9

### Development Tools

- **Linting**: ESLint 9.39.2 with TypeScript ESLint
- **Formatting**: Prettier 3.8.1
- **Git Hooks**: Husky 9.1.7
- **Pre-commit**: lint-staged 16.2.7
- **Testing**: Vitest (web), jsdom, @testing-library/react
- **Fake Data**: Faker.js 10.2.0

## Project Structure

```
GhorBazar/
├── apps/
│   ├── server/          # Backend API (Hono + Bun)
│   ├── web/             # Frontend web app (React + Vite)
│   └── native/          # (if exists) Mobile app
├── packages/
│   ├── api/             # Shared API definitions (oRPC)
│   ├── auth/            # Authentication setup (Better Auth)
│   ├── config/          # Shared configs (ESLint, Prettier, TypeScript)
│   ├── db/              # Database schema and migrations (Drizzle)
│   └── env/             # Environment variable validation
├── .husky/              # Git hooks
├── eslint.config.js     # Root ESLint configuration
├── .prettierrc          # Prettier configuration
└── package.json         # Root package.json with Bun workspaces
```

## Workspace Catalog

The project uses Bun's workspace catalog feature for version management:

```json
"catalog": {
  "dotenv": "^17.2.2",
  "zod": "^4.1.13",
  "typescript": "^5",
  "@types/bun": "^1.3.4",
  "hono": "^4.8.2",
  "@orpc/server": "^1.12.2",
  "@orpc/openapi": "^1.12.2",
  "@orpc/zod": "^1.12.2",
  "better-auth": "^1.4.9",
  "@orpc/client": "^1.12.2"
}
```

Use `catalog:` in workspace package.json files to reference these versions.

## Key Commands

### Development

```bash
bun run dev              # Run all apps in dev mode
bun run dev:web          # Run web app only
bun run dev:server       # Run server only
bun run dev:native       # Run native app only
```

### Build

```bash
bun run build            # Build all packages
bun run check-types      # Type check all packages
```

### Database

```bash
bun run db:push          # Push schema changes to database
bun run db:studio        # Open Drizzle Studio
bun run db:generate      # Generate migrations
bun run db:migrate       # Run migrations
```

### Code Quality

```bash
bun run lint             # Lint all files
bun run lint:fix         # Auto-fix linting errors
bun run format           # Format all files with Prettier
bun run format:check     # Check formatting without modifying
```

### Package Management

```bash
bun add <package>        # Add production dependency
bun add -d <package>     # Add dev dependency
bun remove <package>     # Remove dependency
bun install              # Install all dependencies
```

## Configuration Files

### ESLint (`eslint.config.js`)

- Flat config format (ESLint 9+)
- TypeScript support via typescript-eslint
- React + React Hooks rules
- React Refresh for HMR
- Shared config in `packages/config/eslint.config.js`

### Prettier (`.prettierrc`)

```json
{
  "arrowParens": "always",
  "semi": true,
  "printWidth": 80,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "all",
  "useTabs": false
}
```

### TypeScript (`tsconfig.json`)

- Target: ESNext
- Module: ESNext
- Module Resolution: bundler
- Strict mode enabled
- Bun types included

### lint-staged

Runs on pre-commit hook:

- ESLint auto-fix on `.js`, `.ts`, `.jsx`, `.tsx` files
- Prettier format on all applicable files

## Development Workflow

### 1. Starting Development

```bash
bun install              # Install dependencies
bun run dev              # Start all services
```

### 2. Making Changes

- Write code following TypeScript strict mode
- ESLint and Prettier will run on pre-commit
- Type checking happens during build

### 3. Database Changes

```bash
# Edit schema in packages/db/src/schema.ts
bun run db:generate      # Generate migration
bun run db:push          # Apply to database
```

### 4. Adding Dependencies

```bash
# For workspace-specific dependencies
cd apps/web
bun add <package>

# For shared dependencies (catalog)
# Add to root package.json catalog, then reference with "catalog:"
```

### 5. Creating Components

- Use TypeScript with strict types
- Follow React best practices
- Use Tailwind CSS for styling
- Leverage shadcn components when available

## Important Patterns

### API Layer (oRPC)

- Define procedures in `packages/api`
- Server implementation in `apps/server`
- Client usage in `apps/web` with TanStack Query integration

### Authentication

- Better Auth handles auth flows
- Configuration in `packages/auth`
- Integration with both frontend and backend

### Database Access

- All schema definitions in `packages/db`
- Use Drizzle ORM for queries
- Type-safe with drizzle-zod

### Environment Variables

- Validated in `packages/env`
- Use `.env` files in workspace roots
- Never commit sensitive values

## Code Style Guidelines

### TypeScript

- Use strict mode
- Prefer `const` over `let`
- Use arrow functions for callbacks
- Destructure props and objects
- Use type inference when possible
- Explicit types for public APIs

### React

- Functional components only
- Use hooks (useState, useEffect, etc.)
- Custom hooks for reusable logic
- React.memo for performance optimization
- Prefer composition over inheritance

### Naming Conventions

- Components: PascalCase (`UserProfile.tsx`)
- Files: kebab-case (`user-profile.ts`)
- Functions: camelCase (`getUserData`)
- Constants: UPPER_SNAKE_CASE (`API_BASE_URL`)
- Types/Interfaces: PascalCase (`UserData`)

### File Organization

- One component per file
- Co-locate tests with components
- Group related files in folders
- Index files for clean imports

## Git Workflow

### Pre-commit Hook

Automatically runs:

1. ESLint with auto-fix
2. Prettier formatting
3. Only on staged files

### Commit Message Format

```
<type>: <subject>

<body>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

## Troubleshooting

### Common Issues

**ESLint Errors**

```bash
bun run lint:fix         # Auto-fix where possible
```

**Type Errors**

```bash
bun run check-types      # Check all workspaces
```

**Dependency Issues**

```bash
rm -rf node_modules bun.lock
bun install              # Clean reinstall
```

**Database Connection**

- Check `.env` files in workspace roots
- Verify PostgreSQL connection string
- Ensure Supabase project is running

**Build Failures**

```bash
bun run build            # Rebuild all packages
```

## Architecture Decisions

### Why Monorepo?

- Shared code between frontend/backend
- Consistent tooling and configs
- Atomic commits across services
- Type safety across boundaries

### Why Bun?

- Fast package installation
- Native TypeScript support
- Compatible with Node.js ecosystem
- Built-in test runner
- Native workspace support without additional tooling
- Faster than traditional monorepo tools

### Why Drizzle ORM?

- Type-safe queries
- SQL-like syntax
- Lightweight and fast
- Great TypeScript integration

### Why TanStack Query?

- Server state management
- Automatic caching and revalidation
- Optimistic updates
- DevTools support

## Environment Setup

### Required Tools

- Bun 1.3.6+
- Node.js 18+ (for compatibility)
- PostgreSQL (via Supabase)
- Git

### IDE Setup

- VSCode recommended
- Extensions:
  - ESLint
  - Prettier
  - TypeScript
  - Tailwind CSS IntelliSense
  - Drizzle Kit

### Environment Variables

```bash
# apps/server/.env
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=...

# apps/web/.env
VITE_API_URL=http://localhost:3000
```

## Performance Considerations

- Use React.memo for expensive components
- Implement virtual scrolling for large lists (TanStack Table)
- Lazy load routes with TanStack Router
- Optimize images and assets
- Use TanStack Query for efficient data fetching
- Leverage Framer Motion for smooth animations

## Security Notes

- Better Auth handles authentication securely
- Environment variables never committed
- API validation with Zod
- SQL injection prevention via Drizzle ORM
- XSS protection with React
- CSRF tokens for state-changing operations

## Testing Strategy

- Unit tests with Vitest
- Component tests with Testing Library
- Integration tests for API endpoints
- E2E tests (to be implemented)

## Deployment

### Build Process

```bash
bun run build            # Build all packages
```

### Server Deployment

- Compile with tsdown or bun build --compile
- Deploy to VPS/container
- Environment variables via platform

### Web Deployment

- Build with Vite
- Deploy to Vercel/Netlify/Cloudflare Pages
- Environment variables via platform

## Resources

- [Bun Documentation](https://bun.sh/docs)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [TanStack Query](https://tanstack.com/query)
- [TanStack Router](https://tanstack.com/router)
- [Drizzle ORM](https://orm.drizzle.team)
- [Better Auth](https://www.better-auth.com)
- [Hono](https://hono.dev)

## Last Updated

**Date**: 2026-02-09
**By**: Development Team
**Version**: 1.2.0

### Recent Changes

- Removed Turborepo in favor of Bun native workspaces
- Added buyer OTP email verification flow
- Implemented email uniqueness enforcement across all auth methods
- Added database hooks for authentication validation
- **Epic 1**: Admin authentication & request system completed (Feb 8)
- **Epic 6**: Full admin dashboard (US-6.1 through US-6.5) completed — platform overview, user/vendor management, order oversight, content management, vendor payouts
- **Epic 5**: Order management refactoring completed (Feb 9) — vendor order endpoints removed, vendor UI made read-only, admin refund processing added
- Applied `0012_cool_tag.sql` migration (vendor_payout table + RLS policies)

### Important Architecture Notes

- **Admin routes**: All at `/iamadmin/*` (TanStack Router file-based routing)
- **Admin auth**: `adminProcedure` = `protectedProcedure.use(requireAdmin)` in `packages/api/src/routers/admin.ts`
- **Vendor orders**: Read-only (no status update capability). All order status changes managed by admin.
- **Select component**: Project uses a NATIVE `<select>` wrapper (`apps/web/src/components/ui/select.tsx`), NOT radix-based
- **Supabase migrations**: `npx supabase migration up` has version mismatch issues. Apply migrations directly via Bun scripts using `db.execute(sql.raw(...))` as fallback
- **Pre-existing TS issue**: `import { eq, and, ... } from "drizzle-orm"` shows TS errors in function files but works at runtime via Bun

---

**Note**: Keep this file updated when making significant architectural changes, adding new dependencies, or changing development workflows.
