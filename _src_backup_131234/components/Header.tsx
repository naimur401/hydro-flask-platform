"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, User, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function Header() {
  const { data: cart } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const id = localStorage.getItem("cart_session");
      return id ? (await api.get(`/cart/${id}`)).data : { items: [] };
    },
  });
  const pathname = usePathname();
  const { data: me } = useQuery({
    queryKey: ["me", pathname],
    queryFn: async () => (await api.get("/auth/me")).data,
    retry: false,
  });

  const count = cart?.items?.reduce((s: number, i: any) => s + i.quantity, 0) || 0;

  return (
    <header className="sticky top-0 z-50 border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-black">Nodi Bottles</Link>
        <nav className="flex gap-6 text-sm font-semibold">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/wishlist">Wishlist</Link><Link href="/faq">FAQ</Link>{me?.role === "ADMIN" && <Link href="/admin">Admin</Link>}
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/shop" aria-label="Search"><Search size={20} /></Link>
          <Link href="/account" aria-label="Account"><User size={20} /></Link>
          <Link href="/cart" aria-label="Cart" className="flex items-center gap-1">
            <ShoppingBag size={20} /> {count}
          </Link>
        </div>
      </div>
    </header>
  );
}