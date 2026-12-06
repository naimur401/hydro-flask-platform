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

        {/* Password Strength Info */}
        <div className="text-[13px] text-gray-500 mb-8 pl-1">
          <p className="mb-2">Password Strength: No Password</p>
          <div className="flex items-start gap-2 mb-1">
            <span className="text-green-600">✓</span>
            <p>Minimum of different classes of characters in password is 3. Classes of characters: Lower Case, Upper Case, Digits, Special Characters.</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-green-600">✓</span>
            <p>Minimum length of this field must be equal or greater than 8 symbols. Leading and trailing spaces will be ignored.</p>
          </div>
        </div>

        {/* Newsletter Checkbox */}
        <div className="flex items-start gap-3 mb-8">
          <input type="checkbox" className="w-4 h-4 mt-1 border-gray-300 rounded text-black focus:ring-black" />
          <label className="text-sm text-gray-600">Yes, add me to the Hydro Flask newsletter and marketing emails. By checking this box you are agreeing to our <Link href="/privacy" className="underline text-blue-600">Privacy Policy</Link>.</label>
        </div>

        {/* reCAPTCHA Box */}
        <div className="mb-10">
          <div className="inline-flex items-center bg-[#f9f9f9] border border-gray-300 rounded-md p-1 pr-3">
            <div className="bg-[#1a73e8] text-white text-[10px] font-bold px-2 py-1 rounded-l-md">reCAPTCHA</div>
            <span className="text-[10px] text-gray-500 ml-2">Privacy - Terms</span>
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

          <div className="text-center text-[13px] text-gray-600 leading-relaxed">
            By creating an account, you agree to Hydro Commerce's<br />
            <Link href="/privacy" className="underline font-bold">Privacy Policy</Link> & <Link href="/terms" className="underline font-bold">Terms & Conditions</Link>
          </div>
        </div>

      </form>
    </div>
  );
}