# Nuzlocke Log — readable first draft

A Next.js App Router + React + Tailwind CSS application, using Node route handlers, PostgreSQL (`pg`), and PokéAPI v2. No PHP, ORM, or manually seeded Pokémon catalog. All application API responses are JSON.

## Run locally

Requirements: Node 22 (or another supported Next 15 Node version), npm, PostgreSQL, and internet access for npm and PokéAPI.

1. Create an empty PostgreSQL database named `nuzlocke` (for example, `createdb -U postgres nuzlocke`).
2. From this directory, run `psql -U postgres -d nuzlocke -v ON_ERROR_STOP=1 -f db/schema.sql`. This is an initial schema, not an existing-database migration. In pgAdmin you can instead execute the schema in the Query Tool for the empty database.
3. Copy `.env.example` to `.env.local` (`cp .env.example .env.local` on macOS/Linux; `Copy-Item .env.example .env.local` in PowerShell). Set `DATABASE_URL` to your actual database credentials and use a random secret (generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
4. Run `npm install`, then `npm run dev`.
5. Open http://localhost:3000. Register an account, choose Current run, and create a run.

For production compilation, run `npm run build` then `npm start`. Production session cookies require HTTPS. No deployment configuration is included.

## Walkthrough / manual smoke test

- Register user A, create a public run using `red` as game version. In Encounters, load game locations or type `kanto-route-1-area`. Log `pidgey`, level 3, caught. Pokémon name, sprite, species number, form and types come from PokéAPI.
- Edit the encounter: set status `party`, slot 1. Try to assign two Pokémon to slot 1; expect a conflict. For an evolution, enter the new Pokémon slug and level. To mark a death, set status `fainted` and fill in the cause and memorial. Confirm the graveyard updates.
- In Future encounters, search `kanto-route-1-area` or `kanto-route-2-south-towards-viridian-city-area`. The API filters encounters by the selected game version. An empty result may reflect unavailable upstream data, not an impossible encounter.
- Log a battle, badge and level cap; edit rules; publish an update. Mark the run completed and confirm it remains in My current & past runs.
- In a separate browser session, register user B. Follow A, check Following, open A's run and comment. Switch A's visibility to followers_only, confirm B can read; unfollow B from B's session and confirm B cannot read it. Switch to private and confirm only A can read. Attempt to modify A's run from B's session; expect 403 or 404.

## Structure

```text
app/page.js                 Main navigation and page state
app/api/auth/               Registration, login and sessions
app/api/catalog/            PokéAPI endpoints
app/api/runs/               Run endpoints (one route per feature)
app/api/follow/             Follow/unfollow
app/api/comments/           Comments
app/api/feed/               Social feed
components/                 Shared forms, posts, Pokémon cards
components/run/             One component per run tab
lib/client.js               Browser-side JSON requests and form helpers
lib/http.js                 Shared server response and access checks
lib/db.js                   PostgreSQL queries and transactions
lib/auth.js                 Cookie sessions
lib/poke.js                 PokéAPI integration
 db/schema.sql              Formatted PostgreSQL schema
```

Start reading at `app/page.js`, then follow a tab into `components/run/`. For a save operation, follow its API URL into `app/api/`. SQL is kept next to the corresponding endpoint, using parameterized queries. Shared authentication and database functions are under `lib/`.

## JSON API overview

| Method | Path (under /api) | Purpose |
|---|---|---|
| POST | auth/register, auth/login, auth/logout | Authentication |
| GET | auth/me | Session profile |
| GET | catalog/games | PokéAPI versions |
| GET | catalog/pokemon?name=pikachu | Pokémon lookup |
| GET | catalog/areas?version=red | Region location areas |
| GET | catalog/possible?run=1&area=kanto-route-1-area | Version-specific encounters |
| GET | users | Discover accounts |
| POST | follow/:userId | Follow/unfollow (`follow: true/false`) |
| GET | feed?following=true | Updates and comments |
| POST | comments/:postId | Add comment |
| GET/POST | runs | List/create runs; `?mine=true` filters own runs |
| GET | runs/:id | Run detail |
| POST | runs/:id/settings | Status, visibility, name, description |
| POST | runs/:id/rules | Ruleset |
| POST | runs/:id/encounters | Log encounter |
| POST | runs/:id/pokemon/:encounterId | Edit encounter, team, evolution, death |
| POST | runs/:id/battles | Record battle |
| POST | runs/:id/badges | Record earned badge |
| POST | runs/:id/posts | Publish update |

## Draft decisions and limitations

- PostgreSQL chosen because the supplied schema uses PostgreSQL enums, serial and JSONB. Preserves all original tables; adds `games.pokeapi_version`, `game_locations.pokeapi_area`, and `pokemon.pokeapi_id`. Pokémon rows are cached on demand, not prepopulated. `game_pokemon` records logged Pokémon, not a complete game Pokédex; `location_pokemon` is retained for future caching and not populated in this draft.
- Future encounters are fetched from PokéAPI by area and version, with method, conditions, chance and level range. The location list is regional, not guaranteed to include only areas accessible in the selected version. No route progression, encounter order, or automatic story unlocks. PokéAPI may lack data for newer games, gifts, starters and special encounters. Loading a whole region can take time. No live external requests were available during development here.
- Badge/gym leader metadata and battle results are manually entered because PokéAPI does not provide a complete trainer battle and gym progression catalog. Shared badge definitions use the first logged definition for that game and number. Battle/badge/post optional foreign-key links and image uploads are not exposed in the initial UI.
- Rules are primarily a journal/checklist. One ordinary encounter per location, shiny/bonus exceptions, unique party slots, and no revival of fainted Pokémon are enforced. Dupes, level cap, legal evolutions, and game-specific rules are not automatically validated. A location area is treated as a location; multiple areas of one named route may need grouping later.
- Authentication uses bcrypt and signed HTTP-only cookies. SQL values are parameterized; server checks ownership and visibility. Production work still needed: rate limiting, email verification, account recovery, moderation, pagination, stronger validation and CSRF hardening. No public deployment recommended as-is.
- This is a first-draft source package, not a verified production build. Syntax checks only; run the manual smoke tests above against your own PostgreSQL and PokéAPI connection.

### Optional Docker database

If you have Docker Compose, `docker compose up -d db` starts a local PostgreSQL 16 instance and initializes the schema on first launch. In this case skip steps 1–2 and use the example database URL. The example credentials are for local development only.
