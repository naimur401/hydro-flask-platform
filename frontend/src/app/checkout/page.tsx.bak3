"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

export default function CheckoutPage() {
  const client = useQueryClient();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await api.post("/orders", { ...data, sessionId: localStorage.getItem("cart_session") || "" });
      client.invalidateQueries({ queryKey: ["cart"] });
      client.invalidateQueries({ queryKey: ["orders"] });
      setMessage(`Order placed: ${res.data.orderNumber}`);
    } catch (err: any) {
      setMessage(err.response?.data?.error || `Order failed (${err.response?.status || "no response"})`);
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold">Checkout</h1>
      <p className="mb-6 text-gray-500">Demo: no payment is taken. Shipping is $5, free over $50.</p>
      <form onSubmit={submit} className="space-y-3">
        {["email", "name", "address", "city", "postalCode"].map((f) => (
          <input key={f} name={f} type={f === "email" ? "email" : "text"} placeholder={f} required className="w-full rounded border p-3" />
        ))}
        <button disabled={busy} className="w-full rounded bg-black py-3 text-white">Place Order</button>
      </form>
      {message && <p className="mt-4 font-bold">{message}</p>}
      <Link href="/account/orders" className="mt-4 block underline">Order History</Link>
    </div>
  );
}