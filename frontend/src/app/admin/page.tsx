"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";
import { Package, Users, ShoppingCart, DollarSign } from "lucide-react";

export default function AdminDashboard() {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      const { data } = await api.get("/admin/dashboard");
      return data;
    },
  });

  if (isLoading) return <div style={{ padding: '50px', textAlign: 'center' }}>Loading Admin Data...</div>;
  if (isError) return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-3xl font-black">Admin access required</h1>
      <p className="mt-3 text-sm text-gray-600">Sign in with an administrator account to view store analytics.</p>
      <Link href="/admin/login" className="mt-6 inline-block rounded-full bg-black px-7 py-3 text-sm font-bold text-white">Admin login</Link>
    </main>
  );

  const statCards = [
    { title: "Total Sales", value: `$${((stats?.totalSales || 0) / 100).toFixed(2)}`, icon: <DollarSign size={24} /> },
    { title: "Total Orders", value: stats?.totalOrders || 0, icon: <ShoppingCart size={24} /> },
    { title: "Total Products", value: stats?.totalProducts || 0, icon: <Package size={24} /> },
    { title: "Total Customers", value: stats?.totalCustomers || 0, icon: <Users size={24} /> },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      
      {/* Sidebar */}
      <aside style={{ width: '250px', backgroundColor: 'white', borderRight: '1px solid #e5e7eb', padding: '20px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '30px' }}>Admin Panel</h2>
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <li><Link href="/admin" style={{ color: 'black', fontWeight: 'bold', textDecoration: 'none' }}>Dashboard</Link></li>
          <li><Link href="/admin/products" style={{ color: '#6b7280', textDecoration: 'none' }}>Products</Link></li>
          <li><Link href="/admin/orders" style={{ color: '#6b7280', textDecoration: 'none' }}>Orders</Link></li>
          <li><Link href="/admin/returns" style={{ color: '#6b7280', textDecoration: 'none' }}>Returns</Link></li>
          <li><Link href="/admin/contact-messages" style={{ color: '#6b7280', textDecoration: 'none' }}>Contact Messages</Link></li>
          <li><Link href="/admin/colors">Colors</Link></li>
          <li><Link href="/admin/giftcards">Gift Cards</Link></li>
          <li><Link href="/admin/reviews">Reviews</Link></li>
          <li><Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Back to Store</Link></li>
        </ul>
      </aside>

      {/* Main Content */}
      <main style={{ flex: '1', padding: '40px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '30px' }}>Dashboard Overview</h1>
        
        {/* Stats Grid (SRS 19.1) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          {statCards.map((card, i) => (
            <div key={i} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ backgroundColor: '#f3f4f6', padding: '15px', borderRadius: '50%' }}>{card.icon}</div>
              <div>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '5px' }}>{card.title}</p>
                <h3 style={{ fontSize: '24px', fontWeight: 'bold' }}>{card.value}</h3>
              </div>
            </div>
          ))}
        </div>

        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>Recent Activity</h2>
          <p style={{ color: '#6b7280' }}>No recent orders to display yet.</p>
        </div>

      </main>
    </div>
  );
}
