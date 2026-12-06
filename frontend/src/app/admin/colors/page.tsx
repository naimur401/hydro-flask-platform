"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

export default function AdminColors() {
  const client = useQueryClient();
  const { data, isError } = useQuery({
    queryKey: ["adminColors"],
    queryFn: async () => (await api.get("/admin/colors")).data,
  });

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await api.post("/admin/colors", Object.fromEntries(new FormData(e.currentTarget)));
      client.invalidateQueries();
      alert("Saved");
    } catch (err: any) {
      alert(err.response?.data?.error || "Save failed");
    }
  }

  if (isError) return <p className="p-12">Admin login required.</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/admin" className="underline">Dashboard</Link>
      <h1 className="my-6 text-3xl font-bold">Product Colors</h1>
      <form onSubmit={save} className="mb-8 flex flex-wrap gap-2">
        <select name="productId" required className="rounded border p-2">
          {data?.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input name="name" required placeholder="Color name" className="rounded border p-2" />
        <input name="color" type="color" className="h-10 w-16" />
        <input name="image" type="url" required placeholder="Image URL for this color" className="rounded border p-2" />
        <button className="rounded bg-black px-4 py-2 text-white">Save</button>
      </form>
      {data?.map((p: any) => (
        <p key={p.id} className="border-b py-2">
          <b>{p.name}:</b> {p.variants.map((v: any) => v.name).join(", ") || "No colors"}
        </p>
      ))}
    </div>
  );
}