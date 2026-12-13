# Farsha Mountain Lounge: website (v2, "From sun to lanterns")

This is the website for Farsha Mountain Lounge and Farsha Beach Lounge on Um El-Sid Hill in Sharm El-Sheikh. It comes in English (`/`) and Arabic (`/ar`, right-to-left). The site switches between **Day** (the beach) and **Night** (the lantern-lit cliff) based on the time in Sharm El-Sheikh, and visitors can flip it with the lantern switch in the header.

The art direction and motion spec are in [`DESIGN.md`](./DESIGN.md). Screenshots are in [`screenshots/`](./screenshots).

## Stack

- **Next.js 16** (App Router, Turbopack), **React 19**, **TypeScript**
- **Tailwind CSS 4**: tokens live in `src/app/globals.css`; Day/Night is set by `html[data-mode]`
- **GSAP 3** with ScrollTrigger and SplitText, plus `@gsap/react`, **motion** (`motion/react`) for the menu and curtain, and **Lenis** (smooth scroll, mouse/trackpad only)
- **Sanity 6** with `next-sanity` 13: guest reviews, the new "Site settings" document, and the embedded Studio at `/studio`
- **next-auth 4** (Google provider with the Sanity adapter), unchanged from v1
- **EmailJS** for the contact form, unchanged from v1
- Fonts are OFL-licensed and self-hosted through @fontsource: Lalezar, Aref Ruqaa, Caveat Brush and Rubik

## Scripts

```bash
npm install
npm run dev         # http://localhost:3000
npm run build       # production build (works without any env vars)
npm start           # serve the build (e.g. PORT=3181 npm start)
npm run lint        # ESLint (flat config)
npm run typecheck   # tsc --noEmit
npm test            # booking logic unit tests (node --test)
npm run media       # re-compress images in public/ in place (sharp; idempotent)
node scripts/make-textures.mjs   # regenerate paper/wood textures and logo masks
```

Node 22 is required (`engines.node = 22.x`).

## Environment variables

None of these are needed for a build. Without them, the site still renders: reviews show an empty state, the Studio shows a setup notice, the contact form shows a friendly error that points to Instagram, and the beach booking form is replaced by "book on Instagram / WhatsApp" buttons. Set them in Vercel → Project → Settings → Environment Variables. Never commit them; `.env*` is git-ignored.

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project (reviews, site settings, Studio) |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity dataset, e.g. `production` |
| `SANITY_STUDIO_TOKEN` | Server-only token with **Editor** rights: review submissions, next-auth Sanity adapter, **beach bookings** (create + read private bookings, live availability). Online booking is off until it is set. |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID` | Contact form (EmailJS) |
| `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` | Contact form (EmailJS) |
| `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` | Contact form (EmailJS) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional guest sign-in (next-auth Google provider) |
| `NEXTAUTH_SECRET` / `NEXTAUTH_URL` | next-auth |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata and sitemap (defaults to the Vercel URL); also used for the Studio link in booking notifications |
| `RESEND_API_KEY` | Beach bookings: email to the supervisor via [Resend](https://resend.com) (recommended, the "guaranteed" channel) |
| `BOOKING_NOTIFY_EMAIL` | Beach bookings: who gets the email, comma-separated |
| `BOOKING_EMAIL_FROM` | Optional sender, e.g. `Farsha Bookings <bookings@yourdomain.com>` (needs a domain verified in Resend; defaults to `onboarding@resend.dev`, which only delivers to your own Resend account email) |
| `CALLMEBOT_WHATSAPP_PHONE` / `CALLMEBOT_API_KEY` | Optional WhatsApp message to the supervisor via CallMeBot (free, personal use) |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Optional Telegram message to the supervisor (free bot) |
| `GOOGLE_SHEETS_WEBHOOK_URL` / `GOOGLE_SHEETS_WEBHOOK_SECRET` | Optional: append every booking to a Google Sheet (Apps Script web app) |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | Optional: email each guest their ticket (and a note if they cancel) from this Gmail account. Use a Google **App Password**, not the account password |
| `WHATSAPP_TOKEN` / `WHATSAPP_PHONE_NUMBER_ID` / `WHATSAPP_TEMPLATE` | Optional: send each guest a WhatsApp confirmation through Meta's WhatsApp Cloud API. Needs an approved template, see `docs/beach-bookings.md` |
| `BOOKING_WEBHOOK_URL` / `BOOKING_WEBHOOK_SECRET` | Optional: POST every booking and cancellation as JSON to your own webhook, e.g. n8n → WhatsApp (see `docs/n8n/README.md`). Secret is sent in the `X-Farsha-Secret` header |

Each notification channel runs only when its variables are set, and a failing channel never fails the booking. Setup steps for every channel are in [`docs/beach-bookings.md`](./docs/beach-bookings.md).

## Structure

```
src/
  app/
    (en)/            English root layout: /, /reservations
    (ar)/ar/         Arabic root layout:  /ar, /ar/reservations
    (cms)/studio/    Embedded Sanity Studio
    api/             review submission, beach booking (+ availability), next-auth, Sanity sign-up
    global-not-found.tsx, robots.ts, sitemap.ts, globals.css
  content/site.ts    ALL copy (EN + AR), links, rules, gallery list, placeholders
  sections/          Hero, PaintedWords, Story, TwoFarshas, Walk (gallery), Notes, FindUs, pages
  components/
    layout/          SiteShell (html/head), Header, MobileMenu (portalled), Footer, AccountPanel
    mode/            Day/Night head script, useMode, ModeToggle (+ curtain)
    motion/          MotionRoot (GSAP/Lenis), PauseOffscreen, scroll helpers
    media/           LazyVideo, ArtImage (art-directed <picture>)
    ui/, forms/, reviews/
  libs/              Sanity clients (guarded), queries, apis, auth, metadata
