"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function Reviews({ productId }: { productId: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const { data } = useQuery({
    queryKey: ["reviews", productId],
    queryFn: async () => (await api.get(`/reviews/${productId}`)).data,
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/reviews", { productId, rating, comment });
      setComment("");
      alert("Review sent for approval");
    } catch (err: any) {
      alert(err.response?.data?.error || "Could not send review");
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-2xl">
      <h2 className="mb-4 text-2xl font-bold">Reviews</h2>
      {data?.length === 0 && <p>No reviews yet.</p>}
      {data?.map((r: any) => (
        <div key={r.id} className="border-b py-3">
          <p className="font-bold">{r.user.firstName} - {r.rating}/5</p>
          <p>{r.comment}</p>
        </div>
      ))}
      <form onSubmit={submit} className="mt-6 space-y-3">
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="rounded border p-2">
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
        </select>
        <textarea required value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Your review" className="w-full rounded border p-3" />
        <button className="rounded bg-black px-6 py-3 text-white">Submit Review</button>
      </form>
    </div>
  );
}