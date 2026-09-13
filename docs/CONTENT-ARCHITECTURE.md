# CONTENT & DATA ARCHITECTURE — IMPORTANT

This document describes how club content is separated from UI code in the F.C. Arminia Tegel website, and how we plan to migrate dynamic content to Supabase later **without rewriting the frontend**.

> **Before making future changes to teams, trainers, news, sponsors or other frequently changing club information, check this documentation and preserve the separation between data and presentation.**

---

## Architecture overview

```
CURRENT (local):

  lib/data/*          ← structured local content (source of truth offline)
        ↓
  lib/content/*       ← data access layer (getTeams, getPosts, …)
        ↓
  pages / components  ← presentation only
        ↓
  UI

FUTURE (Supabase):

  Supabase            ← database
        ↓
  lib/content/*       ← same public API, different provider implementation
        ↓
  pages / components  ← unchanged
        ↓
  UI
```

**Rule:** Pages and components import from `@/lib/content`, **not** from `@/lib/data/*` directly.

Sanity CMS remains a secondary source for some content (site settings, CMS posts). The content layer merges Sanity + local fallbacks where applicable.

---

## Where data lives today

| Area | Local data files | Access functions |
|------|------------------|------------------|
| Site settings (name, contact, social) | `lib/data/fallback.ts` | `getSiteSettings()`, `getLocalSiteSettings()` |
| News / articles (metadata) | `lib/data/fallback.ts` | `getPosts()`, `getPostBySlug()`, `getPostSlugs()` |
| News / articles (full body) | `lib/data/postArticles.ts` | `getPostArticleBody()`, `hasLocalPostBody()`, `resolvePostBodySource()` |
| Post links / redirects | `lib/data/postLinks.ts` | `getPostHref()`, `getPostRedirectHref()` |
| Teams (list) | `lib/data/teams.ts`, `lib/data/fallback.ts` | `getTeams()`, `getTeamBySlug()`, `getTeamSlugs()`, `sortTeamsByAge()` |
| Team profiles & detail | `lib/data/teamProfiles.ts`, `lib/data/teamCoaches.ts` | `getTeamProfile()`, `getTeamDetail()` |
| Trainers (registry) | `lib/data/trainers.ts` | `getTrainers()`, `getTrainer()`, `getTeamCoaches()`, `getTeamCoachesForSlug()` |
| Board / Vorstand | `lib/data/board.ts` | `getBoardMembers()`, `getBoardMeta()` |
| Sponsors | `lib/data/sponsors.ts` | `getSponsors()`, `getSponsorTierLabel()` |
| Club history | `lib/data/clubHistory.ts` | `getClubHistory()` |
| Training schedule | `lib/data/trainingPlan.ts` | `getTrainingPlan()`, `getTrainingFieldInfo()`, `getTrainingLocation()` |
| Page copy (Verein hub, Mitmachen, identity strip) | `lib/data/pages/*.ts` | `getVereinSections()`, `getMitmachenPaths()`, `getIdentityStripItems()`, … |
| Documents list | `lib/data/documents.ts` | `getDocuments()` |
| Legal pages | `lib/data/legal.ts` | `getLegalPage()` |
| Fussball.de widgets | `lib/data/fussballWidgets.ts` | `getTeamFussballProfileUrl()`, `FUSSBALL_CLUB_URL` |

**Public entry point:** `lib/content/index.ts` re-exports all access functions and key types.

**Types:** Domain interfaces live in `lib/types.ts` (`Team`, `Trainer`, `Post`, `Sponsor`, `BoardMember`, etc.).

---

## Who consumes the data layer

Typical consumers (all via `@/lib/content`):

- **Homepage sections:** `WelcomeSection`, `IdentityStrip`, `HomeTeamsGrid`, `HomeFeed`, `SponsorsSection`, …
- **Aktuelles:** `app/(site)/aktuelles/page.tsx`, `app/(site)/aktuelles/[slug]/page.tsx`, `FallbackPostBody`
- **Mannschaften:** `TeamsSection`, `app/(site)/mannschaften/[slug]/page.tsx`, `TeamRosterList`, `TeamTrainingPanel`, `TeamCompetitionSection`
- **Verein:** `VorstandContent`, `ClubHistoryContent`, `TrainingScheduleTable`, `MitgliedschaftContent`, Verein hub pages
- **Layout / SEO:** `app/layout.tsx`, `Footer`, `FindUsSection`
- **Maintenance:** `app/maintenance/page.tsx` (uses `getLocalSiteSettings()`)

