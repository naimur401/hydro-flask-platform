"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

type FinderProduct = {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  price: number;
  tags: string[];
  images: { url: string; alt: string | null }[];
  variants: { capacity: string | null; size: string | null }[];
};

const preferences = [
  { id: "water", label: "Water & everyday hydration", terms: ["bottle", "water", "hydration"] },
  { id: "coffee", label: "Coffee, tea & tumblers", terms: ["coffee", "tea", "tumbler", "drinkware"] },
  { id: "food", label: "Meals on the go", terms: ["food", "jar", "lunch"] },
  { id: "outdoors", label: "Coolers & outdoor days", terms: ["cooler", "outdoor", "bag"] },
];

export default function ProductFinderPage() {
  const [preference, setPreference] = useState("");
  const [capacity, setCapacity] = useState("");
  const productsQuery = useQuery<FinderProduct[]>({
    queryKey: ["product-finder"],
    queryFn: async () => (await api.get("/products")).data,
  });

  const recommendations = useMemo(() => {
    const products = productsQuery.data || [];
    if (!preference) return [];
    const selected = preferences.find((item) => item.id === preference);
    if (!selected) return [];
    return products.filter((product) => {
      const searchable = [
        product.name,
        product.subtitle,
        ...(product.tags || []),
        ...(product.variants || []).map((variant) => variant.capacity || variant.size || ""),
      ].join(" ").toLowerCase();
      const matchesPreference = selected.terms.some((term) => searchable.includes(term));
      const matchesCapacity = !capacity || product.variants?.some((variant) =>
        (variant.capacity || variant.size || "").toLowerCase().includes(capacity.toLowerCase()),
      );
      return matchesPreference && matchesCapacity;
    }).slice(0, 4);
  }, [productsQuery.data, preference, capacity]);

  return (
    <main className="min-h-[65vh] bg-[#f7f7f3]">
      <section className="mx-auto max-w-[1100px] px-5 py-12 md:px-8 md:py-20">
        <nav className="mb-8 text-xs"><Link href="/" className="underline">Home</Link><span className="mx-2 text-gray-400">/</span><span>Hydro Finder</span></nav>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-600">Find your perfect fit</p>
            <h1 className="mt-4 text-4xl font-black tracking-[-0.04em] md:text-5xl">What are you shopping for?</h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-gray-600">Choose what you need and we&apos;ll match it with products from the collection.</p>
            <div className="mt-8 grid gap-3">
              {preferences.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={preference === item.id}
                  onClick={() => setPreference(item.id)}
                  className={`border p-4 text-left text-sm font-bold transition-colors ${preference === item.id ? "border-black bg-black text-white" : "border-gray-300 bg-white hover:border-black"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <label className="mt-7 block text-sm font-bold">
              Preferred size or capacity
              <select value={capacity} onChange={(event) => setCapacity(event.target.value)} className="mt-2 block w-full border border-gray-300 bg-white px-4 py-3 font-normal">
                <option value="">Any size</option>
                <option value="12 oz">12 oz</option>
                <option value="16 oz">16 oz</option>
                <option value="21 oz">21 oz</option>
                <option value="32 oz">32 oz</option>
                <option value="40 oz">40 oz</option>
                <option value="20l">20L</option>
              </select>
            </label>
          </div>

          <section aria-live="polite">
            <div className="flex items-end justify-between border-b border-gray-300 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-gray-500">Recommendations</p>
                <h2 className="mt-2 text-2xl font-black">{preference ? "Picked for you" : "Start with a need"}</h2>
              </div>
              <Link href="/shop" className="text-xs font-bold underline underline-offset-4">Shop all</Link>
            </div>
            {productsQuery.isLoading ? (
              <p className="py-12 text-sm text-gray-600">Finding your match...</p>
            ) : productsQuery.isError ? (
              <p role="alert" className="py-12 text-sm text-red-700">We couldn&apos;t load recommendations. Please try again later.</p>
            ) : !preference ? (
              <p className="py-12 text-sm text-gray-600">Select a category to see matching products.</p>
            ) : recommendations.length === 0 ? (
              <div className="py-12">
                <p className="text-sm text-gray-600">No products match those options yet.</p>
                <button onClick={() => setCapacity("")} className="mt-4 text-sm font-bold underline">Clear size filter</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 pt-5">
                {recommendations.map((product) => (
                  <Link key={product.id} href={`/products/${product.slug}`} className="group">
                    <div className="aspect-[4/5] overflow-hidden bg-white">
                      <img src={product.images?.[0]?.url} alt={product.name} className="h-full w-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <h3 className="mt-3 text-sm font-bold">{product.name}</h3>
                    <p className="mt-1 text-sm">${(product.price / 100).toFixed(2)}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
