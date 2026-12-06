"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

export default function CartPage() {
  const client = useQueryClient();
  const { data: cart, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const id = localStorage.getItem("cart_session");
      return id ? (await api.get(`/cart/${id}`)).data : { items: [] };
    },
  });

  const change = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      const url = `/cart/${localStorage.getItem("cart_session")}/items/${id}`;
      return quantity === 0 ? api.delete(url) : api.patch(url, { quantity });
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["cart"] }),
  });

  if (isLoading) return <p className="p-12 text-center">Loading...</p>;
  const items = cart?.items || [];
  const subtotal = items.reduce((sum: number, i: any) => sum + i.product.price * i.quantity, 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold">Your Cart</h1>
      {items.length === 0 && <p>Cart is empty. <Link href="/" className="underline">Continue shopping</Link></p>}
      {items.map((i: any) => (
        <div key={i.id} className="flex items-center gap-4 border-b py-4">
          <img src={i.product.images[0]?.url} alt={i.product.name} className="h-20 w-20 rounded object-cover" />
          <div className="flex-1">
            <p className="font-bold">{i.product.name}</p>
            <p className="text-sm text-gray-500">{i.variant?.name}</p>
            <p>${(i.product.price / 100).toFixed(2)}</p>
          </div>
          <button disabled={i.quantity <= 1} onClick={() => change.mutate({ id: i.id, quantity: i.quantity - 1 })} className="border px-3">-</button>
          <span>{i.quantity}</span>
          <button disabled={i.quantity >= 99} onClick={() => change.mutate({ id: i.id, quantity: i.quantity + 1 })} className="border px-3">+</button>
          <button onClick={() => change.mutate({ id: i.id, quantity: 0 })} className="text-red-600">Remove</button>
        </div>
      ))}
      {items.length > 0 && (
        <div className="mt-6 text-right">
          <p className="mb-4 text-xl font-bold">Subtotal: ${(subtotal / 100).toFixed(2)}</p>
          <Link href="/checkout" className="rounded bg-black px-6 py-3 text-white">Checkout</Link>
        </div>
      )}
    </div>
  );
}