# जालना लोकज्योत (Jalna Lokjyot) — Frontend (`lokjalna`)

> **AI & Developer Guide**: This README documents the design system, color palette, typography, folder structure, coding conventions, and API integration patterns of the Next.js frontend so any developer or AI assistant can work consistently without breaking existing conventions.

---

## 1. Tech Stack
- **Framework**: Next.js 15 (App Router, JavaScript with `jsconfig.json` `@/*` → `./src/*`)
- **UI & Styling**: Tailwind CSS (`darkMode: "class"`), CSS Custom Properties (`src/app/globals.css`), `lucide-react` icons, `framer-motion` animations
- **HTTP Client**: Centralized services in `src/utils/services/` using `axios` (with `withCredentials: true` + `Authorization: Bearer`) and `fetch` for SSR/ISR reads
- **Rich Text & Inputs**: `react-quill-new`, `react-select`

---

## 2. Design System, Theme & Color Palette

All semantic theme colors are defined as RGB space-separated CSS variables in `src/app/globals.css` and mapped in `tailwind.config.js` so Tailwind opacity modifiers (`bg-paper/95`, `border-rule/70`) work in both **Light** and **Dark** modes.

### Brand Colors
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `brand` (DEFAULT) | `#B91C1C` | Primary CTA buttons, active nav indicators, category badges, breaking alerts |
| `brand.hover` | `#991B1B` | Hover state for primary brand buttons |
| `brand.saffron` | `#D97706` | Editorial highlights, secondary accents |

### Semantic Light & Dark Theme Tokens (`globals.css`)
| CSS Variable | Tailwind Utility | Light Mode (RGB / Approx Hex) | Dark Mode (RGB / Approx Hex) |
| :--- | :--- | :--- | :--- |
| `--color-paper` | `bg-paper` | `250 250 248` (`#FAFAF8`) | `12 13 16` (`#0C0D10`) |
| `--color-paper-subtle` | `bg-paper-subtle` | `243 241 236` (`#F3F1EC`) | `24 26 32` (`#181A20`) |
| `--color-paper-card` | `bg-paper-card` | `255 255 255` (`#FFFFFF`) | `20 22 27` (`#14161B`) |
| `--color-ink` | `text-ink` | `17 24 39` (`#111827`) | `243 244 246` (`#F3F4F6`) |
| `--color-ink-secondary` | `text-ink-secondary` | `55 65 81` (`#374151`) | `209 213 219` (`#D1D5DB`) |
| `--color-ink-muted` | `text-ink-muted` | `107 114 128` (`#6B7280`) | `156 163 175` (`#9CA3AF`) |
| `--color-ink-faint` | `text-ink-faint` | `156 163 175` (`#9CA3AF`) | `107 114 128` (`#6B7280`) |
| `--color-rule` | `border-rule` | `229 226 218` (`#E5E2DA`) | `39 42 52` (`#272A34`) |
| `--color-brand-light` | `bg-brand-light` | `254 242 242` (`#FEF2F2`) | `69 10 10` (`#450A0A`) |
| `--color-saffron-light` | `bg-saffron-light` | `255 251 235` (`#FFFBEB`) | `69 26 3` (`#451A03`) |

### Grayish Auth Split-Screen Palette (`src/components/auth/AuthShell.jsx`)
- **Light Mode**: Outer canvas `#ECEEF2`, elevated split card `bg-zinc-50` / `bg-white`, right showcase `bg-zinc-100/90`, borders `border-zinc-200/90`, box shadow `shadow-[0_24px_60px_rgba(15,23,42,0.12)]`.
- **Dark Mode**: Outer canvas `#0F1116`, elevated split card `#161920`, right showcase `#1B1F27`, borders `border-zinc-800`, box shadow `shadow-[0_24px_70px_rgba(0,0,0,0.65)]`.

### Typography (`src/app/layout.js`)
- **Body / UI Sans**: `Plus Jakarta Sans` (`--font-sans`) + `Noto Sans Devanagari` (`--font-devanagari` for Marathi text)
- **Editorial Headlines**: `Newsreader` (`--font-serif`, use `font-serif` on article titles, section headers, and auth titles)
- **Monospace**: `GeistMonoVF` (`--font-geist-mono`)

---

## 3. Folder Structure & Coding Patterns

```
src/
├── app/
│   ├── (website)/          # Public news portal (uses Navigation + Footer layout)
│   │   ├── page.js         # Editorial homepage (Breaking, Hero, Popular, Regional, Categories, Newsletter)
│   │   ├── news/[list_slug]/           # Dynamic list pages (latest, districts, category, articles, local-news, author-news)
│   │   ├── news/[list_slug]/[detail_slug]/ # Article detail + Bookmark + View Tracker + Weighted Related Stories
│   │   ├── our-writers/    # Founder & Writers directory
│   │   ├── profile/        # Dedicated Reader Dashboard (Overview, Bookmarks, Preferences, Settings)
│   │   ├── faq/            # Categorized FAQ accordion
│   │   ├── privacy-policy/ # DPDP Act 2023 & IT Rules 2021 compliant Privacy Policy
│   │   ├── terms-and-conditions/
│   │   ├── about-us/ & contact-us/ & search/
│   ├── (dashboard)/dashboard/ # Staff/Admin CMS (guarded by src/utils/Auth.js)
│   │   ├── news/, articles/, categories/, tags/, submissions/, users/, faqs/, notifications/
│   └── login/, signup/, otp-login/, forgot-password/, reset-password/ # Auth routes
├── components/             # Reusable primitives (ui/, auth/, navigation/, footer/, news/, dashboard/, form/, theme/)
├── ui/                     # Page-level UI modules (home/, news-detail/, news-list/, our-writers/, faq/, login/, dashboard/)
└── utils/
    ├── Auth.js             # Role-based CMS guard (admin, editor, writer, publisher)
    ├── services/           # Centralized API clients (auth, reader, news, faq, location, push, dashboard)
    ├── hooks/              # usePushNotifications.js
    └── helper/             # localStorage.js, dateFormater.js, SEOJsonLd.js, transformToOptions.js
```

### Coding Rules for Contributors & AI Bots
1. **Keep repositories separate**: Never merge `lokjalna` and `lokjyot-api`. All backend calls go through `src/utils/services/*`.
2. **Respect Theme Tokens**: Always use semantic classes (`bg-paper`, `bg-paper-card`, `text-ink`, `text-ink-muted`, `border-rule`, `bg-brand`) or explicit `dark:` variants so both light and dark modes work seamlessly.
3. **Auth & RBAC**:
   - Manual `/signup` does **not** show Google Login and requires Email OTP verification.
   - `/login` provides a single **Continue with Google** button plus Email + Password → Email OTP verification.
   - Redirects: `admin`/`editor`/`writer` → `/dashboard`; `reader` → `/profile`.
4. **Animations**: Use `framer-motion` with subtle, GPU-friendly transforms (`y`, `opacity`, `scale`) and respect `useReducedMotion()` where applicable.

---

## 4. Environment Variables & Commands
Copy `.env.example` to `.env.local` and configure:
- `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:3000/api/v1`)
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
- Legal contact variables (`NEXT_PUBLIC_PUBLISHER_NAME`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_GRIEVANCE_OFFICER`, `NEXT_PUBLIC_REGISTERED_ADDRESS`)

```bash
npm install
npm run dev     # Start Next.js dev server
npm run build   # Production build & lint/type check
npm run lint    # ESLint check
```
