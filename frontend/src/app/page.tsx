"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";
import { useState } from "react";

type HomeProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  isFeatured: boolean;
  images: { url: string }[];
};

export default function Home() {
  const [arrivalOffset, setArrivalOffset] = useState(0);
  const { data: products, isLoading } = useQuery<HomeProduct[]>({
    queryKey: ["products"],
    queryFn: async () => {
      const { data } = await api.get("/products");
      return data;
    },
    retry: 1,
  });

  const fallbackProducts: HomeProduct[] = [
    {
      id: "fallback-wide-mouth",
      name: "Wide Mouth 32 oz",
      slug: "wide-mouth-32-oz",
      price: 4495,
      compareAtPrice: 5495,
      isFeatured: true,
      images: [{ url: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85" }],
    },
    {
      id: "fallback-standard-mouth",
      name: "Standard Mouth 21 oz",
      slug: "standard-mouth-21-oz",
      price: 3295,
      compareAtPrice: null,
      isFeatured: true,
      images: [{ url: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85&sat=-100" }],
    },
    {
      id: "fallback-tumbler",
      name: "Coffee Tumbler 12 oz",
      slug: "coffee-tumbler-12-oz",
      price: 2795,
      compareAtPrice: null,
      isFeatured: true,
      images: [{ url: "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=900&q=85" }],
    },
  ];
  const displayedProducts = products?.length ? products : fallbackProducts;

  const categories = [
    { title: "Hydration", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=85", href: "/shop/bottles" },
    { title: "Coffee & Tea", image: "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=700&q=85", href: "/shop/coffee-tea" },
    { title: "Insulated Food Jars", image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=700&q=85", href: "/shop/food-jars" },
    { title: "Beer, Wine & Spirits", image: "https://images.unsplash.com/photo-1589802829985-817e51171b92?auto=format&fit=crop&w=700&q=85", href: "/shop/drinkware" },
  ];
  const featuredProducts = displayedProducts.filter((product) => product.isFeatured);
  const featuredDeal = featuredProducts.find((product) => product.compareAtPrice !== null && product.compareAtPrice > product.price);
  const dealCompareAtPrice = featuredDeal?.compareAtPrice ?? featuredDeal?.price ?? 0;
  const dealPercent = featuredDeal && dealCompareAtPrice > featuredDeal.price
    ? Math.round((1 - featuredDeal.price / dealCompareAtPrice) * 100)
    : 0;
  const heroProduct = featuredDeal || featuredProducts[0];
  const visibleFeatured = featuredProducts.length
    ? Array.from({ length: Math.min(3, featuredProducts.length) }, (_, index) => (
      featuredProducts[(arrivalOffset + index) % featuredProducts.length]
    ))
    : [];

  return (
    <div className="min-h-screen bg-white">
      <section className="overflow-hidden bg-[#552d38] text-[#f7efe3]">
        <h1 className="sr-only">Featured insulated bottles and drinkware</h1>
        <div className="mx-auto grid min-h-[430px] max-w-[1440px] lg:grid-cols-[38%_62%]">
          <div className="flex flex-col justify-center px-6 py-12 md:px-12 lg:px-[72px]">
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.22em]">
              {featuredDeal ? "Featured offer" : "Featured collection"}
            </p>
            <h2 className="text-5xl font-black leading-[0.96] tracking-[-0.04em] lg:text-6xl">
              {featuredDeal ? <>Save {dealPercent}%<br />on a daily favorite.</> : <>Everyday hydration.<br />Built for adventure.</>}
            </h2>
            {featuredDeal && dealCompareAtPrice > featuredDeal.price && (
              <p className="mt-4 text-sm">
                {featuredDeal.name}: ${(featuredDeal.price / 100).toFixed(2)} (was ${(dealCompareAtPrice / 100).toFixed(2)})
              </p>
            )}
            <Link href={featuredDeal ? `/products/${featuredDeal.slug}` : "/collections/new-arrivals"} className="mt-7 w-fit rounded-full border-2 border-[#f7efe3] px-7 py-3 text-xs font-bold hover:bg-[#f7efe3] hover:text-[#552d38]">
              {featuredDeal ? "Shop the offer" : "Shop featured gear"}
            </Link>
          </div>
          <div className="relative min-h-[260px] bg-[#d3cf9e] md:min-h-full">
            {heroProduct?.images[0]?.url ? (
              <Link href={`/products/${heroProduct.slug}`} className="block h-full min-h-[260px]">
                <img src={heroProduct.images[0].url} alt={heroProduct.name} className="h-full min-h-[260px] w-full object-cover" />
              </Link>
            ) : (
              <div className="flex h-full min-h-[260px] items-center justify-center text-lg font-bold text-[#552d38]">
                Explore featured gear
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-10 md:px-8 lg:px-12">
        <div className="grid gap-3 md:grid-cols-[2fr_1fr] lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr]">
          <Link href="/collections/new-arrivals" className="group relative min-h-[320px] overflow-hidden md:row-span-2 lg:min-h-[520px]">
            <img src="https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1000&q=85" alt="Winter favorites" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="mb-3 max-w-xs text-sm font-semibold text-white drop-shadow">The best bottles, tumblers &amp; coolers ready for gifting.</p>
              <span className="inline-flex rounded-full bg-white px-6 py-3 text-xs font-bold text-black">Shop Winter Favorites</span>
            </div>
          </Link>
          {categories.map((category) => (
            <Link key={category.title} href={category.href} className="group flex min-h-[250px] flex-col items-center justify-between bg-[#f1f0eb] p-5 text-center lg:min-h-0">
              <div className="h-[190px] w-full overflow-hidden">
                <img src={category.image} alt={category.title} className="h-full w-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
              </div>
              <span className="text-sm font-bold">{category.title}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-12 md:px-8 lg:px-12">
        <div className="grid min-h-[360px] overflow-hidden bg-[#e7e4d7] md:grid-cols-2">
          <div className="flex flex-col justify-center px-8 py-12 md:px-12 lg:px-16">
            <h2 className="text-4xl font-black leading-tight tracking-[-0.03em]">The Hydro<br />Holiday edit</h2>
            <p className="mt-5 max-w-sm text-sm">The best bottles, coolers and accessories to gift and to get.</p>
            <Link href="/shop" className="mt-8 w-fit rounded-full border border-black px-7 py-3 text-xs font-bold hover:bg-black hover:text-white">Shop the Gift Guide</Link>
          </div>
          <img src="https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=1200&q=85" alt="Hydro Holiday gift guide" className="h-full min-h-[300px] w-full object-cover" />
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-10 md:px-8 lg:px-12">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-3xl font-black tracking-[-0.03em]">New arrivals. New gifts.</h2>
          <div className="hidden gap-2 sm:flex">
            <button
              aria-label="Previous"
              onClick={() => setArrivalOffset((current) => Math.max(0, current - 1))}
              className="flex size-9 items-center justify-center rounded-full border disabled:opacity-30"
              disabled={arrivalOffset === 0}
            >‹</button>
            <button
              aria-label="Next"
              onClick={() => setArrivalOffset((current) => featuredProducts.length ? (current + 1) % featuredProducts.length : 0)}
              className="flex size-9 items-center justify-center rounded-full border disabled:opacity-30"
              disabled={featuredProducts.length < 2}
            >›</button>
          </div>
        </div>
        {isLoading ? (
          <p className="py-12 text-center">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleFeatured.map((product) => (
              <Link href={`/products/${product.slug}`} key={product.id} className="group">
                <div className="mb-4 aspect-[4/3] overflow-hidden bg-[#f1f1ed]">
                  <img src={product.images?.[0]?.url} alt={product.name} className="h-full w-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
                </div>
                <h3 className="text-xl font-bold">{product.name}</h3>
                <span className="mt-3 inline-block border-b border-black text-xs font-bold">Shop Now</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8 grid min-h-[420px] bg-[#dfe5d7] md:grid-cols-2">
        <img src="https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85" alt="Customize your bottle" className="h-full min-h-[350px] w-full object-cover" />
        <div className="flex flex-col justify-center px-8 py-12 md:px-12 lg:px-20">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em]">MyHydro</p>
          <h2 className="text-4xl font-black tracking-[-0.03em]">Make it yours</h2>
          <p className="mt-5 max-w-md text-sm">From cap to strap, bottle to boot, tumbler to straw, build your perfect Hydro Flask.</p>
          <Link href="/shop/bottles" className="mt-8 w-fit rounded-full border border-black px-7 py-3 text-xs font-bold hover:bg-black hover:text-white">Customize Now</Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 md:px-8 lg:px-12">
        <h2 className="mb-6 text-lg font-bold">Why Buy from Hydroflask.com</h2>
        <div className="grid gap-px overflow-hidden border border-gray-200 bg-gray-200 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Customize Your Own", "Build a Hydro Flask that's uniquely yours.", "/shop/bottles"],
            ["Earn Rewards", "Unlock member perks, special offers and insider access.", "/rewards"],
            ["Exclusive Drops", "Shop limited releases and collaborations.", "/shop?tag=limited"],
            ["Full Selection", "Shop everything we've got, all in one place.", "/shop"],
          ].map(([title, description, href]) => (
            <Link href={href} key={title} className="bg-[#f8f8f5] p-8 transition-colors hover:bg-white">
              <h3 className="mb-3 text-sm font-bold">{title}</h3>
              <p className="min-h-12 text-sm leading-relaxed text-gray-600">{description}</p>
              <span className="mt-5 inline-block border-b border-black text-xs font-bold">Learn More</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid min-h-[380px] bg-[#d9e3d7] md:grid-cols-2">
        <img src="https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?auto=format&fit=crop&w=1200&q=85" alt="Responsible advocacy" className="h-full min-h-[330px] w-full object-cover" />
        <div className="flex flex-col justify-center px-8 py-12 md:px-12 lg:px-20">
          <h2 className="text-3xl font-black leading-tight">Our commitment to<br />responsible advocacy.</h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed">Hydro Flask is proud to support Ocean Conservancy as the official hydration partner and Platinum Champion of its Protect Where We Play initiative.</p>
          <Link href="/contact" className="mt-8 w-fit rounded-full border border-black px-7 py-3 text-xs font-bold hover:bg-black hover:text-white">Learn More</Link>
        </div>
      </section>
    </div>
  );
}