schemas/             Sanity schemas: siteSettings, bookingSettings, booking, bookingDay, review, user
studio/              Studio structure, "Beach bookings" tool, .xlsx export
tests/               booking logic unit tests (npm test)
scripts/             optimize-media.mjs, make-textures.mjs
public/              assets/ (photos), videos/ (+ posters/), textures/, brand/ (logo masks)
```

## How to edit content

- **Copy, rules, gallery and captions** live in `src/content/site.ts`. Every string is an `{ en, ar }` pair, so edit both languages. To add a gallery photo, put it in `public/assets/` and add an entry to `walk.shots` with its aspect ratio (`w`/`h`).
- **Hours, phone, WhatsApp, email, exact map pin and a short notice** are edited in **Sanity Studio → Site settings** at `/studio`. Empty fields fall back to honest defaults: hours shows "Ask us on Instagram", and phone and WhatsApp buttons are hidden. Changes appear within about 5 minutes (ISR `revalidate = 300`).
- **Beach bookings**: guests book on `/reservations` (no login, no payment). The supervisor works in **Studio → Beach bookings** (top bar): see each slot fill up, flip **Close this day**, and **Download .xlsx** of the day. Time slots, capacity per slot, how far ahead guests can book and the max group size are in **Studio → Beach booking settings**. Full supervisor guide: [`docs/beach-bookings.md`](./docs/beach-bookings.md).
- **Reviews**: guests submit them from the "Leave us a note" form, which stores them in Sanity with `approved: false`. Tick **Approved** in Studio → Review to pin a review on the wall.
- **Videos**: keep them muted-friendly H.264 MP4. Re-encode new clips like this:
  `ffmpeg -i in.mp4 -an -vf "scale=1600:-2" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart out.mp4`
  (use `scale=720:-2` for vertical clips). Export a poster with `ffmpeg -i out.mp4 -frames:v 1 -q:v 3 poster.jpg`.

## Notes for maintainers

- Motion only runs after hydration (`MotionRoot` is rendered last on each page). Hidden-before-reveal styles apply only while `<html>` has `motion-ok`, and a 2.5 s failsafe reveals everything. With JS disabled or reduced motion on, nothing is ever hidden.
- No pins and no scrubbed text below 1024 px, and Lenis is not used on touch devices. Looping CSS animations pause when offscreen, and videos load only when visible, in the matching mode, and never with reduced motion or Data Saver.
- `middleware.ts` was renamed to `src/proxy.ts` (Next 16). It still protects `/users/*` with next-auth.
