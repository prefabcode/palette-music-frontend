# Palette Music — Frontend (Vibe Coded)

**Warning**: Front-end layer for this was vibe-coded with Claude. It drives hand-coded backend API layer found here:
https://github.com/prefabcode/palette-music-api

Vue 3 + TypeScript + SCSS single-page app for Palette Music. Users sign in with
Google, browse curated album lists (by decade / year), and mark albums as
**listened** and **favorited**. Mobile-first, dark theme.

## Stack
- **Vue 3** (Composition API, `<script setup>`) + **TypeScript**
- **Vite** build tooling
- **Pinia** (state) + **Vue Router** (routing + auth guard)
- **SCSS** with a design-tokens layer (`src/styles/_tokens.scss`)
- **Google Identity Services** for sign-in (Google `id_token` / JWT)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment. Copy `.env.example` to `.env` and fill in:
   ```
   VITE_GOOGLE_CLIENT_ID=<your Google OAuth Web client id>.apps.googleusercontent.com
   VITE_API_BASE_URL=/api/v1
   ```
   - The Google **Authorized JavaScript origins** must include `http://localhost:5173`.
3. Run the backend (dev: `https://localhost:7001`). Vite proxies `/api` to it
   with `secure: false` so the self-signed cert is accepted (see `vite.config.ts`).
4. Start the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:5173.

## Scripts
- `npm run dev` — dev server
- `npm run build` — type-check (`vue-tsc`) + production build
- `npm run type-check` — types only
- `npm run preview` — preview the production build

## Project layout
```
src/
  api/          # typed fetch client + endpoint modules (user, lists, albums)
  services/     # Google Identity Services wrapper
  stores/       # Pinia stores (auth, lists)
  composables/  # useStreamers (preferred/overflow), useSwipe (mobile)
  components/   # base/ UI + feature components
  pages/        # Landing, Browse, ListDetail, NotFound
  router/       # routes + auth guard
  styles/       # _tokens, _mixins, global (auto-injected via Vite)
  utils/        # jwt helpers
```