Legacy shim: `lib/sanity/queries.ts` re-exports from `@/lib/content` for backward compatibility.

---

## What should remain static (not in data files)

Do **not** move every string into data. Keep in components / config when it is:

- UI labels, button text, navigation labels
- Layout structure, design tokens, accessibility labels
- Fixed technical configuration (env vars, API routes, Resend setup)
- Legal boilerplate placeholders until replaced by counsel
- One-off marketing copy that is unlikely to change independently of a redesign

**Test:** *Would someone from the Vorstand reasonably want to change this without editing a React component?*  
If yes → data layer. If no → keep in code.

---

## Intended Supabase migration (planning only)

**Do not implement yet.** When ready, Supabase replaces the **provider** behind `lib/content/*`. UI code stays the same.

### Proposed tables

| Table | Purpose | Notes |
|-------|---------|-------|
| `teams` | Mannschaften (G1–D2, slugs, age groups, descriptions) | Maps to `Team` / `TeamDetail` |
| `trainers` | Trainer/coach records (name, role, contact if needed) | Central registry; avoid duplicating names in team rows |
| `team_trainers` | Many-to-many: team ↔ trainer | Replaces `teamCoachAssignments` in `trainers.ts` |
| `news` | Articles (slug, title, date, category, excerpt, image, body, published) | Replaces `fallbackPosts` + `postArticles` for dynamic news |
| `events` | Termine / Veranstaltungen | Future; Sanity may still serve some events until migrated |
| `sponsors` | Sponsor name, logo, URL, tier | Replaces `lib/data/sponsors.ts` |
| `board_members` | Vorstand (optional; may stay local longer) | Links to `trainers` where same person |
| `site_settings` | Club contact, hours, social (optional singleton) | May overlap with Sanity; pick one CMS eventually |

### Relationships

- **teams → team_trainers → trainers** — a team can have multiple coaches; a coach can appear on multiple teams.
- **news → category** — category as enum or lookup table.
- **sponsors → tier** — sponsorship level (Hauptsponsor, Partner, …).

### Integration point

Implement Supabase queries inside `lib/content/` modules (e.g. `posts.ts`, `teams.ts`) or a new `lib/content/providers/supabase.ts`. Keep function signatures stable:

```ts
// Today
export async function getPosts(): Promise<Post[]> { /* local + Sanity */ }

// Future — same export, different implementation
export async function getPosts(): Promise<Post[]> { /* Supabase */ }
```

Pages should continue calling `getPosts()` from `@/lib/content`.

---

## Adding or changing content (developer checklist)

1. **Find the right data file** in `lib/data/` (see table above).
2. **Update types** in `lib/types.ts` if the shape changes.
3. **Expose via** `lib/content/<module>.ts` if a new getter is needed.
4. **Re-export** from `lib/content/index.ts`.
5. **Do not** embed club facts in React components.
6. **Avoid duplication** — trainer names, team slugs, and contact info should have one source of truth (e.g. trainers registry referenced by board and teams).
7. **Run** `npm run build` before merging.

---

## Sanity vs local vs future Supabase

| Content | Primary today | Future |
|---------|---------------|--------|
| Posts (when CMS filled) | Sanity | Supabase (optional retirement of Sanity for news) |
| Posts (fallback bodies) | Local `postArticles.ts` | Supabase |
| Teams / trainers / sponsors | Local | Supabase |
| Site settings | Sanity with local fallback | Supabase or Sanity (choose one) |
| Training times | Local `trainingPlan.ts` | Supabase or local (changes infrequently) |
| Club history | Local | Likely stays local |

---

## File map (quick reference)

```
lib/
  types.ts                 # Shared TypeScript interfaces
  data/                    # Local content (edit club facts here)
    trainers.ts
    teams.ts
    teamProfiles.ts
    teamCoaches.ts
    board.ts
    sponsors.ts
    postArticles.ts
    postLinks.ts
    clubHistory.ts
    trainingPlan.ts
    fallback.ts
    pages/
      home.ts
      verein.ts
      mitmachen.ts
  content/                 # Data access layer (import from pages/components)
    index.ts               # Public API
    posts.ts
    teams.ts
    trainers.ts
    board.ts
    sponsors.ts
    club.ts
    site.ts
    documents.ts
    legal.ts
    providers/
      sanity.ts
```

---

*Last updated: content architecture refactor preparing for Supabase integration.*
