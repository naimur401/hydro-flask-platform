"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/api";

type Collection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isFeatured: boolean;
  _count: { products: number };
};

export default function CollectionsPage() {
  const { data = [], isLoading, isError } = useQuery<Collection[]>({
    queryKey: ["collections"],
    queryFn: async () => (await api.get<Collection[]>("/products/collections")).data,
  });

  return (
    <main className="mx-auto min-h-[65vh] max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
      <nav className="mb-8 text-xs"><Link href="/" className="underline">Home</Link><span className="mx-2 text-gray-400">/</span><span>Collections</span></nav>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">Find your next favorite</p>
      <h1 className="mt-2 text-4xl font-black tracking-[-0.04em] md:text-5xl">Shop collections</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-600">Explore curated gear for everyday hydration and outdoor adventures.</p>

      {isLoading ? (
        <p className="py-16 text-center">Loading collections...</p>
      ) : isError ? (
        <p role="alert" className="py-16 text-center text-sm text-red-700">Could not load collections. Please try again.</p>
      ) : data.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-600">No collections are available right now.</p>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((collection) => (
            <Link key={collection.id} href={`/collections/${collection.slug}`} className="group">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#f1f0eb]">
                {collection.image && <img src={collection.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                {collection.isFeatured && <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wide">Featured</span>}
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h2 className="text-xl font-bold">{collection.name}</h2>
                <span className="text-xs text-gray-500">{collection._count.products} products</span>
              </div>
              {collection.description && <p className="mt-2 text-sm text-gray-600">{collection.description}</p>}
              <span className="mt-4 inline-block border-b border-black text-xs font-bold">Shop collection</span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
