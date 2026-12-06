"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import { api } from "@/lib/api";

export default function NewsletterForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setIsSubmitting(true);
    setMessage("");
    try {
      await api.post("/public/newsletter", Object.fromEntries(new FormData(form)));
      form.reset();
      setMessage("You are subscribed.");
    } catch (error) {
      setMessage(
        isAxiosError<{ error?: string }>(error)
          ? error.response?.data?.error || "Could not subscribe. Please try again."
          : "Could not subscribe. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <form onSubmit={submit} className="flex">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="ie. youremail@email.com"
          onChange={() => setMessage("")}
          className="min-w-0 flex-1 border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
        />
        <button disabled={isSubmitting} className="border border-black bg-black px-5 py-3 text-xs font-bold text-white disabled:opacity-60">
          {isSubmitting ? "Submitting..." : "Submit"}
        </button>
      </form>
      {message && <p role="status" aria-live="polite" className="mt-2 text-sm">{message}</p>}
    </div>
  );
}