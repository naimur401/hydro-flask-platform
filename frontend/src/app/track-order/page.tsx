"use client";

import { useState, type FormEvent } from "react";
import axios from "axios";
import { api } from "@/lib/api";

const shipmentSteps = ["PENDING", "SHIPPED", "IN_TRANSIT", "DELIVERED"];

type TrackingOrder = {
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  shipment: {
    carrier: string | null;
    trackingNumber: string | null;
    status: string;
    shippedAt: string | null;
    deliveredAt: string | null;
    updatedAt: string;
  } | null;
};

export default function TrackOrderPage() {
  const [order, setOrder] = useState<TrackingOrder | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOrder(null);
    setError("");
    setBusy(true);
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await api.post<TrackingOrder>("/public/track", data);
      setOrder(response.data);
    } catch (requestError) {
      const message = axios.isAxiosError<{ error?: string }>(requestError)
        ? requestError.response?.data?.error
        : undefined;
      setError(message || "Could not check the order. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const shipment = order?.shipment ?? null;
  const shipmentStep = shipment
    ? shipmentSteps.indexOf(shipment.status)
    : -1;

  return (
    <main className="mx-auto min-h-[60vh] max-w-2xl px-5 py-12 md:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">Order support</p>
      <h1 className="mt-2 text-4xl font-black">Track your order</h1>
      <p className="mt-3 text-sm text-gray-600">Enter your order number and the email used at checkout to see the latest shipping update.</p>

      <form onSubmit={submit} className="mt-8 space-y-4 border border-gray-200 bg-white p-6">
        <label className="block text-xs font-bold">
          Order number
          <input name="orderNumber" required autoComplete="off" placeholder="e.g. NB-123456" className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" />
        </label>
        <label className="block text-xs font-bold">
          Email used at checkout
          <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" />
        </label>
        <button disabled={busy} className="w-full rounded-full bg-black py-3 text-sm font-bold text-white disabled:opacity-60">
          {busy ? "Checking..." : "Track order"}
        </button>
      </form>

      {error && <p role="alert" className="mt-5 text-sm font-bold text-red-700">{error}</p>}

      {order && (
        <section className="mt-8 border border-gray-200 bg-white p-6" aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-200 pb-5">
            <div>
              <p className="text-xs text-gray-500">Order</p>
              <h2 className="mt-1 text-lg font-black">{order.orderNumber}</h2>
            </div>
            <span className="rounded-full border border-gray-300 px-3 py-1 text-xs font-bold">{order.status.replaceAll("_", " ")}</span>
          </div>
          <p className="mt-4 text-sm text-gray-600">
            Placed {new Date(order.createdAt).toLocaleDateString()} · Total ${(order.total / 100).toFixed(2)}
          </p>

          {shipment ? (
            <div className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">Shipment progress</h3>
                <span className="text-xs font-bold uppercase tracking-wide text-gray-600">{shipment.status.replaceAll("_", " ")}</span>
              </div>
              {shipment.status === "RETURNED" ? (
                <p className="mt-4 border border-gray-200 bg-gray-50 p-4 text-sm">This shipment has been marked as returned. Please contact support if you need help.</p>
              ) : (
                <ol className="mt-5 space-y-4">
                  {shipmentSteps.map((step, index) => {
                    const complete = index <= shipmentStep;
                    return (
                      <li key={step} className="flex items-center gap-3">
                        <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${complete ? "bg-black text-white" : "border border-gray-300 text-gray-500"}`}>
                          {complete ? "✓" : index + 1}
                        </span>
                        <span className={`text-sm ${complete ? "font-bold text-black" : "text-gray-500"}`}>
                          {step === "PENDING" ? "Order received" : step === "IN_TRANSIT" ? "In transit" : step === "SHIPPED" ? "Shipped" : "Delivered"}
                        </span>
                        {step === "SHIPPED" && complete && shipment.shippedAt && (
                          <span className="ml-auto text-xs text-gray-500">{new Date(shipment.shippedAt).toLocaleDateString()}</span>
                        )}
                        {step === "DELIVERED" && complete && shipment.deliveredAt && (
                          <span className="ml-auto text-xs text-gray-500">{new Date(shipment.deliveredAt).toLocaleDateString()}</span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
              {(shipment.carrier || shipment.trackingNumber) && (
                <div className="mt-6 border-t border-gray-200 pt-4 text-sm">
                  {shipment.carrier && <p><span className="text-gray-500">Carrier:</span> <strong>{shipment.carrier}</strong></p>}
                  {shipment.trackingNumber && <p className="mt-2"><span className="text-gray-500">Tracking number:</span> <strong>{shipment.trackingNumber}</strong></p>}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-6 border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">Shipment details have not been added yet. Please check again later.</p>
          )}
        </section>
      )}
    </main>
  );
}
