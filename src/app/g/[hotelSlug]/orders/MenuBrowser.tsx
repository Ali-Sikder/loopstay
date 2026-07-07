"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MENU_CATEGORY_LABEL, PAYMENT_METHODS, PAYMENT_METHOD_LABEL } from "@/lib/orders";

type MenuItem = {
  id: string; name: string; category: string; description: string | null;
  price: number; currency: string; complimentary: boolean; imageUrl: string | null;
};

function formatPrice(item: MenuItem): string {
  if (item.complimentary) return "Free";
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
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="space-y-6">
        {grouped.map(([category, categoryItems]) => (
          <section key={category}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              {MENU_CATEGORY_LABEL[category] || category}
            </h2>
            <ul className="space-y-2">
              {categoryItems.map((item) => {
                const qty = quantities[item.id] ?? 0;
                return (
                  <li key={item.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.imageUrl} alt="" className="h-12 w-12 rounded object-cover" />
                      ) : null}
                      <div>
                        <p className="font-medium">{item.name}</p>
                        {item.description ? <p className="mt-0.5 text-sm text-slate-500">{item.description}</p> : null}
                        <p className="mt-0.5 text-sm font-medium text-brand">{formatPrice(item)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setQuantity(item.id, qty - 1)} disabled={qty === 0}
                        className="h-8 w-8 rounded-lg border border-slate-300 text-sm font-medium text-slate-600 disabled:opacity-40">−</button>
                      <span className="w-5 text-center text-sm">{qty}</span>
                      <button type="button" onClick={() => setQuantity(item.id, qty + 1)}
                        className="h-8 w-8 rounded-lg border border-slate-300 text-sm font-medium text-slate-600">+</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {cartLines.length > 0 ? (
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Your order</h2>
          <ul className="mb-3 space-y-1 text-sm">
            {cartLines.map((l) => (
              <li key={l.item.id} className="flex justify-between text-slate-700">
                <span>{l.item.name} ×{l.quantity}</span>
                <span>{l.item.complimentary ? "Free" : new Intl.NumberFormat("en-AU", { style: "currency", currency: l.item.currency }).format(l.item.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mb-3 text-sm font-medium text-slate-900">Total: {new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(total)}</p>

          <label className="block text-sm font-medium text-slate-700">Special instructions</label>
          <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={2}
            placeholder="e.g. No mayo please"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />

          <label className="mt-3 block text-sm font-medium text-slate-700">Payment method</label>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{PAYMENT_METHOD_LABEL[m]}</option>)}
          </select>

          {error ? <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <button type="button" onClick={onSubmit} disabled={submitting}
            className="mt-4 w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
            {submitting ? "Placing order…" : "Place order"}
          </button>
        </section>
      ) : null}
    </div>
  );
}
