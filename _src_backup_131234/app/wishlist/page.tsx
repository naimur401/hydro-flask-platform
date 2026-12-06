"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

export default function WishlistPage() {
  const client = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => (await api.get("/wishlist")).data,
  });
  async function remove(id: string) {
    await api.delete(`/wishlist/${id}`);
    client.invalidateQueries({ queryKey: ["wishlist"] });
  }
  if (isLoading) return <p className="p-12">Loading...</p>;
  if (isError) return <p className="p-12">Please log in to see your wishlist.</p>;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold">Wishlist</h1>
      {data.length === 0 && <p>Your wishlist is empty.</p>}
      {data.map((i: any) => (
        <div key={i.id} className="flex justify-between border-b py-3">
          <Link href={`/products/${i.product.slug}`}>{i.product.name} - ${(i.product.price / 100).toFixed(2)}</Link>
          <button onClick={() => remove(i.id)} className="text-red-600">Remove</button>
        </div>
      ))}
    </div>
  );
}