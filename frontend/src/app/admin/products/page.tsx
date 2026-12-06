"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

const box = "rounded border p-2";

export default function AdminProducts() {
  const client = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["adminProducts"],
    queryFn: async () => (await api.get("/admin/products")).data,
  });

  async function save(e: React.FormEvent<HTMLFormElement>, id?: string) {
    e.preventDefault();
    const form = e.currentTarget;
    const f: any = Object.fromEntries(new FormData(form));
    const body = { ...f, price: Math.round(Number(f.price) * 100), stock: Number(f.stock) };
    try {
      if (id) await api.patch(`/admin/products/${id}`, body);
      else { await api.post("/admin/products", body); form.reset(); }
      client.invalidateQueries();
      alert("Saved");
    } catch (err: any) {
      alert(err.response?.data?.error || "Save failed");
    }
  }

  if (isLoading) return <p className="p-12">Loading...</p>;
  if (isError) return <p className="p-12">Admin login required.</p>;

  const common = (p?: any) => (
    <>
      <input name="price" type="number" step="0.01" min="0.01" required placeholder="Price ($)" defaultValue={p ? p.price / 100 : ""} className={box} />
      <input name="stock" type="number" min="0" required placeholder="Stock" defaultValue={p?.inventory?.quantity ?? ""} className={box} />
      <select name="status" defaultValue={p?.status || "ACTIVE"} className={box}>
        <option>ACTIVE</option><option>DRAFT</option><option>ARCHIVED</option>
      </select>
      <button className="rounded bg-black px-4 py-2 text-white">{p ? "Update" : "Add"}</button>
    </>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link href="/admin" className="underline">Dashboard</Link>
      <h1 className="my-6 text-3xl font-bold">Products</h1>
      <form onSubmit={(e) => save(e)} className="mb-8 flex flex-wrap gap-2 rounded border p-4">
        <input name="name" required minLength={2} placeholder="Product name" className={box} />
        <input name="description" placeholder="Description" className={box} />
        <input name="image" type="url" required placeholder="Image URL" className={box} />
        {common()}
      </form>
      {data.map((p: any) => (
        <form key={p.id} onSubmit={(e) => save(e, p.id)} className="flex flex-wrap items-center gap-2 border-b py-3">
          <span className="w-48 font-bold">{p.name}</span>
          {common(p)}
        </form>
      ))}
    </div>
  );
}