import Link from "next/link";
import { Globe, MessageCircle, Camera, Play } from "lucide-react"; // Generic icons

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Support</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li><Link href="/contact" className="hover:text-black hover:underline">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-black hover:underline">FAQ</Link></li>
              <li><Link href="/shipping" className="hover:text-black hover:underline">Shipping & Returns</Link></li>
              <li><Link href="/warranty" className="hover:text-black hover:underline">Warranty</Link></li>
              <li><Link href="/care" className="hover:text-black hover:underline">Care & Use</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Company</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li><Link href="/about" className="hover:text-black hover:underline">Our Story</Link></li>
              <li><Link href="/sustainability" className="hover:text-black hover:underline">Sustainability</Link></li>
              <li><Link href="/blog" className="hover:text-black hover:underline">Blog</Link></li>
              <li><Link href="/careers" className="hover:text-black hover:underline">Careers</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Account</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li><Link href="/account" className="hover:text-black hover:underline">My Account</Link></li>
              <li><Link href="/track-order" className="hover:text-black hover:underline">Track Order</Link></li>
              <li><Link href="/rewards" className="hover:text-black hover:underline">Rewards</Link></li>
              <li><Link href="/gift-cards" className="hover:text-black hover:underline">Gift Cards</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Stay in Touch</h3>
            <p className="text-sm text-gray-600 mb-4">Sign up for exclusive offers and news.</p>
            <form className="flex flex-col gap-2">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
              />
              <button 
                type="submit" 
                className="w-full bg-black text-white font-bold py-2 px-4 rounded-md hover:bg-gray-800 transition-colors"
              >
                Subscribe
              </button>
            </form>
            <div className="flex space-x-4 mt-6 text-gray-400">
              <Globe size={20} className="hover:text-black cursor-pointer" />
              <MessageCircle size={20} className="hover:text-black cursor-pointer" />
              <Camera size={20} className="hover:text-black cursor-pointer" />
              <Play size={20} className="hover:text-black cursor-pointer" />
            </div>
          </div>

        </div>

        <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-xs text-gray-500">
            © 2026 Hydro Commerce. All rights reserved.
          </div>
          <div className="flex space-x-6 text-xs text-gray-500">
            <Link href="/privacy-policy" className="hover:text-black hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-black hover:underline">Terms of Service</Link>
            <Link href="/accessibility" className="hover:text-black hover:underline">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}