-- Ingredients table
create table if not exists public.ingredients (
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
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Recipes table
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) not null,
  title text not null,
  slug text unique not null,
  description text,
  cover_url text,
  servings int default 1 check (servings > 0),
  status text default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Recipe ingredients table
create table if not exists public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid references public.recipes(id) on delete cascade,
  ingredient_id uuid references public.ingredients(id),
  grams numeric(8,2) not null check (grams > 0),
  created_at timestamptz default now()
);

-- Recipe exports cache table
create table if not exists public.recipe_exports (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid references public.recipes(id) on delete cascade,
  pdf_url text not null,
  watermark_version text not null,
  generated_at timestamptz default now(),
  checksum text
);

-- Updated timestamps
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_recipes_updated_at
before update on public.recipes
for each row
execute procedure public.set_updated_at();

create trigger set_ingredients_updated_at
before update on public.ingredients
for each row
execute procedure public.set_updated_at();

-- Row level security
alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_exports enable row level security;

-- RLS Policies (basic scaffolding)
create policy "Ingredients are viewable by owner"
on public.ingredients
for select using (auth.uid() = owner_id);

create policy "Ingredients can be modified by owner"
on public.ingredients
using (auth.uid() = owner_id);

create policy "Recipes are viewable by owner"
on public.recipes
for select using (auth.uid() = owner_id);

create policy "Recipes are viewable when published"
on public.recipes
for select using (status = 'published');

create policy "Recipes can be modified by owner"
on public.recipes
using (auth.uid() = owner_id);

create policy "Recipe ingredients follow recipe ownership"
on public.recipe_ingredients
using (
  auth.uid() = (
    select owner_id from public.recipes where id = recipe_id
  )
);

create policy "Recipe exports viewable by owner"
on public.recipe_exports
for select using (
  auth.uid() = (
    select owner_id from public.recipes where id = recipe_id
  )
);

