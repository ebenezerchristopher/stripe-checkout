import Link from "next/link";
import Stripe from "stripe";

export const runtime = "nodejs";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

type SearchParams = Promise<{ session_id?: string }>;

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { session_id: sessionId } = await searchParams;

  let details: {
    email?: string | null;
    amountTotal?: number | null;
    currency?: string | null;
    status?: string;
  } = {};

  if (stripe && sessionId) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      details = {
        email: session.customer_details?.email ?? null,
        amountTotal: session.amount_total ?? null,
        currency: session.currency ?? null,
        status: session.payment_status,
      };
    } catch (err) {
      console.error("Failed to retrieve checkout session:", err);
    }
  }

  const formattedAmount =
    details.amountTotal != null && details.currency
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: details.currency.toUpperCase(),
        }).format(details.amountTotal / 100)
      : null;

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-24 dark:bg-black">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            className="h-6 w-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4.5 12.75 6 6 9-13.5"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Payment successful
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Your subscription is active. A confirmation will be sent to your email.
        </p>

        {sessionId && (
          <dl className="mt-6 space-y-2 rounded-lg bg-zinc-50 p-4 text-left text-sm dark:bg-zinc-900">
            {details.email && (
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500 dark:text-zinc-400">Email</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-50">
                  {details.email}
                </dd>
              </div>
            )}
            {formattedAmount && (
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500 dark:text-zinc-400">Amount</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-50">
                  {formattedAmount}
                </dd>
              </div>
            )}
            {details.status && (
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500 dark:text-zinc-400">Status</dt>
                <dd className="font-medium capitalize text-zinc-900 dark:text-zinc-50">
                  {details.status}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500 dark:text-zinc-400">Session</dt>
              <dd className="truncate font-mono text-xs text-zinc-700 dark:text-zinc-300">
                {sessionId}
              </dd>
            </div>
          </dl>
        )}

        <Link
          href="/"
          className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-zinc-50 transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Back to pricing
        </Link>
      </div>
    </div>
  );
}
