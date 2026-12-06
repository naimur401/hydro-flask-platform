"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ChevronDown, ChevronUp, Building, Info, Package, Droplet, Shield, Store } from "lucide-react";

export default function FAQPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Categories matching your screenshot
  const categories = [
    { name: "Corporate Responsibilities", icon: <Building size={24} /> },
    { name: "General", icon: <Info size={24} /> },
    { name: "Order Inquiries", icon: <Package size={24} /> },
    { name: "Product Info", icon: <Droplet size={24} /> },
    { name: "Warranty", icon: <Shield size={24} /> },
    { name: "Retail Information", icon: <Store size={24} /> },
  ];

  // Sample FAQ Data (based on SRS Section 18)
  const faqs = [
    { q: "How long do Hydro Commerce bottles keep drinks cold?", a: "Our TempShield double-wall vacuum insulation keeps drinks cold up to 24 hours and hot up to 12 hours.", cat: "Product Info" },
    { q: "What is your return policy?", a: "We offer a 30-day return policy on unused items in original packaging. Please visit our Returns page for more details.", cat: "Order Inquiries" },
    { q: "Do you ship internationally?", a: "Currently, we only ship within the United States. We are working on expanding to international markets soon.", cat: "Order Inquiries" },
    { q: "Are your bottles dishwasher safe?", a: "Yes, all our standard mouth and wide mouth bottles are dishwasher safe. We recommend washing the lids by hand.", cat: "Product Info" },
    { q: "How do I file a warranty claim?", a: "Please visit our Warranty page and fill out the submission form with your proof of purchase.", cat: "Warranty" },
  ];

  const filteredFaqs = faqs.filter(faq => 
    faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
    faq.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      
      {/* Blue Header Section */}
      <section className="bg-[#0b6a8b] py-20 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-8">Hi! How can we help?</h1>
        
        <div className="max-w-2xl mx-auto relative">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400">
            <Search size={20} />
          </div>
          <input 
            type="text" 
            placeholder="Search help articles" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-full border-none focus:outline-none focus:ring-2 focus:ring-white shadow-lg text-gray-700"
          />
        </div>
      </section>

      {/* Browse by Category */}
      <section className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">Browse by Category</h2>
        <p className="text-sm text-gray-500 mb-10">Explore our knowledge base and see everything we have to offer.</p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((cat, i) => (
            <button 
              key={i}
              onClick={() => setSearchQuery(cat.name)}
              className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center justify-center gap-3"
            >
              <div className="text-[#0b6a8b] bg-gray-50 p-3 rounded-full">
                {cat.icon}
              </div>
              <span className="text-sm font-bold text-gray-800">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Search Results / FAQ List (Appears when searching or clicking category) */}
      {(searchQuery || filteredFaqs.length > 0) && (
        <section className="max-w-3xl mx-auto px-4 pb-16">
          <h2 className="text-xl font-bold mb-6 border-b pb-2">
            {searchQuery ? `Search Results for "${searchQuery}"` : "Frequently Asked Questions"}
          </h2>
          
          <div className="space-y-4">
            {filteredFaqs.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No articles found. Please try a different search.</p>
            ) : (
              filteredFaqs.map((faq, i) => (
                <div key={i} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <button 
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex justify-between items-center p-5 text-left font-bold text-gray-800 hover:bg-gray-50 transition-colors"
                  >
                    {faq.q}
                    {openFaq === i ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </button>
                  {openFaq === i && (
                    <div className="p-5 pt-0 text-sm text-gray-600 border-t border-gray-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Still have questions? */}
      <section className="max-w-xl mx-auto px-4 text-center mt-10">
        <h2 className="text-2xl font-bold mb-2">Still have questions?</h2>
        <p className="text-sm text-gray-500 mb-6">We are here to help!</p>
        <Link href="/contact" className="inline-block bg-black text-white px-8 py-3 rounded-md font-bold text-sm hover:bg-gray-800 transition-colors">
          Contact Us
        </Link>
      </section>

    </div>
  );
}