import { NextResponse } from "next/server";
import Stripe from "stripe";
import { TIERS, getTierById } from "@/lib/products";

export const runtime = "nodejs";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  console.warn(
    "STRIPE_SECRET_KEY is not set. /api/checkout will return 500 until it is configured."
  );
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

export async function POST(request: Request) {
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe is not configured. Set STRIPE_SECRET_KEY in your environment." },
      { status: 500 }
    );
  }

  let body: { tierId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const tierId = body.tierId;
  if (!tierId) {
    return NextResponse.json(
      { error: "Missing 'tierId' in request body" },
      { status: 400 }
    );
  }

  const tier = getTierById(tierId);
  if (!tier) {
    return NextResponse.json(
      { error: `Unknown tier: ${tierId}. Expected one of: ${TIERS.map((t) => t.id).join(", ")}` },
      { status: 400 }
    );
  }

  if (!tier.priceId || tier.priceId.includes("replace_me")) {
    return NextResponse.json(
      {
        error:
          `Tier "${tier.id}" has a placeholder priceId. Create the matching product in Stripe (test mode) and paste the price_... ID into lib/products.ts.`,
      },
      { status: 500 }
    );
  }

  const origin = request.headers.get("origin") ?? "http://localhost:3000";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: tier.priceId, quantity: 1 }],
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cancel`,
      allow_promotion_codes: true,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL" },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown Stripe error";
    console.error("Stripe checkout error:", err);
    return NextResponse.json(
      { error: `Stripe error: ${message}` },
      { status: 500 }
    );
  }
}
