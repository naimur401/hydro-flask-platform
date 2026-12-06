"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

export default function AdminGiftCards() {
  const client = useQueryClient();
  const { data, isError } = useQuery({
    queryKey: ["giftCards"],
    queryFn: async () => (await api.get("/admin/giftcards")).data,
  });
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f: any = Object.fromEntries(new FormData(form));
    await api.post("/admin/giftcards", { amount: Math.round(Number(f.amount) * 100), message: f.message });
    form.reset();
    client.invalidateQueries({ queryKey: ["giftCards"] });
  }
  if (isError) return <p className="p-12">Admin login required.</p>;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/admin" className="underline">Dashboard</Link>
      <h1 className="my-6 text-3xl font-bold">Gift Cards</h1>
      <form onSubmit={create} className="mb-8 flex flex-wrap gap-2">
        <input name="amount" type="number" min="1" step="0.01" required placeholder="Amount ($)" className="rounded border p-2" />
        <input name="message" maxLength={200} placeholder="Message" className="rounded border p-2" />
        <button className="rounded bg-black px-4 py-2 text-white">Create</button>
      </form>
      {data?.map((g: any) => (
        <p key={g.id} className="border-b py-2">
          <b>{g.code}</b> | Balance: ${(g.balance / 100).toFixed(2)} | {g.message}
        </p>
      ))}
    </div>
  );
}