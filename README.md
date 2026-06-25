# Stripe Checkout Demo

A three-tier subscription checkout built on top of the Redence (Next.js + Tailwind + TypeScript) starter. Powered by Stripe Checkout in test mode with a server-side webhook that confirms payment.

## Stack

- Next.js 16 (App Router) + React 19
- Tailwind CSS v4
- TypeScript
- Stripe Node SDK + `@stripe/stripe-js` (used for hosted Checkout only — no client-side Stripe.js needed for subscriptions)

## What's here

| Path | Purpose |
| --- | --- |
| `app/page.tsx` | 3 tier cards (Starter $9, Pro $29, Business $99) with Subscribe buttons |
| `app/api/checkout/route.ts` | `POST` — creates a Stripe Checkout Session in `subscription` mode |
| `app/api/webhook/route.ts` | `POST` — verifies signature, logs `checkout.session.completed` and `invoice.paid` server-side |
| `app/success/page.tsx` | Reads `?session_id=...`, retrieves the session, shows payment details |
| `app/cancel/page.tsx` | Returned to when the user cancels at Stripe |
| `lib/products.ts` | The 3 tiers — **this is the file you edit** to change names, prices, or paste your Stripe `price_...` IDs |

## Local setup

```bash
cp .env.example .env.local
# fill in the three values with your Stripe test keys + webhook secret
npm install
npm run dev
```

Test card: `4242 4242 4242 4242`, any future expiry, any CVC, any postcode.

### Webhook locally (optional)

In a second terminal:

```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhook
```

Copy the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET` in `.env.local`.

## Deploy to Vercel

```bash
npm i -g vercel
vercel login
vercel --prod
```

Then in the [Stripe Dashboard](https://dashboard.stripe.com/test/webhooks):

1. Add endpoint → `https://<your-vercel-domain>/api/webhook`
2. Select events: `checkout.session.completed`, `invoice.paid`
3. Copy the signing secret and add it as `STRIPE_WEBHOOK_SECRET` in Vercel project settings.

In Vercel project settings, also add:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

## Creating the three test products

1. Stripe Dashboard → Products → **Add product**
2. Create: **Starter** — $9 / month recurring
3. Create: **Pro** — $29 / month recurring
4. Create: **Business** — $99 / month recurring
5. Copy each `price_...` ID and paste it into `lib/products.ts`
6. Re-deploy (`vercel --prod`) or push to your connected branch.
