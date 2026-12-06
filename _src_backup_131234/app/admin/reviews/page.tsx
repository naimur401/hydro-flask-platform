"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function AdminReviews() {
  const client = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["adminReviews"],
    queryFn: async () => (await api.get("/admin/reviews")).data,
  });
  async function approve(id: string) {
    await api.patch(`/admin/reviews/${id}`);
    client.invalidateQueries();
  }
  if (isLoading) return <p className="p-12">Loading...</p>;
  if (isError) return <p className="p-12">Admin login required.</p>;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold">Pending Reviews</h1>
      {data.length === 0 && <p>Nothing to approve.</p>}
      {data.map((r: any) => (
        <div key={r.id} className="mb-3 rounded border p-4">
          <p className="font-bold">{r.product.name} - {r.rating}/5</p>
          <p className="mb-2">{r.comment}</p>
          <button onClick={() => approve(r.id)} className="rounded bg-black px-4 py-2 text-white">Approve</button>
        </div>
      ))}
    </div>
  );
}