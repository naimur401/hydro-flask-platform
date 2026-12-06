"use client";

import { useState } from "react";
import { MessageCircle, PenLine, X } from "lucide-react";
import Link from "next/link";

export default function ContactPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="bg-white min-h-screen">
      
      {/* Main Contact Section */}
      <section className="max-w-7xl mx-auto px-4 py-16 flex flex-col md:flex-row gap-16">
        
        {/* Left Side: Info Text */}
        <div className="w-full md:w-2/3">
          <h1 className="text-4xl font-black mb-8">Contact Us</h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Due to increased volume our response time has changed to 7-9 business days (note this does not include weekends). If you've reached out recently and have not yet received a response, please know our agents are working as quickly & diligently as possible. All submissions are answered in the order in which they are received. We appreciate your understanding & patience.
          </p>
          <p className="text-sm text-gray-600 mb-8">
            For our 30-day Return for Refund, try our self-service using <a href="#" className="underline font-bold text-blue-600">Track My Order</a>.<br />
            For a Warranty Replacement request, please use the <a href="#" className="underline font-bold text-blue-600">Warranty Submission Form</a>.
          </p>
        </div>

        {/* Right Side: Sidebar Buttons */}
        <div className="w-full md:w-1/3">
          <div className="bg-gray-50 p-6 rounded-lg mb-6">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2"><MessageCircle size={20} /> Chat</h3>
            <p className="text-sm text-gray-600">Live Chat - 8am-3:30pm PT, M-F</p>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-bold mb-2">Call Us</h3>
            <p className="text-sm text-blue-600 underline cursor-pointer">888-586-3376</p>
            <p className="text-sm text-gray-600">(8am-4pm PT, M-F)</p>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-2">Write Us</h3>
            <p className="text-sm text-gray-600 mb-4">Just us a note and we'll get back to you as quick as possible.</p>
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
                Due to increased volume our response time has changed to 7-9 business days (note this does not include weekends). If you've reached out recently and have not yet received a response, please know our agents are working as quickly & diligently as possible.
              </p>

              <form onSubmit={(e) => { e.preventDefault(); alert("Form submitted!"); setIsModalOpen(false); }} className="space-y-4">
                
                <div>
                  <label className="block text-sm mb-1">How can we help?*</label>
                  <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-1">First Name*</label>
                    <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
                  </div>
                  <div>
                    <label className="block text-sm mb-1">Last Name*</label>
                    <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-1">Email Address*</label>
                  <input type="email" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-1">Phone</label>
                    <input type="tel" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
                  </div>
                  <div>
                    <label className="block text-sm mb-1">Company</label>
                    <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-1">Country*</label>
                    <select className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black text-gray-600">
                      <option>Select Country</option>
                      <option>USA</option>
                      <option>Canada</option>
                      <option>UK</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm mb-1">How can we Help?*</label>
                    <select className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black text-gray-600">
                      <option>Select a topic</option>
                      <option>Order Issue</option>
                      <option>Product Question</option>
                      <option>Warranty</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-1">Comments*</label>
                  <textarea rows={4} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-black resize-none"></textarea>
                </div>

                <div className="flex items-start gap-3 mt-4">
                  <input type="checkbox" className="w-4 h-4 mt-1" />
                  <div>
                    <p className="text-sm font-bold">Email Opt In</p>
                    <p className="text-xs text-gray-600">Click to Opt In for Email - Click here to sign up for our email newsletter and be the first to hear about new product introductions, sales, events, and stories.</p>
                  </div>
                </div>

                <div className="pt-4">
                  <button type="submit" className="bg-black text-white px-8 py-3 rounded-md font-bold hover:bg-gray-800">
                    Submit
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
          <h2 className="text-2xl font-bold mb-4">We're here for all your questions</h2>
          <p className="text-sm text-gray-600 mb-10 max-w-2xl mx-auto">
            For fastest resolution, please call our customer service team during business hours. If that fails our customer service team to 24 hours to respond to email submissions.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-bold mb-2">Write to Us</h3>
              <p className="text-sm text-gray-600 mb-4">Just us a note and we'll get back to you as quick as possible.</p>
              <button onClick={() => setIsModalOpen(true)} className="inline-block bg-black text-white px-6 py-2 rounded-full font-bold text-sm">Write to Us</button>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-bold mb-2">Chat</h3>
              <p className="text-sm text-gray-600 mb-4"><strong>Weekdays: 8AM to 3:30PM (PST)</strong></p>
              <p className="text-sm text-gray-600">Look for the chat button at the bottom right of the page when consultants are available.</p>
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