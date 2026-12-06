"use client";

import { useState } from "react";
import { PenLine, X } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { isAxiosError } from "axios";

export default function ContactPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState("");

  async function submitContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormMessage("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: `${String(data.get("firstName") || "").trim()} ${String(data.get("lastName") || "").trim()}`.trim(),
      email: String(data.get("email") || "").trim(),
      subject: String(data.get("topic") || data.get("subject") || "Website inquiry"),
      message: String(data.get("comments") || "").trim(),
    };
    try {
      await api.post("/public/contact", payload);
      form.reset();
      setFormMessage("Thank you. Our team has received your message.");
      setIsModalOpen(false);
    } catch (error) {
      setFormMessage(
        isAxiosError<{ error?: string }>(error)
          ? error.response?.data?.error || "Could not send your message. Please try again."
          : "Could not send your message. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="bg-white min-h-screen">
      
      {/* Main Contact Section */}
      <section className="max-w-7xl mx-auto px-4 py-16 flex flex-col md:flex-row gap-16">
        
        {/* Left Side: Info Text */}
        <div className="w-full md:w-2/3">
          <h1 className="text-4xl font-black mb-8">Contact Us</h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Send us a message using the form and include your order number if your question is about a purchase.
          </p>
          <p className="text-sm text-gray-600 mb-8">
            For return eligibility, see our <Link href="/shipping" className="underline font-bold text-blue-600">Shipping &amp; Returns</Link> information. Eligible customers can request a return from <Link href="/account/orders" className="underline font-bold text-blue-600">Account Orders</Link>.
          </p>
          {formMessage && (
            <p className="mb-6 rounded-md border border-gray-300 bg-gray-50 p-4 text-sm font-bold">{formMessage}</p>
          )}
        </div>

        {/* Right Side: Sidebar Buttons */}
        <div className="w-full md:w-1/3">
          <div>
            <h3 className="text-lg font-bold mb-2">Write Us</h3>
            <p className="text-sm text-gray-600 mb-4">Send our store team a message using the contact form.</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 bg-black text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-gray-800 transition-colors"
            >
              <PenLine size={16} /> Write to Us
            </button>
          </div>
        </div>
      </section>

      {/* Modal (Popup Form) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl my-8 relative">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold">Hydro Flask Contact Form</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-black">
                <X size={24} />
              </button>
            </div>

            {/* Modal Body (Form) */}
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-6">
                Choose a topic and include the details that will help us understand your question.
              </p>

              <form onSubmit={submitContact} className="space-y-4">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-first-name" className="block text-sm mb-1">First Name*</label>
                    <input id="contact-first-name" name="firstName" type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
                  </div>
                  <div>
                    <label htmlFor="contact-last-name" className="block text-sm mb-1">Last Name*</label>
                    <input id="contact-last-name" name="lastName" type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm mb-1">Email Address*</label>
                  <input id="contact-email" name="email" type="email" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-sm mb-1">How can we help?*</label>
                  <select id="contact-topic" name="topic" required defaultValue="" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black text-gray-600">
                    <option value="" disabled>Select a topic</option>
                    <option>Order Issue</option>
                    <option>Product Question</option>
                    <option>Returns</option>
                    <option>Warranty</option>
                    <option>Group Customization</option>
                    <option>Dealer / Wholesale</option>
                    <option>Pro Deal</option>
                    <option>Product Donation</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm mb-1">Message*</label>
                  <textarea id="contact-message" name="comments" rows={4} required minLength={10} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black resize-none"></textarea>
                </div>

                <div className="pt-4">
                  <button type="submit" disabled={isSubmitting} className="bg-black text-white px-8 py-3 rounded-md font-bold hover:bg-gray-800 disabled:opacity-60">
                    {isSubmitting ? "Sending..." : "Submit"}
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Section: Light Blue Background */}
      <section className="bg-[#e6f4f7] py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-2xl font-bold mb-4">We&apos;re here for all your questions</h2>
          <p className="text-sm text-gray-600 mb-10 max-w-2xl mx-auto">
          Use the contact form to send a message to the store team. Include your order number when asking about an existing order.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-bold mb-2">Write to Us</h3>
              <p className="text-sm text-gray-600 mb-4">Send a message with your question or order details.</p>
              <button onClick={() => setIsModalOpen(true)} className="inline-block bg-black text-white px-6 py-2 rounded-full font-bold text-sm">Write to Us</button>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-bold mb-2">Order support</h3>
              <p className="text-sm text-gray-600 mb-4">Track a shipment or check return eligibility from your order history.</p>
              <Link href="/account/orders" className="inline-block border-b border-black text-sm font-bold">View account orders</Link>
            </div>
          </div>

          <p className="mt-8 text-sm">
            Check out our <Link href="/faq" className="font-bold underline">FAQs</Link> to find everything you need to know!
          </p>
        </div>
      </section>

    </div>
  );
}