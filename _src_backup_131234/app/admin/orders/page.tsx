"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

const statuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED", "REFUNDED"];

export default function AdminOrders() {
  const client = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["adminOrders"],
    queryFn: async () => (await api.get("/admin/orders")).data,
  });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/admin/orders/${id}`, { status }),
    onSuccess: () => client.invalidateQueries(),
    onError: () => alert("Update failed"),
  });

  if (isLoading) return <p className="p-12">Loading...</p>;
  if (isError) return <p className="p-12">Admin login required.</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link href="/admin" className="underline">Dashboard</Link>
      <h1 className="my-6 text-3xl font-bold">Orders</h1>
      {data.map((o: any) => (
        <div key={o.id} className="mb-4 rounded border p-4">
          <p className="font-bold">{o.orderNumber} - ${(o.total / 100).toFixed(2)}</p>
          <p className="text-sm text-gray-500">{o.guestEmail} | {o.notes}</p>
          {o.items.map((i: any) => <p key={i.id}>{i.quantity} x {i.name}</p>)}
          <select value={o.status} onChange={(e) => update.mutate({ id: o.id, status: e.target.value })} className="mt-2 rounded border p-2">
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}