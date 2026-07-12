"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MENU_CATEGORY_LABEL, PAYMENT_METHODS, PAYMENT_METHOD_LABEL } from "@/lib/orders";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

type MenuItem = {
  id: string; name: string; category: string; description: string | null;
  price: number; currency: string; complimentary: boolean; imageUrl: string | null;
};

function formatPrice(item: MenuItem): string {
  if (item.complimentary) return "Complimentary";
  return new Intl.NumberFormat("en-AU", { style: "currency", currency: item.currency }).format(item.price);
}

export default function MenuBrowser({ hotelSlug, items }: { hotelSlug: string; items: MenuItem[] }) {
  const router = useRouter();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CHARGE_TO_ROOM");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const grouped = useMemo(() => {
    const byCategory = new Map<string, MenuItem[]>();
    for (const item of items) {
      const list = byCategory.get(item.category) ?? [];
      list.push(item);
      byCategory.set(item.category, list);
    }
    return Array.from(byCategory.entries());
  }, [items]);

  const cartLines = items
    .map((item) => ({ item, quantity: quantities[item.id] ?? 0 }))
    .filter((l) => l.quantity > 0);
  const cartCount = cartLines.reduce((sum, l) => sum + l.quantity, 0);
  const total = cartLines.reduce((sum, l) => sum + (l.item.complimentary ? 0 : l.item.price * l.quantity), 0);

  function setQuantity(itemId: string, quantity: number) {
    setQuantities((q) => ({ ...q, [itemId]: Math.max(0, quantity) }));
  }

  async function onSubmit() {
    if (cartLines.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/guest/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: cartLines.map((l) => ({ menuItemId: l.item.id, quantity: l.quantity })),
          paymentMethod, instructions,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.id) {
        router.push(`/g/${hotelSlug}/orders/${data.id}`);
        router.refresh();
        return;
      }
      setError(data.error || "Could not place your order.");
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="space-y-7">
        {grouped.map(([category, categoryItems]) => (
          <section key={category}>
            <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              {MENU_CATEGORY_LABEL[category] || category}
            </h2>
            <ul className="space-y-2.5">
              {categoryItems.map((item) => {
                const qty = quantities[item.id] ?? 0;
                return (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border bg-white p-4 shadow-card transition ${
                      qty > 0 ? "border-forest bg-mint/30" : "border-mist"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                      ) : null}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">{item.name}</p>
                        {item.description ? <p className="mt-0.5 text-xs text-slate-500">{item.description}</p> : null}
                        <p className="mt-0.5 text-sm font-semibold text-forest-500">{formatPrice(item)}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, qty - 1)}
                        disabled={qty === 0}
                        aria-label={`Remove one ${item.name}`}
                        className="h-11 w-11 rounded-[10px] border border-mist bg-white text-base font-semibold text-slate-600 transition hover:bg-cream disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, qty + 1)}
                        aria-label={`Add one ${item.name}`}
                        className="h-11 w-11 rounded-[10px] border border-mist bg-white text-base font-semibold text-forest transition hover:bg-mint"
                      >
                        +
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {cartLines.length > 0 ? (
        <Card title="Your order" className="mt-7" >
          <ul className="mb-3 space-y-1.5 text-sm">
            {cartLines.map((l) => (
              <li key={l.item.id} className="flex justify-between text-slate-700">
                <span>{l.item.name} ×{l.quantity}</span>
                <span>{l.item.complimentary ? "Free" : new Intl.NumberFormat("en-AU", { style: "currency", currency: l.item.currency }).format(l.item.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mb-4 flex justify-between border-t border-mist pt-3 text-sm font-bold text-ink">
            <span>Total</span>
            <span>{new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(total)}</span>
          </p>

          <div className="space-y-3">
            <FormField label="Special instructions" htmlFor="order-instructions" hint="Allergies, timing, anything we should know.">
              <textarea
                id="order-instructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                rows={2}
                placeholder="e.g. No mayo please"
                className={inputClass}
              />
            </FormField>

            <FormField label="Payment method" htmlFor="order-payment">
              <select id="order-payment" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className={inputClass}>
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{PAYMENT_METHOD_LABEL[m]}</option>)}
              </select>
            </FormField>

            {error ? <Alert tone="error">{error}</Alert> : null}
            <Button type="button" onClick={onSubmit} loading={submitting} className="w-full">
              {submitting ? "Placing order…" : `Place order · ${new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(total)}`}
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Mobile-friendly running cart summary */}
      {cartCount > 0 ? (
        <div className="pointer-events-none sticky bottom-[72px] z-30 mt-4 flex justify-center">
          <span className="pointer-events-auto rounded-full bg-forest px-4 py-2 text-xs font-bold text-white shadow-lift">
            {cartCount} item{cartCount > 1 ? "s" : ""} · {new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(total)}
          </span>
        </div>
      ) : null}
    </div>
  );
}
