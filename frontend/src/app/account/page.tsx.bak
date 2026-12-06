"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await api.get("/auth/me");
        setUser(data);
      } catch (error) {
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
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '30px' }}>My Account</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '40px' }}>
        
        {/* Sidebar */}
        <div style={{ borderRight: '1px solid #e5e7eb', paddingRight: '20px' }}>
          <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>Welcome, {user.firstName}!</p>
          <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '30px' }}>{user.email}</p>
          
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <li><Link href="/account" style={{ color: 'black', fontWeight: 'bold', textDecoration: 'none' }}>Dashboard</Link></li>
            <li><Link href="/account/orders" style={{ color: '#6b7280', textDecoration: 'none' }}>Order History</Link></li>
            <li><Link href="/account/profile" style={{ color: '#6b7280', textDecoration: 'none' }}>Profile Settings</Link></li>
            <li><button onClick={handleLogout} style={{ background: 'none', border: 'none', color: 'red', cursor: 'pointer', padding: 0, fontWeight: 'bold' }}>Logout</button></li>
          </ul>
        </div>

        {/* Main Content */}
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>Dashboard</h2>
          <div style={{ padding: '20px', backgroundColor: '#f9fafb', borderRadius: '8px', marginBottom: '20px' }}>
            <p>From your account dashboard, you can view your recent orders, manage your shipping addresses, and edit your password.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
