"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

export default function ShopPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await api.get("/products/categories")).data,
  });
  const products = useQuery({
    queryKey: ["shop", q, category],
    queryFn: async () => (await api.get("/products", { params: { q, category } })).data,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold">Shop</h1>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="mb-4 w-full rounded border p-3" />
      <div className="mb-8 flex flex-wrap gap-2">
        {[{ slug: "", name: "All" }, ...(categories.data || [])].map((c: any) => (
          <button key={c.slug} onClick={() => setCategory(c.slug)} className={`rounded-full border px-4 py-2 text-sm ${category === c.slug ? "bg-black text-white" : ""}`}>
            {c.name}
          </button>
        ))}
      </div>
      {products.isLoading && <p>Loading...</p>}
      {products.isError && <p>Could not load products.</p>}
      {products.data?.length === 0 && <p>No products found.</p>}
      <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
        {products.data?.map((p: any) => (
          <Link key={p.id} href={`/products/${p.slug}`} className="rounded border p-3">
            <img src={p.images[0]?.url} alt={p.name} className="mb-3 aspect-square w-full rounded object-cover" />
            <p className="font-bold">{p.name}</p>
            <p>${(p.price / 100).toFixed(2)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}