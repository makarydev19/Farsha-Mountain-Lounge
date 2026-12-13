# Beach bookings: supervisor guide and setup

Guests book the Beach Lounge on **/reservations** (English) and **/ar/reservations** (Arabic). They pay nothing and do not need an account. They pick a day, a time slot and a number of persons, then give their name, a WhatsApp number, and optionally an email and a note. A guest who is signed in with Google gets their name and email filled in for them.

---

## For the supervisor (day to day)

Open **`/studio`** and sign in.

### See today's bookings
Click **Beach bookings** in the top bar of the Studio, next to "Structure" and "Vision".
- It opens on **today** (Sharm time). Use the arrows, the date box or the "next 14 days" strip to change the day.
- Each time slot shows `booked / capacity` persons and lists its bookings. Tap a phone number to open WhatsApp with that guest, and tap a name to open the booking.
- The page updates by itself when a new booking comes in.

### Close a day (fully booked, private event, bad weather…)
In **Beach bookings**, pick the day and switch on **Close this day**. Guests can no longer book that date, and the change applies to new bookings immediately. Switch it off to open the day again.
(The same switch lives in **Structure → Booking days (closures)**. It applies straight away, with no Publish button.)

A **slot closes by itself** when it is full. Capacity is counted in **persons**, not in bookings.

### Download the day as Excel
In **Beach bookings**, pick the day and click **Download .xlsx**. The file is built from live data at the moment you click, so it is always up to date. It has these columns: date, time slot, name, persons, phone/WhatsApp, email, status, reference, guest note, staff note and booked-at. Totals per slot are at the bottom.

### Cancel, mark arrived or no-show
Open the booking (from the tool or from **Structure → Beach bookings → Today / Tomorrow / Upcoming…**) and change **Status**. **Cancelled** frees the spots for other guests. Changes save instantly.

### Change time slots, capacity and rules
Go to **Structure → Beach booking settings**, then press **Publish**:
- **Time slots**: start/end (24h, e.g. `09:00`–`12:00`), **capacity (persons)**, "Offered" on/off, and optional English/Arabic labels. Leave the list empty to use 9–12, 12–3 and 3–6 with 40 persons each.
- **Book at least … days ahead**: `1` = from tomorrow (the beach rule says "a day in advance"); `0` = same day too (a slot then closes once it starts).
- **Booking opens … days ahead**: default 60.
- **Max persons per booking**: default 10. Bigger groups are asked to message you.
- **Online booking is on**: switch off to pause all online bookings.

**Set up the slot list once, before launch.** Bookings remember the id of their slot. If you delete a slot, or save your own list for the first time while bookings already exist on the built-in 9–12 / 12–3 / 3–6 slots, those bookings still show in the day view and the Excel file (marked "old slot"), but they no longer count toward the new slots' capacity. If a slot's time changes later, add a new slot and switch the old one's "Offered" off. Do not delete it.

---

## One-time setup (developer / owner)

