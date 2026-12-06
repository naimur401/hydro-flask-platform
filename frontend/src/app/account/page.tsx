"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

type AccountUser = {
  firstName: string | null;
  email: string;
};

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<AccountUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await api.get<AccountUser>("/auth/me");
        setUser(data);
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [router]);

  const handleLogout = async () => {
    await api.post("/auth/logout");
    router.push("/");
    router.refresh();
  };

  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>Loading...</div>;
  if (!user) return null;

  return (
    <main className="mx-auto max-w-[1100px] px-5 py-12 md:px-8 md:py-16">
      <h1 className="text-4xl font-black tracking-[-0.04em]">My Account</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
        <aside className="h-fit border-b border-gray-200 pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8">
          <p className="font-bold">Welcome, {user.firstName}!</p>
          <p className="mt-1 text-sm text-gray-500">{user.email}</p>
          <nav className="mt-6 grid grid-cols-2 gap-3 text-sm md:grid-cols-1">
            <Link href="/account" className="border-b border-black pb-1 font-bold md:border-0 md:pb-0">Dashboard</Link>
            <Link href="/account/orders" className="text-gray-600 hover:text-black">Order History</Link>
            <Link href="/account/addresses" className="text-gray-600 hover:text-black">Address Book</Link>
            <Link href="/rewards" className="text-gray-600 hover:text-black">Rewards</Link>
            <Link href="/wishlist" className="text-gray-600 hover:text-black">Wishlist</Link>
            <button onClick={handleLogout} className="text-left font-bold text-red-700">Logout</button>
          </nav>
        </aside>
        <section>
          <h2 className="text-2xl font-black">Dashboard</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Link href="/account/orders" className="border border-gray-200 p-6 hover:border-black">
              <p className="text-sm font-bold">Order History</p>
              <p className="mt-2 text-sm text-gray-600">View, track and review recent purchases.</p>
            </Link>
            <Link href="/account/addresses" className="border border-gray-200 p-6 hover:border-black">
              <p className="text-sm font-bold">Address Book</p>
              <p className="mt-2 text-sm text-gray-600">Manage saved shipping addresses for checkout.</p>
            </Link>
            <Link href="/wishlist" className="border border-gray-200 p-6 hover:border-black">
              <p className="text-sm font-bold">Wishlist</p>
              <p className="mt-2 text-sm text-gray-600">Return to products saved for later.</p>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
