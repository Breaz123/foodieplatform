# Influencer Recipe Platform

Bootstrapped Next.js App Router project for the influencer recipe platform. This codebase follows the architecture principles in `docs/architecture.md` and implements the initial scaffolding for Supabase-backed ingredient and recipe management.

## Stack

- Next.js 14 (App Router) with React Server Components
- TypeScript, Tailwind CSS, ESLint, Prettier
- Supabase (auth + data) with typed helpers
- Vitest + Testing Library for unit tests

## Current Features

- Email magic-link authentication wired via Supabase middleware, server actions, and profile-aware layouts.
- Ingredient management with typed CRUD actions, validation, and Supabase-backed data grids.
- Recipe builder with live nutrition preview powered by shared calculation utilities and Supabase relations.
- Public recipe catalogue that surfaces published entries, nutrition summaries, and PDF downloads.
- Server-side PDF generation with watermarking, Supabase Storage caching, and automatic signed URLs.

## Getting Started

```bash
pnpm install
pnpm dev
```

Required environment variables (copy `.env.example`):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_JWT_SECRET=
PDF_WATERMARK_URL=
PDF_WATERMARK_TEXT=
WEBSITE_URL=http://localhost:3000
```

## Scripts

- `pnpm dev` - start the Next.js dev server
- `pnpm lint` - run ESLint
- `pnpm typecheck` - run TypeScript compiler
- `pnpm test` - execute unit tests with Vitest

## Project Structure

- `app/` - App Router routes, layouts, API handlers
- `lib/` - Supabase clients, auth helpers, nutrition utilities
- `supabase/` - database migrations and edge functions
- `tests/` - unit tests and shared test setup

## Next Steps
- Harden PDF pipeline with richer layout and versioned cache invalidation rules
- Add Playwright E2E coverage and expand Vitest suite for server actions and middleware
- Implement client-side PDF download UX with optimistic status indicators
- Integrate Radix/shadcn components for polished UI interactions


