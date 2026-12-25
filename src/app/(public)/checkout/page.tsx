"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  XCircle,
} from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { RequireAuth } from "@/components/RequireAuth";
import { useCart } from "@/store/cart";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { cn, formatMoney, mediaUrlSafe } from "@/lib/utils";
import type { Order } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Payment step — Stripe PaymentElement (embedded, dark-themed)        */
/* ------------------------------------------------------------------ */

function PaymentForm({
  orderId,
  onFail,
}: {
  orderId: string;
  onFail: (message: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/checkout/success?order=${orderId}` },
      redirect: "if_required",
    });

    if (error) {
      onFail(error.message ?? "Payment failed.");
      return;
    }

    if (paymentIntent && paymentIntent.status === "succeeded") {
      router.push(`/checkout/success?order=${orderId}`);
      return;
    }
    if (paymentIntent && (paymentIntent.status === "canceled" || paymentIntent.status === "requires_payment_method")) {
      await api.post(`/orders/${orderId}/fail`).catch(() => undefined);
      onFail("The payment was not completed.");
      return;
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <PaymentElement
        options={{
          layout: "tabs",
          fields: { billingDetails: "never" },
          wallets: { applePay: "never", googlePay: "never" },
        }}
      />

      <button type="submit" disabled={!stripe || busy} className="btn btn-volt btn-md w-full gap-2">
        {busy ? <span className="loading loading-spinner loading-xs" /> : <Lock size={16} />}
        {busy ? "Processing…" : "Pay securely"}
      </button>

      <p className="flex items-center justify-center gap-2 text-center text-[11px] text-faint">
        <ShieldCheck size={13} className="text-volt" />
        Payments processed by Stripe — card details never touch PixelMart servers.
      </p>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Checkout page                                                       */
/* ------------------------------------------------------------------ */

type Step = "review" | "pay";

function CheckoutView() {
  const router = useRouter();
  const { lines, remove, clear, subtotal } = useCart();
  const [step, setStep] = useState<Step>("review");
  const [creating, setCreating] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [orderId, setOrderId] = useState("");
  const [publishableKey, setPublishableKey] = useState("");
  const [stripeError, setStripeError] = useState<string | null>(null);

  // server is the source of truth for final amounts — these are display-only estimates
  const estimatedTotal = subtotal();

  const stripePromise = useMemo(
    () => (publishableKey ? loadStripe(publishableKey) : null),
    [publishableKey]
  );

  const startPayment = async () => {
    if (lines.length === 0) {
      toast.warning("Cart is empty", "Add at least one product before checkout.");
      return;
    }
    setCreating(true);
    setStripeError(null);
    try {
      const res = await api.post<{ order: Order; clientSecret: string; publishableKey: string }>(
        "/orders",
        { items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })) }
      );
      setOrderId(String(res.order._id));
      setPublishableKey(res.publishableKey || process.env.NEXT_PUBLIC_STRIPE_PK || "");

      if (!res.clientSecret) {
        setStripeError(
          "Stripe is not configured on the server yet (STRIPE_SECRET_KEY missing). Your order # " +
            `${res.order.orderNumber} is saved as pending — add the key and retry.`
        );
        return;
      }
      setClientSecret(res.clientSecret);
      setStep("pay");
    } catch (err) {
      toast.error("Could not start checkout", (err as Error).message);
    } finally {
      setCreating(false);
    }
  };

  const cancelOrder = async () => {
    if (orderId) await api.post(`/orders/${orderId}/cancel`).catch(() => undefined);
    setStep("review");
    setClientSecret("");
    router.push("/checkout/cancelled");
  };

  const fail = async (message: string) => {
    if (orderId) await api.post(`/orders/${orderId}/fail`).catch(() => undefined);
    toast.error("Payment failed", message);
    router.push(`/checkout/failed?order=${orderId}&reason=${encodeURIComponent(message)}`);
  };

  if (lines.length === 0 && step === "review") {
    return (
      <div className="container-x py-20">
        <div className="card-flat mx-auto max-w-lg px-8 py-14 text-center">
          <ShoppingBag size={36} className="mx-auto text-volt" />
          <h1 className="mt-5 font-display text-2xl font-bold text-ink">Your cart is empty</h1>
          <p className="mt-2 text-sm text-mute">
            Find something worth downloading and it will show up here.
          </p>
          <Link href="/explore" className="btn btn-volt btn-md mt-6 gap-2">
            Explore products <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-10 md:py-14">
      <span className="eyebrow">Checkout</span>
      <div className="mt-3 grid gap-5 xl:grid-cols-[1fr_auto] xl:items-end">
        <div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.7rem)] font-bold tracking-tight text-ink">
            {step === "review" ? "Review your order" : "Complete payment"}
          </h1>
          <p className="mt-2 text-sm text-mute">
            {step === "review"
              ? "Confirm your collection, then continue to secure checkout."
              : "Enter your card details in the secure Stripe form."}
          </p>
        </div>
        <ol className="flex items-center gap-2" aria-label="Checkout progress">
          {["Review", "Payment", "Download"].map((label, index) => {
            const current = step === "review" ? index === 0 : index <= 1;
            return (
              <li key={label} className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border font-display text-xs font-bold",
                    current
                      ? "border-volt bg-volt text-obsidian"
                      : "border-line bg-surface text-faint"
                  )}
                >
                  {index + 1}
                </span>
                <span className={cn("hidden text-xs font-semibold sm:block", current ? "text-ink" : "text-faint")}>
                  {label}
                </span>
                {index < 2 && <span className="h-px w-5 bg-line sm:w-8" />}
              </li>
            );
          })}
        </ol>
        {step === "pay" && (
          <button onClick={cancelOrder} className="btn btn-outline-dark btn-sm gap-1.5 justify-self-end text-danger">
            <XCircle size={14} /> Cancel order
          </button>
        )}
      </div>

