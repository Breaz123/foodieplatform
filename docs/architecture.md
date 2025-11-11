# Architectuur & Technisch Ontwerp

## Overzicht

- **Frontend**: Next.js 14+ (App Router) met TypeScript, Tailwind CSS, React Server Components.
- **Backend**: Next.js server actions + route handlers, Supabase PostgREST/SQL, Edge/Serverless functions voor PDF.
- **Database**: Supabase Postgres met RLS en automatische migrations via `supabase/migrations`.
- **Authenticatie**: Supabase email (magic link) + server-side session checks (middleware).
- **Hosting**: Vercel (production + preview branches).
- **Infra**: Supabase project (auth, storage, Edge functions), Vercel project, optional analytics (Logflare/Vercel Analytics).

## Componenten en Dataflow

1. **Client UI (Next.js)**:
   - Server Components voor data fetching (Supabase via server actions).
   - Client Components voor interactieve formulieren (ingredient selector, wizard).
   - Tailwind voor styling; later Radix/shadcn layering.
2. **Supabase**:
   - Schema volgens migrations (zie tabeloverzicht hieronder).
   - RLS policies op `ingredients`, `recipes`, `recipe_ingredients` (creator kan CRUD; public read op gepubliceerde recepten).
   - Storage buckets: `recipe-covers`, `recipe-pdf`.
   - Edge function voor PDF render + watermerk.
3. **PDF Service**:
   - Next.js route handler (`app/api/recipes/[id]/pdf/route.ts`) of Supabase Edge function.
   - Genereert PDF via `@react-pdf/renderer`.
   - Slaat cache op in Supabase Storage + metadata in `recipe_exports`.
   - Retourneert signed URL aan client.
4. **Monitoring**:
   - Supabase logs + Vercel logging.
   - Feature flags via environment (bv. enableRadix).

## Supabase Schema (MVP)

```sql
-- ingredients
create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) not null,
  name text not null,
  description text,
  kcal_per_100 numeric(6,2) not null,
  protein_per_100 numeric(6,2) not null,
  fat_per_100 numeric(6,2) not null,
  carbs_per_100 numeric(6,2) not null,
  fiber_per_100 numeric(6,2) not null,
  sugar_per_100 numeric(6,2) not null,
  salt_per_100 numeric(6,2) not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- recipes
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) not null,
  title text not null,
  slug text unique not null,
  description text,
  cover_url text,
  servings int default 1 check (servings > 0),
  status text default 'draft' check (status in ('draft','published')),
  published_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- recipe_ingredients
create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid references public.recipes(id) on delete cascade,
  ingredient_id uuid references public.ingredients(id),
  grams numeric(8,2) not null check (grams > 0),
  created_at timestamp with time zone default now()
);

-- recipe_exports (cache)
create table public.recipe_exports (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid references public.recipes(id) on delete cascade,
  pdf_url text not null,
  watermark_version text not null,
  generated_at timestamp with time zone default now(),
  checksum text
);
```

### RLS Policies (indicatief)

- `ingredients`: owner kan select/insert/update/delete; public select op gedeelde recepten? (default: no, reken via join).
- `recipes`: `status = 'published'` → public read; overige acties alleen owner.
- `recipe_ingredients`: inherits via join op `recipes`.
- `recipe_exports`: alleen owner; PDF download via signed URLs.

Policies worden toegevoegd via migrations en `auth.uid()`.

## Next.js Projectstructuur (voorstel)

```
app/
  layout.tsx
  page.tsx                     // landing / marketing
  (auth)/
    login/page.tsx
    callback/route.ts          // Supabase auth callback
  (dashboard)/
    layout.tsx                 // protected layout
    page.tsx                   // dashboard overview
    ingredients/
      page.tsx
      new/page.tsx
      [id]/page.tsx
    recipes/
      page.tsx
      new/page.tsx
      [id]/page.tsx
  recipes/
    page.tsx                   // public index
    [slug]/page.tsx            // public recipe detail
  api/
    recipes/
      [id]/
        pdf/route.ts           // PDF generation handler
lib/
  supabase/server-client.ts
  supabase/client.ts           // browser (for viewer features)
  nutrition/calculate.ts
  auth/require-session.ts
components/
  ui/                          // shared Tailwind components
  ingredients/
  recipes/
  pdf/
supabase/
  migrations/
  functions/
    recipe-pdf/index.ts        // optional edge function
tests/
  unit/
  e2e/
```

## Server Actions & Data Access

- **Ingredient Actions**:
  - `createIngredient(data)` → validate met zod, insert Supabase via `supabase.from('ingredients')`.
  - `updateIngredient(id, data)`, `deleteIngredient(id)`.
- **Recipe Actions**:
  - `createRecipe(payload)` -> create recipe + connect ingredients.
  - `updateRecipe(id, payload)` -> upsert recipe_ingredients (transaction).
  - `publishRecipe(id)` -> set status + manage `published_at`.
- **PDF Action**:
  - Route handler checkt auth/slug.
  - Haalt samengestelde data (join ingredients) en stuurt naar PDF renderer.
  - Watermerk overlay (SVG/absolute positioned component).
  - Cache invalidatie bij recipe update.

### Nutrition Calculation

- Utility `calculateNutrition({ ingredients, servings })`.
- Per ingredient: `(grams / 100) * nutrient_per_100`.
- Aggregaties: totalen + per portie (delen door servings).
- Returns macros + micro's + totals per ingredient voor UI.

## Beveiliging & Compliance

- Middleware `middleware.ts` → check Supabase session voor `(dashboard)` segment.
- RLS enforced; server actions gebruiken `createServerClient` met cookies.
- Input validatie via zod + sanitizing (strip HTML).
- PDF downloads via signed URLs, expire < 1h.
- Logging van exports in `recipe_exports`.
- Rate limiting: Vercel Edge middleware of Supabase Edge function (TODO).

## Deployment & CI/CD

- Vercel project met environment variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (server actions, bewaar veilig)
  - `SUPABASE_JWT_SECRET`
  - `PDF_WATERMARK_URL` / `PDF_WATERMARK_TEXT`
  - `WEBSITE_URL`
- Supabase CLI voor migrations: `supabase db push`.
- GitHub Actions/ Vercel Previews → run `pnpm lint`, `pnpm test`, `pnpm vitest`.
- Playwright e2e op main/ nightly.

## Roadmap (technisch)

1. Repository bootstrap (pnpm, Next.js, Tailwind, ESLint, Prettier, Vitest).
2. Supabase CLI init, definieer schema + policies, migrations check-in.
3. Implement auth flow + protected routes.
4. Build ingredient CRUD UI + server actions.
5. Build recipe wizard + nutrition calculation utilities.
6. Public recipe pages + caching.
7. PDF render service + caching + watermerk.
8. Testing suite (unit + component + e2e).
9. Add analytics/logging, optimize performance.
10. UI polish met Radix/shadcn (fase 2).


