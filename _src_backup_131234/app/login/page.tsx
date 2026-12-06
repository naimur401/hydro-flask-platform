"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/auth/login", { email, password });
      return data;
    },
    onSuccess: () => {
      router.push("/account");
    },
    onError: (error: any) => {
      alert(error.response?.data?.error || "Login failed");
    }
  });

  return (
    <div style={{ maxWidth: '400px', margin: '80px auto', padding: '0 20px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '30px', textAlign: 'center' }}>Login</h1>
      
      <form onSubmit={(e) => { e.preventDefault(); loginMutation.mutate(); }}>
        <input 
          type="email" 
          placeholder="Email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          required 
          style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '6px', marginBottom: '15px' }}
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
          style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '6px', marginBottom: '20px' }}
        />
        
        <button 
          type="submit" 
          disabled={loginMutation.isPending}
          style={{ width: '100%', padding: '14px', backgroundColor: 'black', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginBottom: '15px' }}
        >
          {loginMutation.isPending ? "Logging in..." : "Sign In"}
        </button>
      </form>

      <p style={{ textAlign: 'center', color: '#6b7280' }}>
        Don't have an account? <Link href="/register" style={{ color: 'black', fontWeight: 'bold' }}>Register</Link>
      </p>
      
      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#f9fafb', borderRadius: '6px', fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
        <p>Demo Customer: customer@example.com / password123</p>
        <p>Demo Admin: admin@hydrocommerce.com / password123</p>
      </div>
    </div>
  );
}
