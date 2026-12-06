"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShoppingBag, User, Search, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useState } from "react";

type CartSummary = {
  items: { quantity: number }[];
};

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const { data: cart } = useQuery<CartSummary>({
    queryKey: ["cart"],
    queryFn: async () => {
      const id = localStorage.getItem("cart_session");
      return id ? (await api.get(`/cart/${id}`)).data : { items: [] };
    },
  });
  const pathname = usePathname();
  const { data: me } = useQuery({
    queryKey: ["me", pathname],
    queryFn: async () => (await api.get("/auth/me")).data,
    retry: false,
  });

  const count = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <header className="sticky top-0 z-50 bg-white">
      <div className="hidden h-9 border-b border-gray-100 md:block">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-end gap-6 px-10 text-xs">
          <Link href="/rewards" className="hover:underline">Rewards</Link>
          <Link href="/contact" className="hover:underline">Contact Us</Link>
          <Link href="/gift-cards" className="hover:underline">Gift Cards</Link>
          <span className="flex items-center gap-2 border-l border-gray-300 pl-6">
            <span aria-hidden="true" className="size-4 rounded-full bg-[linear-gradient(to_bottom,#b22234_0_33%,#fff_33%_66%,#3c3b6e_66%)]" />
            USA | EN
          </span>
        </div>
      </div>
      <div className="border-b border-gray-200">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 lg:px-10">
          <Link href="/" className="shrink-0 text-[26px] font-black tracking-[-0.04em]">
            hydro <span className="text-[#1e2e35]">flask</span>
          </Link>

          <nav
            className="hidden items-center gap-4 text-[11px] font-bold uppercase tracking-[0.06em] lg:flex lg:gap-5 lg:text-[13px]"
            onMouseLeave={() => setActiveMenu(null)}
          >
            {[
              ["Bottles", "/shop/bottles"],
              ["Drinkware", "/shop/drinkware"],
              ["Coolers", "/shop/coolers"],
              ["Food", "/shop/food-jars"],
              ["Accessories", "/shop/accessories"],
              ["Collections", "/collections"],
              ["Hydro Finder", "/product-finder"],
            ].map(([label, href]) => (
              <div key={label} className="py-7" onMouseEnter={() => setActiveMenu(["Bottles", "Drinkware", "Coolers"].includes(label) ? label : null)}>
                <Link href={href} className="hover:underline">{label}</Link>
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-4 lg:gap-5">
            <button onClick={() => setSearchOpen(true)} aria-label="Search"><Search size={21} strokeWidth={1.8} /></button>
            <Link href="/account" aria-label="Account" className="hidden sm:block"><User size={21} strokeWidth={1.8} /></Link>
            <Link href="/cart" aria-label="Cart" className="flex items-center gap-1">
              <ShoppingBag size={22} strokeWidth={1.8} />
              <span className="text-xs font-bold">{count}</span>
            </Link>
            {me?.role === "ADMIN" && <Link href="/admin" className="hidden text-xs font-bold underline xl:block">Admin</Link>}
            <button aria-label="Menu" onClick={() => setMobileOpen(true)} className="lg:hidden"><Menu size={23} /></button>
          </div>
        </div>
      </div>

      {activeMenu && (
        <div
          className="absolute left-0 top-[116px] z-40 hidden w-full border-b border-gray-200 bg-white px-10 py-8 shadow-sm lg:block"
          onMouseEnter={() => setActiveMenu(activeMenu)}
          onMouseLeave={() => setActiveMenu(null)}
        >
          <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_1fr_220px] gap-10">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.12em]">Shop {activeMenu}</p>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
                {(activeMenu === "Coolers"
                  ? ["Hard Coolers", "Soft Coolers", "Cooler Bags", "Cooler Accessories"]
                  : activeMenu === "Drinkware"
                    ? ["Tumblers", "Coffee & Tea", "Beer & Wine", "Food Jars"]
                    : ["Wide Mouth", "Standard Mouth", "Trail Series", "Lightweight"]
                ).map((item) => (
                      <Link
                        key={item}
                        href={item === "Tumblers" ? "/shop/tumblers"
                          : item === "Coffee & Tea" ? "/shop/coffee-tea"
                            : item === "Food Jars" ? "/shop/food-jars"
                              : item === "Beer & Wine" ? "/shop/drinkware"
                                : item === "Cooler Accessories" || item === "Accessories" ? "/shop/accessories"
                                : activeMenu === "Coolers" ? "/shop/coolers" : "/shop/bottles"}
                        className="hover:underline"
                      >
                        {item}
                      </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.12em]">Popular</p>
              <div className="grid gap-3 text-sm">
                <Link href="/shop?featured=true" className="hover:underline">Bestsellers</Link>
                <Link href="/collections/new-arrivals" className="hover:underline">New Arrivals</Link>
                <Link href="/shop?tag=limited" className="hover:underline">Limited Edition</Link>
              </div>
            </div>
            <Link href={activeMenu === "Coolers" ? "/shop/coolers" : activeMenu === "Drinkware" ? "/shop/drinkware" : "/shop/bottles"} className="group relative h-44 overflow-hidden bg-[#edf0e8] p-5">
              <span className="relative z-10 text-sm font-bold">Explore {activeMenu}</span>
              <span className="absolute bottom-5 left-5 z-10 border-b border-black text-xs font-bold">Shop Now</span>
            </Link>
          </div>
        </div>
      )}

      <div className="flex h-10 items-center justify-center bg-[#f3f3ef] px-4 text-center text-[12px] font-semibold">
        <span>Free shipping on orders over $49</span>
        <Link href="/shop" className="ml-3 underline underline-offset-2">Shop Now</Link>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-[90] bg-white">
          <div className="mx-auto max-w-[1440px] px-5 py-5 md:px-10">
            <div className="flex items-center justify-between border-b border-gray-300 pb-5">
              <span className="text-xl font-black">hydro flask</span>
              <button onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={26} /></button>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setSearchOpen(false);
                router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
              }}
              className="mx-auto mt-16 max-w-3xl"
            >
              <label htmlFor="site-search" className="mb-3 block text-sm font-bold">What are you looking for?</label>
              <div className="flex border-b-2 border-black">
                <input
                  id="site-search"
                  autoFocus
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search bottles, tumblers, coolers..."
                  className="min-w-0 flex-1 py-4 text-xl outline-none"
                />
                <button aria-label="Submit search" className="px-3"><Search size={24} /></button>
              </div>
            </form>
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-black/40" />
          <nav className="absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col bg-white p-6">
            <div className="mb-8 flex items-center justify-between">
              <span className="text-xl font-black">hydro flask</span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={24} /></button>
            </div>
            {[
              ["Bottles", "/shop/bottles"],
              ["Drinkware", "/shop/drinkware"],
              ["Coolers", "/shop/coolers"],
              ["Food", "/shop/food-jars"],
              ["Accessories", "/shop/accessories"],
              ["Collections", "/collections"],
              ["Hydro Finder", "/product-finder"],
              ["Rewards", "/rewards"],
              ["Account", "/account"],
            ].map(([label, href]) => (
              <Link key={label} href={href} onClick={() => setMobileOpen(false)} className="border-b border-gray-200 py-4 text-sm font-bold uppercase tracking-wide">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}