# FreshMart — Maps & Location Features (Retail)

Location features for a neighbourhood supermarket chain (**FreshMart**, seeded with 8 branches across Ahmedabad, Gujarat): address autocomplete, nearest-branch finder, delivery-radius checks, interactive map view, resilient third-party API retries, secure webhooks, and SEO-friendly SSR/SSG public pages.

Built as **Task 3 (Stage 3 · Integrations)** of the 8th-semester B.Tech CSE internship at MaMo TechnoLabs LLP.

---

## Tech Stack

- **Framework:** Next.js `16` (App Router, TypeScript)
- **Styling:** Tailwind CSS `4`
- **Maps:** Leaflet
- **Third-Party Geocoding API:** Geoapify (sandbox/free tier)
- **Validation:** Zod
- **Icons:** Lucide React
- **Testing:** Vitest
- **Code Quality:** ESLint, Prettier

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

*(If you hit an optional peer dependency conflict between Vitest and `@types/node`, run `npm install --legacy-peer-deps`.)*

### 2. Configure environment variables

Copy the template and add your real Geoapify sandbox API key:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Update `GEOAPIFY_API_KEY` in `.env.local` with a free API key from [geoapify.com](https://www.geoapify.com/) (no credit card required). **Never commit `.env.local`.**

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle (SSR/SSG) |
| `npm start` | Run the production server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests once with Vitest |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run webhook:send` | *(Planned — Day 7)* Send signed sandbox webhook events |

---

## Environment Variables

See [`.env.example`](.env.example) for the complete list:

| Variable | Purpose |
| --- | --- |
| `GEOAPIFY_API_KEY` | Geoapify sandbox API key (server-side only) |
| `GEOAPIFY_BASE_URL` | Geoapify API base URL (`https://api.geoapify.com`) |
| `GEO_API_TIMEOUT_MS` | Request timeout for upstream calls (default `4000`) |
| `GEO_API_MAX_RETRIES` | Max retry attempts for transient upstream errors (default `2`) |
| `WEBHOOK_SECRET` | Shared HMAC-SHA256 secret for verifying incoming webhooks |
| `WEBHOOK_MAX_AGE_SECONDS` | Replay-protection window for webhook timestamps (default `300`) |
| `NEXT_PUBLIC_SITE_URL` | Canonical base URL for SEO metadata, sitemap, and JSON-LD |
| `GEO_SIMULATE_FAILURE` | Set to `true` to simulate upstream failures when testing retries |

---

## Current Project Structure

```text
task3-maps-location-features-retail/
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── data/
│   │   └── branches.ts           # 8 seeded Ahmedabad supermarket branches
│   └── lib/
│       ├── env.ts                # Typed server environment config
│       ├── types.ts              # Shared TypeScript interfaces
│       └── geo/
│           ├── distance.ts       # Haversine distance & delivery-radius rules
│           └── distance.test.ts  # Vitest unit tests (7 passing)
├── .env.example
├── .prettierrc
├── vitest.config.ts
└── package.json
```

---

## Build Progress (9-Day Plan)

- [x] **Day 1 — Foundation & Sandbox Setup:** Next.js + Tailwind + TS scaffold, ESLint, Prettier, Vitest, Zod, Leaflet, `.env.example`/`.env.local`, live Geoapify sandbox API key verified, 8 seeded Ahmedabad branches, Haversine distance engine & unit tests
- [ ] **Day 2 — SSR/SSG Public Pages & SEO Layer:** `/`, `/stores`, `/stores/[slug]`, `sitemap.xml`, `robots.txt`, JSON-LD `GroceryStore` schema
- [ ] **Day 3 — Geocoding & Address Autocomplete:** Server-side Geoapify proxy APIs + debounced autocomplete UI
- [ ] **Day 4 — Distance Calculation & Delivery-Radius Rules:** API endpoint + eligibility result panel
- [ ] **Day 5 — Interactive Map View:** Leaflet map with markers, delivery radius circles, user pin & list sync
- [ ] **Day 6 — Failure Handling, Timeouts & Retries:** `AbortController`, exponential backoff + jitter, fallback mode
- [ ] **Day 7 — Secure Webhooks:** HMAC-SHA256 verification, replay protection, idempotency & CLI test sender
- [ ] **Day 8 — Automated Tests & Developer Setup Guide:** Expanded Vitest coverage + `docs/INTEGRATION_SETUP.md`
- [ ] **Day 9 — End-to-End QA & Sandbox Recording:** Final polish & 3–5 min sandbox demo video

---

## License

Internship project — educational use.
