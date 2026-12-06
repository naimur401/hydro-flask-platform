"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";
import axios from "axios";

type OrderItem = {
  id: string;
  name: string;
  variantName: string | null;
  quantity: number;
  customText: string | null;
  customFont: string | null;
  customPlacement: string | null;
};

type ReturnRequest = {
  id: string;
  reason: string;
  status: string;
  adminNote: string | null;
  createdAt: string;
};

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  canRequestReturn: boolean;
  items: OrderItem[];
  payment: { provider: string; status: string } | null;
  shipment: { deliveredAt: string | null } | null;
  returnRequests: ReturnRequest[];
};

export default function OrdersPage() {
  const client = useQueryClient();
  const [returnFeedback, setReturnFeedback] = useState<{ orderId: string; message: string; isError: boolean } | null>(null);
  const { data, isLoading, isError } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: async () => (await api.get("/orders/mine")).data,
  });
  const returnRequest = useMutation({
    mutationFn: (request: { orderId: string; reason: string; details: string; unused: boolean }) =>
      api.post("/returns", request),
    onSuccess: (_response, variables) => {
      setReturnFeedback({ orderId: variables.orderId, message: "Return request submitted.", isError: false });
      client.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error, variables) => {
      const message = axios.isAxiosError<{ error?: string }>(error) ? error.response?.data?.error : undefined;
      setReturnFeedback({ orderId: variables.orderId, message: message || "Could not submit the return request.", isError: true });
    },
  });

  if (isLoading) return <p className="mx-auto max-w-4xl p-12">Loading...</p>;
  if (isError) return <div className="mx-auto max-w-4xl px-5 py-20 text-center"><h1 className="text-2xl font-bold">Please sign in to view your orders</h1><Link href="/login" className="mt-5 inline-block rounded-full bg-black px-7 py-3 text-sm font-bold text-white">Log in</Link></div>;
  return (
    <main className="mx-auto max-w-4xl px-5 py-12 md:px-8 md:py-16">
      <nav className="mb-8 text-xs"><Link href="/account" className="underline">My Account</Link><span className="mx-2 text-gray-400">/</span><span>Order History</span></nav>
      <h1 className="text-4xl font-black">Order History</h1>
      {(data || []).length === 0 ? (
        <div className="mt-10 border-y border-gray-200 py-16 text-center">
          <p className="font-bold">You haven&apos;t placed an order yet.</p>
          <Link href="/shop" className="mt-5 inline-block rounded-full bg-black px-7 py-3 text-sm font-bold text-white">Start shopping</Link>
        </div>
      ) : (
        <div className="mt-8 divide-y border-y border-gray-200">
          {(data || []).map((o) => (
            <article key={o.id} className="py-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-gray-500">Order</p>
                  <p className="mt-1 font-bold">{o.orderNumber}</p>
                </div>
                <span className="rounded-full border border-gray-300 px-3 py-1 text-xs font-bold">{o.status}</span>
              </div>
              <div className="mt-5 space-y-2 text-sm text-gray-700">
                {o.items.map((i) => (
                  <p key={i.id}>
                    {i.quantity} × {i.name}{i.variantName ? ` — ${i.variantName}` : ""}
                    {i.customText ? ` · Custom: "${i.customText}" (${i.customFont}, ${i.customPlacement})` : ""}
                  </p>
                ))}
              </div>
              <p className="mt-5 text-sm"><span className="text-gray-500">Total:</span> <strong className="ml-2">${(o.total / 100).toFixed(2)}</strong></p>
              <p className="mt-2 text-sm"><span className="text-gray-500">Payment:</span> <strong className="ml-2">{o.payment ? `${o.payment.status} · ${o.payment.provider.replaceAll("_", " ")}` : "Not recorded"}</strong></p>
              <div className="mt-5 border-t border-gray-200 pt-4">
                {o.returnRequests.length > 0 ? (
                  <div className="text-sm">
                    <p><span className="text-gray-500">Return request:</span> <strong className="ml-1">{o.returnRequests[0].status}</strong></p>
                    <p className="mt-1 text-gray-600">{o.returnRequests[0].reason.replaceAll("_", " ")}</p>
                    {o.returnRequests[0].adminNote && <p className="mt-1 text-gray-600">Support note: {o.returnRequests[0].adminNote}</p>}
                  </div>
                ) : o.canRequestReturn ? (
                  <form
                    className="grid gap-3 sm:grid-cols-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const values = new FormData(event.currentTarget);
                      returnRequest.mutate({
                        orderId: o.id,
                        reason: String(values.get("reason") || ""),
                        details: String(values.get("details") || ""),
                        unused: values.get("unused") === "on",
                      });
                    }}
                  >
                    <label className="text-xs font-bold">
                      Request a return
                      <select name="reason" className="mt-2 w-full border border-gray-300 px-3 py-2 text-sm font-normal">
                        <option value="changed_mind">Changed my mind</option>
                        <option value="damaged">Item arrived damaged</option>
                        <option value="wrong_item">Received the wrong item</option>
                        <option value="other">Other reason</option>
                      </select>
                    </label>
                    <label className="text-xs font-bold">
                      Details (optional)
                      <input name="details" maxLength={500} className="mt-2 w-full border border-gray-300 px-3 py-2 text-sm font-normal" />
                    </label>
                    <label className="flex items-center gap-2 text-xs sm:col-span-2">
                      <input name="unused" type="checkbox" required />
                      I confirm the item is unused and eligible for return.
                    </label>
                    <button disabled={returnRequest.isPending} className="w-fit rounded-full bg-black px-5 py-2 text-xs font-bold text-white disabled:opacity-60 sm:col-span-2">
                      {returnRequest.isPending ? "Submitting..." : "Submit return request"}
                    </button>
                  </form>
                ) : o.status === "DELIVERED" ? (
                  <p className="text-xs text-gray-500">The 30-day return window has passed.</p>
                ) : null}
                {returnFeedback?.orderId === o.id && (
                  <p role="status" className={`mt-3 text-sm ${returnFeedback.isError ? "text-red-700" : "text-green-700"}`}>
                    {returnFeedback.message}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}