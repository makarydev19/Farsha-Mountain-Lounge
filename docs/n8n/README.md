# WhatsApp alerts with n8n

Every new booking and every guest cancellation is POSTed by the website to your n8n webhook.
n8n then sends a WhatsApp message to the supervisor through **Meta's official WhatsApp Cloud API**.

```
website  ──POST JSON──▶  n8n webhook  ──▶  graph.facebook.com (WhatsApp Cloud API)  ──▶  supervisor's WhatsApp
```

## 1. Meta WhatsApp Cloud API (once)

1. Go to <https://developers.facebook.com> → **My Apps → Create app** → type **Business** → add the **WhatsApp** product.
2. In **WhatsApp → API Setup** you get a free test number. Note its **Phone number ID**.
3. Under **To**, add the supervisor's number and confirm the code WhatsApp sends to it.
4. Make a **permanent token**: Business Settings → **System users** → add one (Admin) → **Generate token** for your app with `whatsapp_business_messaging` and `whatsapp_business_management`.
5. **WhatsApp → Message templates → Create template**
   - Category: **Utility**, name: `farsha_booking_alert`, language: **English**
   - Body:
     ```
     Farsha beach booking update: {{1}}
     Date: {{2}}
     Time: {{3}}
     Persons: {{4}}
     Name: {{5}}
     Phone: {{6}}
     ```
   - Submit and wait for **Approved** (usually minutes).

Meta only lets a business start a chat with an approved template, which is why the alert uses one.
Later, to send from your own number instead of the test number, add it in **WhatsApp → API Setup → Add phone number**.

## 2. n8n (once)

1. **Workflows → Import from file** → `docs/n8n/booking-whatsapp.json`.
2. Node **Booking from website** → Credential: new **Header Auth**, Name `X-Farsha-Secret`, Value: a long random password you make up.
3. Node **Send WhatsApp to supervisor**:
   - In the URL, replace `PHONE_NUMBER_ID` with the ID from step 1.2.
   - In the JSON, replace `SUPERVISOR_NUMBER` with the supervisor's number, digits only with country code, e.g. `201012345678`.
   - Credential: new **Header Auth**, Name `Authorization`, Value `Bearer <your permanent token>`.
4. **Activate** the workflow and copy the **Production URL** from the webhook node.
   Your n8n must be reachable from the internet (n8n Cloud, or self-hosted with a domain and HTTPS).

## 3. Vercel (once)

Project → **Settings → Environment Variables**:

| Name | Value |
|---|---|
| `BOOKING_WEBHOOK_URL` | the n8n Production URL |
| `BOOKING_WEBHOOK_SECRET` | the same password as in step 2.2 |

Then **Redeploy**. New variables only apply to new deployments.

## What n8n receives

```json
{
  "event": "booking.created",        // or "booking.cancelled"
  "ref": "FB-7K2Q9D",
  "date": "2026-12-06", "dateText": "Sun, 6 Dec 2026",
  "slot": "Morning", "persons": 4,
  "name": "Ahmed", "phone": "+201012345678", "email": "", "note": "",
  "slotFill": "12 / 40", "createdAt": "2026-12-05T12:00:00.000Z",
  "text": "New beach booking FB-7K2Q9D\nDate: …"   // ready-made message, handy for other nodes
}
```

Vercel logs show `[booking] FB-… notifications: {"webhook":"sent", …}` after each booking, or `failed` with the reason.
