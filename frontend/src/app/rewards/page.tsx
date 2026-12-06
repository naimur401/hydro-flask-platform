"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function RewardsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["rewards"],
    queryFn: async () => (await api.get("/rewards")).data,
    staleTime: 0,
  });
  if (isLoading) return <p className="p-12">Loading...</p>;
  if (isError) return <p className="p-12">Please log in to see your rewards.</p>;
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold">Rewards</h1>
      <p className="mb-2 text-4xl font-black">{data.points} points</p>
      <p className="mb-6 text-gray-500">You earn points when an order is delivered. Redeeming points is not available yet.</p>
      {data.history.map((h: any) => (
        <p key={h.orderNumber} className="border-b py-2">{h.orderNumber}: +{h.points}</p>
      ))}
    </div>
  );
}