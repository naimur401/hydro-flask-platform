import NewsletterForm from "./NewsletterForm";
import Link from "next/link";
import { Camera, Globe, MessageCircle, Play } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-[#f5f5f2]">
      <div className="mx-auto grid min-h-[310px] max-w-[1440px] md:grid-cols-2">
        <div className="relative min-h-[310px] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=1200&q=85"
            alt="Hydro Flask collection"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative flex min-h-[310px] flex-col justify-center overflow-hidden bg-[#dfe7ea] px-8 py-12 md:px-14">
          <div className="mb-5 text-2xl font-black tracking-[-0.04em]">hydro flask</div>
          <Link href="/shop" className="w-fit rounded-full border border-black px-7 py-3 text-xs font-bold hover:bg-black hover:text-white">
            Shop Now
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-6 py-14 lg:px-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_1.55fr]">
          <nav>
            <h3 className="mb-5 text-sm font-bold">Support</h3>
            <ul className="space-y-3 text-sm text-gray-700">
              <li><Link href="/contact" className="hover:underline">Contact Us</Link></li>
              <li><Link href="/store-locator" className="hover:underline">Find a Store</Link></li>
              <li><Link href="/product-finder" className="hover:underline">Product Finder</Link></li>
              <li><Link href="/faq" className="hover:underline">FAQs</Link></li>
              <li><Link href="/warranty" className="hover:underline">Warranty</Link></li>
              <li><Link href="/shipping" className="hover:underline">Shipping &amp; Returns</Link></li>
              <li><Link href="/track-order" className="hover:underline">Track Your Order</Link></li>
              <li><Link href="/gift-cards" className="hover:underline">Gift Cards</Link></li>
            </ul>
          </nav>

          <nav>
            <h3 className="mb-5 text-sm font-bold">Company</h3>
            <ul className="space-y-3 text-sm text-gray-700">
              <li><Link href="/about" className="hover:underline">Our Story</Link></li>
              <li><Link href="/brand-values" className="hover:underline">Brand Values</Link></li>
              <li><Link href="/careers" className="hover:underline">Careers</Link></li>
              <li><Link href="/sustainability" className="hover:underline">Intentional Design</Link></li>
            </ul>
          </nav>

          <nav>
            <h3 className="mb-5 text-sm font-bold">Account</h3>
            <ul className="space-y-3 text-sm text-gray-700">
              <li><Link href="/account" className="hover:underline">Account</Link></li>
              <li><Link href="/rewards" className="hover:underline">Loyalty Rewards</Link></li>
              <li><Link href="/rewards" className="hover:underline">Loyalty Terms &amp; Conditions</Link></li>
              <li><Link href="/trade-in" className="hover:underline">Trade-In Program</Link></li>
            </ul>
          </nav>

          <nav>
            <h3 className="mb-5 text-sm font-bold">Resources</h3>
            <ul className="space-y-3 text-sm text-gray-700">
              <li><Link href="/contact" className="hover:underline">Group Customization</Link></li>
              <li><Link href="/contact" className="hover:underline">Dealer Central</Link></li>
              <li><Link href="/contact" className="hover:underline">Pro Deal</Link></li>
              <li><Link href="/contact" className="hover:underline">Product Donation Inquiry</Link></li>
            </ul>
          </nav>

          <div>
            <h3 className="mb-2 text-2xl font-black tracking-[-0.03em]">Stay in touch!</h3>
            <p className="mb-5 text-sm text-gray-700">Be the first to know about new products, special offers, &amp; more.</p>
            <NewsletterForm />
            <p className="mt-4 text-[10px] leading-relaxed text-gray-500">
              By entering my email above, I consent to receiving marketing and promotional emails. I may opt-out at any time.
            </p>
            <div className="mt-6 flex items-center gap-4 text-gray-700">
              <Link href="https://www.instagram.com/hydroflask/" target="_blank" aria-label="Instagram"><Camera size={20} /></Link>
              <Link href="https://www.tiktok.com/@hydroflask/" target="_blank" aria-label="TikTok"><MessageCircle size={20} /></Link>
              <Link href="https://www.facebook.com/hydroflask" target="_blank" aria-label="Facebook"><Globe size={20} /></Link>
              <Link href="https://www.youtube.com/user/hydroflask" target="_blank" aria-label="YouTube"><Play size={20} /></Link>
              <Link href="https://www.pinterest.com/hydroflask/" target="_blank" aria-label="Pinterest" className="flex size-5 items-center justify-center rounded-full border text-[11px] font-bold">P</Link>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-gray-300 pt-6 text-xs text-gray-600">
          © 2026 Hydro Flask.
          <span className="mx-2">·</span>
          <Link href="/terms" className="hover:underline">Terms</Link>
          <span className="mx-2">&amp;</span>
          <Link href="/privacy-policy" className="hover:underline">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}