# Nuzlocke Tracker

## Run locally

Requirements: Node 22 (or another supported Next 15 Node version), npm, and PostgreSQL.

1. Create an empty PostgreSQL database (for example, `createdb -U postgres nuzlocke`).
2. From this directory, run `psql -U postgres -d nuzlocke -v ON_ERROR_STOP=1 -f db/schema.sql`.
3. Create `.env.local` with contents: `DATABASE_URL=postgresql://USER_NAME:USER_PASSWORD@localhost:5432/DATABASE_NAME SESSION_SECRET=replace-with-a-long-random-secret-at-least-32-characters`. Set `DATABASE_NAME` to your actual database name and `USER_NAME and USER_PASSWORD` to the proper user credentials.
4. Run `npm install`, then `npm run dev`.
5. Open http://localhost:3000. Register an account, choose Current run, and create a run.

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

- Pokémon rows are cached not prepopulated. `game_pokemon` records logged Pokémon, not a complete game Pokédex;
- Future encounters are fetched from PokéAPI by area and version, with method, conditions, chance and level range. The location list is regional, not guaranteed to include only areas accessible in the selected version. PokéAPI may lack data for newer games, gifts, starters and special encounters. Loading a whole region can take time.
- Badge data and battle results are manually entered because PokéAPI does not provide a complete trainer battle and gym progression catalog.