### 1. Sanity (required for online booking)
1. In [sanity.io/manage](https://www.sanity.io/manage) → your project → **API → Tokens**, create a token with **Editor** permissions.
2. Set it as `SANITY_STUDIO_TOKEN` in Vercel (Production + Preview), together with `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`. Redeploy.
3. Without the token, the reservations page shows "book on Instagram / WhatsApp" buttons instead of the form.

**Privacy.** Bookings contain names and phone numbers. The website creates every booking with an ID under the `booking.` path (for example `booking.3f2c…`). Sanity's fixed access rules give unauthenticated requests read access to root-path document IDs only. Documents whose ID contains a `.` (such as drafts and `booking.*`) need a token, even in a public dataset. Studio's "Create" and "Duplicate" are disabled for bookings, because they would create public root-path IDs. The site reads bookings only on the server, with the token. The browser only ever receives counts and closed flags.

Check it once after going live. This request has no token and must return `"result":[]`:

```bash
curl "https://<PROJECT_ID>.apicdn.sanity.io/v2025-01-01/data/query/<DATASET>?query=*%5B_type%3D%3D%22booking%22%5D%7B_id%7D"
```

Do **not** add "Booking" documents by hand through the Sanity API without the `booking.` ID prefix. Settings and closure documents contain no guest data, and they are public.

### 2. Email to the supervisor (recommended): Resend
1. Create a free account at [resend.com](https://resend.com), then go to **API Keys → Create** and copy the key into `RESEND_API_KEY`.
2. Set `BOOKING_NOTIFY_EMAIL` to the supervisor's address (you can list several, separated by commas).
3. Without a verified domain, Resend only delivers mail from `onboarding@resend.dev` **to the email address you signed up with**. To send to any address, verify your domain under **Domains** (add the DNS records it shows) and set `BOOKING_EMAIL_FROM`, for example `Farsha Bookings <bookings@farsha.com>`.
4. The email has the guest's email as Reply-To, so the supervisor can answer directly.

### 3. WhatsApp to the supervisor (optional): CallMeBot
CallMeBot is free, but **for personal use only** and can be slow, so treat it as a bonus channel next to email.
1. From the supervisor's WhatsApp, follow the activation steps on [callmebot.com](https://www.callmebot.com) (WhatsApp API). You add their number and send it the activation message, and it replies with an **API key**.
2. Set `CALLMEBOT_WHATSAPP_PHONE` to the supervisor's number in international format (e.g. `+201012345678`), and `CALLMEBOT_API_KEY` to the key you received.

For an official WhatsApp sender, you would use Twilio or the Meta WhatsApp Cloud API. Both need a business account and approved message templates. They are not wired in here.

### 4. Telegram to the supervisor (optional, free and reliable)
1. In Telegram, talk to **@BotFather**, send `/newbot` and copy the **token** into `TELEGRAM_BOT_TOKEN`.
2. Send any message to your new bot (or add it to the staff group). Then open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `message.chat.id` into `TELEGRAM_CHAT_ID`.

### 5. Google Sheet that fills itself (optional)
Each new booking is appended as a row. Cancellations are **not** synced, so the Studio **Download .xlsx** stays the source of truth.

1. Create a Google Sheet, then go to **Extensions → Apps Script**, and paste this:

```js
// Farsha beach bookings → this spreadsheet. Deploy as a Web app (see the steps below).
const SECRET = 'change-me-to-a-long-random-string' // same value as GOOGLE_SHEETS_WEBHOOK_SECRET
const HEADERS = ['Booked at', 'Date', 'Time slot', 'Name', 'Persons', 'Phone / WhatsApp', 'Email', 'Note', 'Reference']

// Keep values as text: "+2010…" must not become a number, "=…" must never run as a formula.
function text(v) {
  const s = String(v == null ? '' : v)
  return /^[=+\-@]/.test(s) ? "'" + s : s
}

function doPost(e) {
  const data = JSON.parse(e.postData.contents)
  if (SECRET && data.secret !== SECRET) return ContentService.createTextOutput('forbidden')
  const book = SpreadsheetApp.getActiveSpreadsheet()
  const sheet = book.getSheetByName('Bookings') || book.insertSheet('Bookings')
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS)
    sheet.setFrozenRows(1)
  }
  sheet.appendRow([
    text(data.createdAt), text(data.date), text(data.slot), text(data.name), Number(data.persons) || 0,
    text(data.phone), text(data.email), text(data.note), text(data.ref)
  ])
  return ContentService.createTextOutput('ok')
}
```

2. Click **Deploy → New deployment → Select type: Web app**, set **Execute as: Me** and **Who has access: Anyone**, then click **Deploy** and authorise.
3. Copy the **Web app URL** (it ends in `/exec`) into `GOOGLE_SHEETS_WEBHOOK_URL`, and the secret into `GOOGLE_SHEETS_WEBHOOK_SECRET`.
4. If you edit the script later, deploy a **new version** (Deploy → Manage deployments → Edit → New version), or the old code keeps running.

---

## Coming soon switch

Online booking is **off** ("coming soon") unless `BOOKING_OPEN=true` is set in Vercel (Production) and the site is redeployed. While off, `/reservations` shows a "coming soon" card with the Instagram / Facebook buttons instead of the form, and `/api/booking` and `/api/booking/availability` answer `503 coming_soon`. Existing tickets and cancel links keep working.

## Email with the day's Excel sheet

When `RESEND_API_KEY` and `BOOKING_NOTIFY_EMAIL` are set, every new booking and every guest cancellation emails the supervisor with **`farsha-beach-bookings-<date>.xlsx` attached**: all bookings for that day, grouped by time slot, cancelled ones struck through, with totals per slot. Same layout as the Studio "Download Excel" button. If building the file fails, the email still goes out without it.

## Guest ticket and confirmation email

- After booking, the guest sees a **ticket** (day, time, persons, name, reference) with **Save as image**, **Google Calendar** and **Apple / Outlook calendar (.ics)** buttons. The same ticket can be reopened at `/reservations/ticket?b=…&t=…` (signed like the cancel link).
- If the guest typed an email and `GMAIL_USER` + `GMAIL_APP_PASSWORD` are set, they get a confirmation email in their language with links to the ticket and to cancel, and another email if they cancel.
- **Gmail App Password:** in the Google account, turn on **2-Step Verification**, then open <https://myaccount.google.com/apppasswords>, create one named "Farsha website", and paste the 16-letter password into `GMAIL_APP_PASSWORD` in Vercel. Gmail allows about 500 emails a day.

## Guest WhatsApp confirmation (Meta WhatsApp Cloud API)

When `WHATSAPP_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` are set, every new booking sends the guest a WhatsApp message from the lounge's own number, in their language, with a link to the ticket. Cancellations send nothing. Meta charges a small fee per confirmation (a "utility" message); check the current price for Egypt on Meta's pricing page.

1. Go to <https://developers.facebook.com/apps>, create an app of type **Business**, and add the **WhatsApp** product. Connect your Meta Business account.
2. In **WhatsApp → API Setup**, add the lounge's phone number and verify it with the SMS code. That number can no longer be used in the normal WhatsApp app, so use a number you don't chat from (or use WhatsApp Business's coexistence option if Meta offers it to you). Copy the **Phone number ID**.
3. Make a permanent token: **Business settings → Users → System users → Add** (role Admin) → **Assign assets** → your app (full control) and your WhatsApp account → **Generate token** with `whatsapp_business_messaging` and `whatsapp_business_management`, expiry **Never**.
4. Add a payment method in **WhatsApp Manager → Payment settings**.
5. In **WhatsApp Manager → Message templates → Create**, category **Utility**, name `farsha_booking_confirmation`, and add two languages with the same name:
   - **English** body:

   ```
   Hi {{1}}, your Farsha beach booking is confirmed ✅
   Ref: {{2}}
   Day: {{3}}
   Time: {{4}}
   Persons: {{5}}
   Your ticket: {{6}}
   Need to cancel? Open the ticket link.
   ```
   - **Arabic** body:

   ```
   أهلاً {{1}}، حجزك على شاطئ فرشة اتأكد ✅
   رقم الحجز: {{2}}
   اليوم: {{3}}
   الوقت: {{4}}
   عدد الأفراد: {{5}}
   التذكرة: {{6}}
   لو حابب تلغي افتح لينك التذكرة.
   ```
   Wait until both show **Active** (usually minutes, up to a day).
6. In Vercel → Settings → Environment Variables (Production) add `WHATSAPP_TOKEN` (the token) and `WHATSAPP_PHONE_NUMBER_ID`, then redeploy. If you named the template differently, also add `WHATSAPP_TEMPLATE`.

Check it worked: after a booking, Vercel → Logs shows `[booking] FB-… notifications: {… "guestWhatsapp":"sent"}`. An error there (for example a template not approved yet) names the reason; the booking itself is always saved.

## Guest cancel link and spam limits

- After booking, the success screen shows **"Can't make it? Cancel this booking"**. The link (`/reservations/cancel?b=…&t=…`) is signed with `NEXTAUTH_SECRET`, opens a confirm page, and only cancels after the guest presses the button. It works until the slot starts (Cairo time). The booking is set to **Cancelled** (never deleted), and the supervisor gets a "CANCELLED" message on every channel; the Google Sheet gets a row with "CANCELLED ·" before the name.
- Each phone number can make **5 bookings per 24 h**, and each connection **20 per 24 h** (cancelled ones count too). Change `LIMITS` in `src/libs/booking/server.ts`.
- If `NEXTAUTH_SECRET` changes, old cancel links stop working.

## How it works (for maintainers)

| Piece | Where |
|---|---|
| Pure logic: Cairo time, validation, availability, capacity race check | `src/libs/booking/logic.ts` (unit tests: `npm test`) |
| Uncached Sanity reads with the write token, rate limiter | `src/libs/booking/server.ts` |
| Notifications (Resend, CallMeBot, Telegram, Google Sheets) | `src/libs/booking/notify.ts` |
| `GET /api/booking/availability`: counts and flags only, `no-store` | `src/app/api/booking/availability/route.ts` |
| `POST /api/booking/cancel` + `/reservations/cancel` page (EN/AR) | `src/app/api/booking/cancel/route.ts`, `src/sections/CancelBookingPage.tsx` |
| `POST /api/booking` | `src/app/api/booking/route.ts` |
| Form | `src/components/forms/BookingForm.tsx` |
| Schemas | `schemas/booking.ts`, `schemas/bookingDay.ts`, `schemas/bookingSettings.ts` |
| Studio structure, Beach bookings tool, .xlsx | `studio/` |

The `POST` handler runs these steps in order:
1. Honeypot field (bots get a fake success).
2. Submit-time check (forms sent in under 2.5 s are refused).
3. Per-IP rate limit (5 per 10 minutes, kept in memory per server instance).
4. Validation, including Arabic-Indic digits and Egyptian local numbers converted to `+20…`.
5. An **uncached** re-read of settings, closures and bookings, so a closed day or a full slot refuses new bookings at once even though the page itself is ISR.
6. Duplicate check (same phone, day and slot).
7. Create the booking under `booking.<uuid>`.
8. A re-count, so that if two guests took the last spots at the same moment, the later booking is removed and that guest is told the slot is full.
9. Notifications. They are awaited, each with a 6 s timeout, and never fail the booking.

"Today", past dates, the booking window and "slot already started" all use **Africa/Cairo** time.

Screenshots (mocked availability, since there is no Sanity in CI): `screenshots/booking-*.jpg`.
