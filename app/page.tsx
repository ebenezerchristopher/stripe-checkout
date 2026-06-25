"use client";

import { useState } from "react";
import { TIERS } from "@/lib/products";

type Status =
  | { kind: "idle" }
  | { kind: "loading"; tierId: string }
  | { kind: "error"; tierId: string; message: string };

export default function Home() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubscribe(tierId: string) {
    setStatus({ kind: "loading", tierId });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tierId }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setStatus({
          kind: "error",
          tierId,
          message: data.error ?? "Could not start checkout",
        });
        return;
      }
      window.location.assign(data.url);
    } catch (err) {
      setStatus({
        kind: "error",
        tierId,
        message: err instanceof Error ? err.message : "Network error",
      });
    }
  }

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <main className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
            Simple, transparent pricing
          </h1>
          <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
            Pick the plan that fits your team. Test mode is active — use{" "}
            <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-sm dark:bg-zinc-800">
              4242&nbsp;4242&nbsp;4242&nbsp;4242
            </code>{" "}
            at checkout.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TIERS.map((tier) => {
            const isLoading =
              status.kind === "loading" && status.tierId === tier.id;
            const error =
              status.kind === "error" && status.tierId === tier.id
                ? status.message
                : null;

            return (
              <div
                key={tier.id}
                className={[
                  "flex flex-col rounded-2xl border p-8 shadow-sm transition",
                  tier.highlighted
                    ? "border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                    : "border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50",
                ].join(" ")}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">{tier.name}</h2>
                  {tier.highlighted && (
                    <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-xs font-medium text-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-400">
                      Most popular
                    </span>
                  )}
                </div>
                <p
                  className={
                    tier.highlighted
                      ? "mt-1 text-sm text-zinc-300 dark:text-zinc-600"
                      : "mt-1 text-sm text-zinc-500 dark:text-zinc-400"
                  }
                >
                  {tier.tagline}
                </p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-5xl font-semibold tracking-tight">
                    ${tier.price}
                  </span>
                  <span
                    className={
                      tier.highlighted
                        ? "text-sm text-zinc-300 dark:text-zinc-600"
                        : "text-sm text-zinc-500 dark:text-zinc-400"
                    }
                  >
                    /{tier.interval}
                  </span>
                </div>

                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m4.5 12.75 6 6 9-13.5"
                        />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSubscribe(tier.id)}
                  disabled={isLoading}
                  className={[
                    "mt-8 inline-flex h-11 w-full items-center justify-center rounded-full px-5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                    tier.highlighted
                      ? "bg-emerald-400 text-zinc-900 hover:bg-emerald-300 dark:bg-emerald-500 dark:hover:bg-emerald-400"
                      : "bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200",
                  ].join(" ")}
                >
                  {isLoading
                    ? "Redirecting to Stripe…"
                    : `Subscribe to ${tier.name}`}
                </button>

                {error && (
                  <p className="mt-3 text-xs text-red-500 dark:text-red-400">
                    {error}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-12 text-center text-xs text-zinc-500 dark:text-zinc-500">
          Payments processed by Stripe in test mode. No real cards charged.
        </p>
      </main>
    </div>
  );
}
