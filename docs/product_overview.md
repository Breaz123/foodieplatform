# Influencer Recipe Platform – Product Overview

## Doelgroep en Persona's

- **Influencer (admin/creator)**: beheert alle ingrediënten en recepten. Heeft nood aan snelle invoer, overzichtelijke voedingswaarden en betrouwbare PDF-export voor klanten.
- **Klant/Volger (viewer)**: bekijkt recepten, filtert op doelen (bv. dieet), downloadt professioneel ogende PDF's met watermerk.
- **Platformbeheer (optioneel)**: monitort analytics, beheert Supabase configuratie en Vercel deployments.

## Primaire Use Cases

- **Ingredientbeheer**:
  - Nieuwe ingrediënten toevoegen met volledige voedingswaarden per 100 g.
  - Ingrediënten updaten/deactiveren; audit trail vision voor later.
  - Bulkimport via CSV (latere fase).
- **Receptbeheer**:
  - Recept aanmaken met meta-informatie (titel, beschrijving, categorie, cover image).
  - Ingrediënten koppelen met gramhoeveelheden.
  - Automatische berekening van macro- en microvoedingswaarden per recept en per portie.
  - Publicatie toggles (draft/published).
- **Klantinteractie**:
  - Recepten browsen met filters (ingredient, tags, macro ranges).
  - Receptdetailpagina met voedingswaarden per ingredient en totaal.
  - PDF-export met watermerk, caching per receptversie, beveiligde download.
  - Favorietenlijst en eventueel accountloos downloaden (met e-mail gate) – optioneel.

## UX Flow (hoog niveau)

1. **Login/Onboarding (Supabase email magic link)**:
   - Influencer logt in via `/login`.
   - Middleware checkt Supabase sessie; redirect naar dashboard.
2. **Dashboard**:
   - KPI-cards (aantal recepten, top ingrediënten).
   - Call-to-action knoppen voor nieuw ingrediënt/recept.
3. **Ingrediënt CRUD**:
   - Lijst met zoek/filter.
   - Detail drawer/form met validatie (Tailwind + zod).
   - Server actions voor create/update/delete → Supabase tables.
4. **Recept Wizard**:
   - Stap 1: meta (titel, beschrijving, cover upload via Supabase storage).
   - Stap 2: ingrediënten selecteren (combobox) + gram input.
   - Stap 3: automatisch berekende nutrition breakdown + portie instelling.
   - Stap 4: review & publish.
5. **Public Recipes**:
   - `/recipes` lijst (SSG/ISR met Supabase cache).
   - Detail view toont ingredient tabel met macronutrienten per ingredient en per portie.
   - `Download PDF` (server action/edge function) → watermerk overlay, persist naar storage, serve via signed URL.

## MVP Scope

- Supabase tabelstructuur volgens projectafspraken.
- Next.js App Router met basislayout (Tailwind).
- Ingredient CRUD + recept CRUD backend/server actions + UI.
- Nutrition berekening in server actions + client preview.
- Authenticated dashboard voor influencer; publieke receptenpagina.
- PDF export service met watermerk (server-side) en caching.

## Later Fase / Nice-to-have

- Radix/shadcn/ui theming.
- Analytics dashboards (Supabase Edge Functions + charts).
- Collaborators (meerdere influencers/teamleden).
- Commentaar/feedback van klanten.
- Integratie met externe API's voor ingredienten database.
- Mobile-first optimalisatie en offline caching.

## Open Vragen

- Hoe strikt moet PDF watermerk zijn? (positie, tekst, logo).
- Nodig voor multi-language? (NL/EN).
- Automatische portionering (aantal porties vs per individuele ingredient) – detailbespreking.
- Rate limiting / abuse preventie voor PDF-downloads.

## Referentie Links

- Supabase Auth docs: https://supabase.com/docs/guides/auth
- @react-pdf/renderer: https://react-pdf.org/
- Vercel serverless functions: https://vercel.com/docs/functions
- Tailwind best practices: https://tailwindcss.com/docs/utility-first


