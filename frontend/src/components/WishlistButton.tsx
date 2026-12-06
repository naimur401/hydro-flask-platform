"use client";

import { api } from "@/lib/api";

export default function WishlistButton({ productId }: { productId: string }) {
  async function save() {
    try {
      await api.post("/wishlist", { productId });
      alert("Saved to wishlist");
    } catch (e: any) {
      alert(e.response?.data?.error || "Could not save");
    }
  }
  return <button onClick={save} className="mb-6 w-full rounded-lg border py-3 font-bold">Add to Wishlist</button>;
}