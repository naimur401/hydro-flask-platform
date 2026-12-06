"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Link from "next/link";
import { api } from "@/lib/api";

type ReturnRecord = {
  id: string;
  reason: string;
  status: string;
  adminNote: string | null;
  createdAt: string;
  order: { orderNumber: string; guestEmail: string | null; total: number };
  user: { email: string } | null;
};

export default function AdminReturnsPage() {
  const client = useQueryClient();
  const [notice, setNotice] = useState("");
  const { data = [], isLoading, isError } = useQuery<ReturnRecord[]>({
    queryKey: ["adminReturns"],
    queryFn: async () => (await api.get<ReturnRecord[]>("/admin/returns")).data,
  });
  const update = useMutation({
    mutationFn: (decision: { id: string; status: string; adminNote: string }) =>
      api.patch(`/admin/returns/${decision.id}`, { status: decision.status, adminNote: decision.adminNote }),
    onSuccess: () => {
      setNotice("Return request updated.");
      client.invalidateQueries({ queryKey: ["adminReturns"] });
      client.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) => {
      const message = axios.isAxiosError<{ error?: string }>(error) ? error.response?.data?.error : undefined;
      setNotice(message || "Could not update the return request.");
    },
  });

  if (isLoading) return <p className="p-12">Loading return requests...</p>;
  if (isError) return <p className="p-12">Admin login required.</p>;

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/admin" className="underline">Dashboard</Link>
      <h1 className="my-6 text-3xl font-black">Return requests</h1>
      <p className="mb-6 text-sm text-gray-600">Demo payments are not refunded automatically. Handle any refund separately through the payment provider.</p>
      {notice && <p role="status" className="mb-5 text-sm font-bold">{notice}</p>}
      {data.length === 0 ? (
        <p className="border-y border-gray-200 py-12 text-center text-sm text-gray-600">No return requests yet.</p>
      ) : (
        <div className="divide-y border-y border-gray-200">
          {data.map((request) => {
            const choices = request.status === "REQUESTED"
              ? [{ value: "APPROVED", label: "Approve" }, { value: "REJECTED", label: "Reject" }]
              : request.status === "APPROVED"
                ? [{ value: "RECEIVED", label: "Mark item received" }]
                : [];
            return (
              <article key={request.id} className="py-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-500">Order</p>
                    <h2 className="mt-1 font-bold">{request.order.orderNumber}</h2>
                  </div>
                  <span className="rounded-full border border-gray-300 px-3 py-1 text-xs font-bold">{request.status}</span>
                </div>
                <p className="mt-3 text-sm text-gray-600">{request.user?.email || request.order.guestEmail || "No email"}</p>
                <p className="mt-2 text-sm"><span className="text-gray-500">Reason:</span> {request.reason.replaceAll("_", " ")}</p>
                <p className="mt-1 text-xs text-gray-500">Submitted {new Date(request.createdAt).toLocaleDateString()} · Order total ${(request.order.total / 100).toFixed(2)}</p>
                {request.adminNote && <p className="mt-2 text-sm text-gray-600">Staff note: {request.adminNote}</p>}
                {choices.length > 0 && (
                  <form
                    className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const values = new FormData(event.currentTarget);
                      update.mutate({
                        id: request.id,
                        status: String(values.get("status") || ""),
                        adminNote: String(values.get("adminNote") || ""),
                      });
                    }}
                  >
                    <label className="text-xs font-bold">
                      Decision
                      <select name="status" defaultValue={choices[0].value} className="mt-1 block w-full rounded border p-2 text-sm font-normal">
                        {choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
                      </select>
                    </label>
                    <label className="min-w-0 flex-1 text-xs font-bold">
                      Staff note (required when rejecting)
                      <input name="adminNote" defaultValue={request.adminNote || ""} maxLength={500} className="mt-1 block w-full rounded border p-2 text-sm font-normal" />
                    </label>
                    <button disabled={update.isPending} className="rounded bg-black px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                      {update.isPending ? "Saving..." : "Save"}
                    </button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
