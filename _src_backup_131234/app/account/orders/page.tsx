"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function OrdersPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => (await api.get("/orders/mine")).data,
  });
  if (isLoading) return <p className="p-12">Loading...</p>;
  if (isError) return <p className="p-12">Could not load orders. Log in and check the backend.</p>;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold">Order History</h1>
      {data.length === 0 && <p>No orders yet.</p>}
      {data.map((o: any) => (
        <div key={o.id} className="mb-4 rounded border p-4">
          <p className="font-bold">{o.orderNumber} ({o.status})</p>
          {o.items.map((i: any) => <p key={i.id}>{i.quantity} x {i.name}</p>)}
          <p>Total: ${(o.total / 100).toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}