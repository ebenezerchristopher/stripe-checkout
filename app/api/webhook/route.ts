import { NextResponse } from "next/server";
import type Stripe from "stripe";
import StripeLib from "stripe";

export const runtime = "nodejs";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

const stripe = stripeSecretKey ? new StripeLib(stripeSecretKey) : null;

type ConfirmationRecord = {
  eventId: string;
  type: string;
  sessionId?: string;
  customerEmail?: string | null;
  amountTotal?: number | null;
  currency?: string | null;
  subscriptionId?: string | null;
  paymentStatus?: string | null;
  receivedAt: string;
};

function logConfirmation(record: ConfirmationRecord) {
  console.log("[stripe-webhook] payment confirmed (server-side)", record);
}

function extractSubscriptionId(
  session: Stripe.Checkout.Session
): string | null {
  if (typeof session.subscription === "string") return session.subscription;
  if (session.subscription && typeof session.subscription === "object") {
    return (session.subscription as Stripe.Subscription).id;
  }
  return null;
}

export async function POST(request: Request) {
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe is not configured" },
      { status: 500 }
    );
  }
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not set" },
      { status: 500 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    console.error("[stripe-webhook] signature verification failed:", message);
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${message}` },
      { status: 400 }
    );
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      logConfirmation({
        eventId: event.id,
        type: event.type,
        sessionId: session.id,
        customerEmail: session.customer_details?.email ?? null,
        amountTotal: session.amount_total ?? null,
        currency: session.currency ?? null,
        subscriptionId: extractSubscriptionId(session),
        paymentStatus: session.payment_status,
        receivedAt: new Date().toISOString(),
      });
      break;
    }
    case "invoice.paid": {
      const invoice = event.data.object as Stripe.Invoice;
      const sub = invoice.parent?.subscription_details?.subscription;
      const subscriptionId =
        typeof sub === "string"
          ? sub
          : sub && typeof sub === "object"
            ? sub.id
            : null;
      logConfirmation({
        eventId: event.id,
        type: event.type,
        subscriptionId,
        amountTotal: invoice.amount_paid,
        currency: invoice.currency,
        paymentStatus: "paid",
        receivedAt: new Date().toISOString(),
      });
      break;
    }
    default:
      console.log(
        `[stripe-webhook] ignoring event type ${event.type} (id=${event.id})`
      );
  }

  return NextResponse.json({ received: true });
}
