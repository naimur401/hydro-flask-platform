"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";
import axios from "axios";

const statuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED", "REFUNDED"];

type AdminOrder = {
  id: string;
  orderNumber: string;
  total: number;
  guestEmail: string | null;
  notes: string | null;
  status: string;
  payment: { provider: string; status: string } | null;
  shipment: {
    carrier: string | null;
    trackingNumber: string | null;
    status: string;
    shippedAt: string | null;
    deliveredAt: string | null;
  } | null;
  items: { id: string; quantity: number; name: string }[];
};

export default function AdminOrders() {
  const client = useQueryClient();
  const [shipmentNotice, setShipmentNotice] = useState("");
  const { data = [], isLoading, isError } = useQuery<AdminOrder[]>({
    queryKey: ["adminOrders"],
    queryFn: async () => (await api.get("/admin/orders")).data,
  });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/admin/orders/${id}`, { status }),
    onSuccess: () => client.invalidateQueries(),
    onError: () => alert("Update failed"),
  });
  const updateShipment = useMutation({
    mutationFn: (shipment: { id: string; carrier: string; trackingNumber: string; status: string }) =>
      api.patch(`/admin/orders/${shipment.id}/shipment`, {
        carrier: shipment.carrier,
        trackingNumber: shipment.trackingNumber,
        status: shipment.status,
      }),
    onSuccess: () => {
      setShipmentNotice("Shipment details saved.");
      client.invalidateQueries({ queryKey: ["adminOrders"] });
    },
    onError: (error) => {
      const message = axios.isAxiosError<{ error?: string }>(error) ? error.response?.data?.error : undefined;
      setShipmentNotice(message || "Could not save shipment details.");
    },
  });
  const updatePayment = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/orders/${id}/payment`, { status: "PAID" }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["adminOrders"] }),
    onError: (error) => {
      const message = axios.isAxiosError<{ error?: string }>(error) ? error.response?.data?.error : undefined;
      setShipmentNotice(message || "Could not update payment status.");
    },
  });

  if (isLoading) return <p className="p-12">Loading...</p>;
  if (isError) return <p className="p-12">Admin login required.</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link href="/admin" className="underline">Dashboard</Link>
      <h1 className="my-6 text-3xl font-bold">Orders</h1>
      {shipmentNotice && <p role="status" className="mb-4 text-sm font-bold">{shipmentNotice}</p>}
      {data.map((o) => (
        <div key={o.id} className="mb-4 rounded border p-4">
          <p className="font-bold">{o.orderNumber} - ${(o.total / 100).toFixed(2)}</p>
          <p className="text-sm text-gray-500">{o.guestEmail} | {o.notes}</p>
          <p className="mt-2 text-sm">Payment: {o.payment ? `${o.payment.status} · ${o.payment.provider.replaceAll("_", " ")}` : "Not recorded"}</p>
          {o.payment?.provider === "cash_on_delivery" && o.payment.status === "PENDING" && (
            <button
              type="button"
              disabled={updatePayment.isPending}
              onClick={() => updatePayment.mutate(o.id)}
              className="mt-2 rounded border border-black px-3 py-2 text-xs font-bold disabled:opacity-60"
            >
              {updatePayment.isPending ? "Updating..." : "Mark cash collected"}
            </button>
          )}
          {o.items.map((i) => <p key={i.id}>{i.quantity} x {i.name}</p>)}
          <select value={o.status} onChange={(e) => update.mutate({ id: o.id, status: e.target.value })} className="mt-2 rounded border p-2">
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <form
            className="mt-5 grid gap-3 border-t pt-4 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              updateShipment.mutate({
                id: o.id,
                carrier: String(values.get("carrier") || ""),
                trackingNumber: String(values.get("trackingNumber") || ""),
                status: String(values.get("shipmentStatus") || "PENDING"),
              });
            }}
          >
            <label className="text-xs font-bold">
              Carrier
              <input name="carrier" defaultValue={o.shipment?.carrier || ""} placeholder="e.g. UPS" className="mt-1 w-full rounded border p-2 text-sm font-normal" />
            </label>
            <label className="text-xs font-bold">
              Tracking number
              <input name="trackingNumber" defaultValue={o.shipment?.trackingNumber || ""} placeholder="Tracking number" className="mt-1 w-full rounded border p-2 text-sm font-normal" />
            </label>
            <label className="text-xs font-bold">
              Shipment status
              <select name="shipmentStatus" defaultValue={o.shipment?.status || "PENDING"} className="mt-1 w-full rounded border p-2 text-sm font-normal">
                {["PENDING", "SHIPPED", "IN_TRANSIT", "DELIVERED", "RETURNED"].map((shipmentStatus) => (
                  <option key={shipmentStatus} value={shipmentStatus}>{shipmentStatus.replaceAll("_", " ")}</option>
                ))}
              </select>
            </label>
            <div className="flex items-end">
              <button disabled={updateShipment.isPending} className="rounded bg-black px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                {updateShipment.isPending ? "Saving..." : "Save shipment"}
              </button>
            </div>
          </form>
        </div>
      ))}
    </div>
  );
}