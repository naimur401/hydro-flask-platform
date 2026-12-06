"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/auth/login", { email, password });
      return data;
    },
    onSuccess: (data) => {
      if (data.user.role !== 'ADMIN') {
        alert("Access Denied: You are not an admin.");
        return;
      }
      router.push("/admin");
    },
    onError: (error: any) => {
      alert(error.response?.data?.error || "Login failed");
    }
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f9fafb' }}>
      <div style={{ maxWidth: '400px', width: '100%', padding: '40px', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px', textAlign: 'center' }}>Admin Portal</h1>
        <p style={{ color: '#6b7280', textAlign: 'center', marginBottom: '30px', fontSize: '14px' }}>Sign in to manage Hydro Commerce</p>
        
        <form onSubmit={(e) => { e.preventDefault(); loginMutation.mutate(); }}>
          <input 
            type="email" 
            placeholder="Admin Email" 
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
            style={{ width: '100%', padding: '14px', backgroundColor: 'black', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {loginMutation.isPending ? "Authenticating..." : "Sign In to Admin"}
          </button>
        </form>

        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f9fafb', borderRadius: '6px', fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
          <p>Demo Admin: admin@hydrocommerce.com / password123</p>
        </div>
      </div>
    </div>
  );
}
