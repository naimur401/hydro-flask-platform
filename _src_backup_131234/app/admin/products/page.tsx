"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

export default function AdminProducts() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["adminProducts"],
    queryFn: async () => (await api.get("/admin/products")).data,
  });

  if (isLoading) return <p className="p-12">Loading...</p>;
  if (isError) return <p className="p-12">Admin login required.</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link href="/admin" className="underline">Dashboard</Link>
      <h1 className="my-6 text-3xl font-bold">Products</h1>
      {data.map((p: any) => (
        <div key={p.id} className="flex justify-between border-b py-3">
          <span>{p.name}</span>
          <span>${(p.price / 100).toFixed(2)} ({p.status})</span>
        </div>
      ))}
    </div>
  );
}