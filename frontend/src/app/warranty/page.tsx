"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { api } from "@/lib/api";

export default function WarrantyPage() {
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const product = String(values.get("product") || "").trim();
    const orderNumber = String(values.get("orderNumber") || "").trim();
    const purchaseDate = String(values.get("purchaseDate") || "").trim();
    const issue = String(values.get("issue") || "").trim();
    const details = [
      `Product: ${product}`,
      orderNumber ? `Order number: ${orderNumber}` : "",
      purchaseDate ? `Purchase date: ${purchaseDate}` : "",
      `Issue: ${issue}`,
    ].filter(Boolean).join("\n");

    setNotice("");
    setIsSubmitting(true);
    try {
      await api.post("/public/contact", {
        name: String(values.get("name") || "").trim(),
        email: String(values.get("email") || "").trim(),
        subject: "Warranty claim",
        message: details,
      });
      form.reset();
      setNotice("Warranty request submitted for store-team review.");
    } catch (error) {
      const message = axios.isAxiosError<{ error?: string }>(error) ? error.response?.data?.error : undefined;
      setNotice(message || "Could not submit the warranty request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <nav className="mb-10 text-xs">
        <Link href="/" className="underline">Home</Link>
        <span className="mx-2 text-gray-400">/</span>
        <span>Warranty</span>
      </nav>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">Product support</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight md:text-5xl">Warranty support</h1>
      <p className="mt-5 max-w-2xl text-sm leading-6 text-gray-600">
        Share the product and issue details. This demo stores your request for review in the store admin inbox; it does not file a claim with a manufacturer.
      </p>
      {notice && <p role="status" aria-live="polite" className="mt-6 rounded border border-gray-300 p-4 text-sm">{notice}</p>}
      <form onSubmit={submit} className="mt-8 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-bold">
          Name*
          <input name="name" required minLength={2} className="mt-2 w-full border border-gray-300 px-4 py-3 font-normal outline-none focus:border-black" />
        </label>
        <label className="text-sm font-bold">
          Email*
          <input name="email" type="email" required className="mt-2 w-full border border-gray-300 px-4 py-3 font-normal outline-none focus:border-black" />
        </label>
        <label className="text-sm font-bold">
          Product*
          <input name="product" required minLength={2} className="mt-2 w-full border border-gray-300 px-4 py-3 font-normal outline-none focus:border-black" />
        </label>
        <label className="text-sm font-bold">
          Order number
          <input name="orderNumber" className="mt-2 w-full border border-gray-300 px-4 py-3 font-normal outline-none focus:border-black" />
        </label>
        <label className="text-sm font-bold">
          Purchase date
          <input name="purchaseDate" type="date" className="mt-2 w-full border border-gray-300 px-4 py-3 font-normal outline-none focus:border-black" />
        </label>
        <label className="text-sm font-bold sm:col-span-2">
          Describe the issue*
          <textarea name="issue" required minLength={10} rows={5} className="mt-2 w-full resize-y border border-gray-300 px-4 py-3 font-normal outline-none focus:border-black" />
        </label>
        <div className="sm:col-span-2">
          <button disabled={isSubmitting} className="rounded-full bg-black px-7 py-3 text-sm font-bold text-white disabled:opacity-60">
            {isSubmitting ? "Submitting..." : "Submit warranty request"}
          </button>
        </div>
      </form>
    </main>
  );
}
