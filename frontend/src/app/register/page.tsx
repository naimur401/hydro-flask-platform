"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "", dob: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const registerMutation = useMutation({
    mutationFn: async () => {
      if (formData.password !== formData.confirmPassword) {
        throw new Error("Passwords do not match");
      }
      const { data } = await api.post("/auth/register", {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password
      });
      return data;
    },
    onSuccess: () => {
      alert("Account created successfully! Please login.");
      router.push("/login");
    },
    onError: (error: any) => {
      alert(error.response?.data?.error || error.message || "Registration failed");
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-4xl md:text-5xl font-black mb-10 tracking-tight">Create an Account</h1>
      
      <h2 className="text-[17px] font-bold mb-6">Personal Information</h2>
      
      <form onSubmit={(e) => { e.preventDefault(); registerMutation.mutate(); }}>
        
        {/* Wide Grid Layout: First Name, Last Name, DOB side by side */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <div>
            <label className="block text-sm mb-2 text-gray-700">First Name *</label>
            <input type="text" name="firstName" required onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
          </div>
          <div>
            <label className="block text-sm mb-2 text-gray-700">Last Name *</label>
            <input type="text" name="lastName" required onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
          </div>
          <div>
            <label className="block text-sm mb-2 text-gray-700">Date of Birth</label>
            <input type="date" name="dob" onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:border-black text-gray-500" />
          </div>
        </div>

        <div className="mb-5 w-full md:w-[calc(66.666%-10px)]">
          <label className="block text-sm mb-2 text-gray-700">Email *</label>
          <input type="email" name="email" required onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
          <div className="relative">
            <label className="block text-sm mb-2 text-gray-700">Password *</label>
            <input 
              type={showPassword ? "text" : "password"} 
              name="password" 
              required 
              onChange={handleChange} 
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:border-black pr-10" 
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-[38px] text-gray-400 hover:text-black">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className="relative">
            <label className="block text-sm mb-2 text-gray-700">Confirm Password *</label>
            <input 
              type={showConfirmPassword ? "text" : "password"} 
              name="confirmPassword" 
              required 
              onChange={handleChange} 
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:border-black pr-10" 
            />
            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-[38px] text-gray-400 hover:text-black">
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Bottom Area */}
        <div className="max-w-md mx-auto">
          <button 
            type="submit" 
            disabled={registerMutation.isPending}
            className="w-full bg-black text-white py-4 rounded-md font-bold text-md hover:bg-gray-800 transition-colors mb-6"
          >
            {registerMutation.isPending ? "Creating..." : "Sign Up"}
          </button>

          <div className="text-center text-sm mb-4">
            <span className="text-gray-600">Already have an account? </span>
            <Link href="/login" className="font-bold underline text-blue-600">Sign In</Link>
          </div>

          
        </div>

      </form>
    </div>
  );
}