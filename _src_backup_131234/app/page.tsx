"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";

export default function Home() {
  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data } = await api.get("/products");
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-white">
      
      <section className="bg-[#5c2b33] text-[#f5ebe0] py-12 px-4 overflow-hidden">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="w-full md:w-1/3">
            <p className="font-bold tracking-widest text-[10px] mb-4 uppercase">Daily Flash Sale</p>
            <h1 className="text-5xl font-black leading-[1.1] mb-6">
              12 Days.<br />
              12 Favorites.<br />
              40% OFF.
            </h1>
            <button className="border-2 border-[#f5ebe0] px-6 py-2 rounded-full font-bold text-xs hover:bg-[#f5ebe0] hover:text-[#5c2b33] transition-colors mb-4">
              Shop Today Deal
            </button>
            <p className="text-[10px] text-[#f5ebe0]/70 max-w-xs">*40% off featured item of the day, while supplies last. Offer ends at 11:59 PM PT daily.</p>
          </div>
          <div className="w-full md:w-2/3 grid grid-cols-4 md:grid-cols-6 gap-2">
            {[11, 5, 8, 12, 9, 6, 4, 2, 1, 7, 10, 3].map((day, i) => (
              <div key={day} className="bg-[#f5ebe0] aspect-square flex flex-col items-center justify-center rounded text-[#5c2b33]">
                <span className="text-[8px] font-bold mb-1">DAY</span>
                <span className="text-2xl font-black">{day}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-black text-white text-center py-2 text-xs font-semibold tracking-wide">
        Free shipping on orders $49+ <span className="underline ml-2 cursor-pointer">Shop Now</span>
      </div>

      <section className="max-w-6xl mx-auto py-12 px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="col-span-2 row-span-2 relative group overflow-hidden rounded-lg">
            <img src="https://images.unsplash.com/photo-1551632811-561732d1e306?w=800" alt="Gifts" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-black/20 flex flex-col justify-end p-6">
              <p className="text-white text-sm mb-2">The best bottles, tumblers and coolers ready for gifting.</p>
              <button className="bg-white text-black px-4 py-2 rounded-full text-xs font-bold self-start">Shop Now</button>
            </div>
          </div>
          
          <Link href="/shop/bottles" className="bg-[#f4f3ef] p-4 flex flex-col items-center justify-center rounded-lg hover:shadow-md transition-shadow">
             <span className="text-xs font-bold mb-2">Hydration</span>
             <img src="https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=200" alt="Hydration" className="h-24 object-contain mix-blend-multiply" />
          </Link>
          
          <Link href="/shop/coffee" className="bg-[#f4f3ef] p-4 flex flex-col items-center justify-center rounded-lg hover:shadow-md transition-shadow">
             <span className="text-xs font-bold mb-2">Coffee and Tea</span>
             <img src="https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=200" alt="Coffee" className="h-24 object-contain mix-blend-multiply" />
          </Link>
          
          <Link href="/shop/food" className="bg-[#f4f3ef] p-4 flex flex-col items-center justify-center rounded-lg hover:shadow-md transition-shadow">
             <span className="text-xs font-bold mb-2">Food Jars</span>
             <img src="https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=200" alt="Food" className="h-24 object-contain mix-blend-multiply" />
          </Link>
          
          <Link href="/shop/wine" className="bg-[#f4f3ef] p-4 flex flex-col items-center justify-center rounded-lg hover:shadow-md transition-shadow">
             <span className="text-xs font-bold mb-2">Beer and Wine</span>
             <img src="https://images.unsplash.com/photo-1589802829985-817e51171b92?w=200" alt="Wine" className="h-24 object-contain mix-blend-multiply" />
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto py-8 px-4">
        <div className="flex flex-col md:flex-row rounded-lg overflow-hidden bg-[#e8e6dc]">
          <div className="w-full md:w-1/2 p-12 flex flex-col justify-center">
            <h2 className="text-3xl font-bold mb-4">The Hydro<br/>Holiday Edit</h2>
            <p className="text-sm text-gray-600 mb-8 max-w-xs">The best bottles, coolers and accessories to gift and to get.</p>
            <button className="border border-black px-6 py-2 rounded-full text-xs font-bold self-start hover:bg-black hover:text-white transition-colors">Shop the Gift Guide</button>
          </div>
          <div className="w-full md:w-1/2 h-64 md:h-auto">
             <img src="https://images.unsplash.com/photo-1523362628745-0c100150b504?w=800" alt="Holiday" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto py-16 px-4">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold mb-2">New arrivals. New gifts.</h2>
        </div>
        
        {isLoading ? (
          <p className="text-center">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {products?.slice(0, 3).map((product: any) => (
              <Link href={`/products/${product.slug}`} key={product.id} className="group relative">
                <div className="aspect-[4/5] bg-gray-100 rounded-lg overflow-hidden mb-4">
                  <img src={product.images?.[0]?.url} alt={product.name} className="w-full h-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
                </div>
                <h3 className="font-bold text-sm mb-1">{product.name}</h3>
                <button className="mt-2 border border-gray-300 px-4 py-1.5 rounded-full text-[10px] font-bold">Shop Now</button>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="bg-gray-100 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-lg font-bold mb-8">Why Buy from Hydroflask.com</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
             {[
               { title: 'Customize Your Own', desc: 'Build a bottle from base to boot.' },
               { title: 'Earn Rewards', desc: 'Earn points on every purchase.' },
               { title: 'Exclusive Drops', desc: 'Shop limited releases first.' },
               { title: 'Full Selection', desc: 'Shop everything we got, all in one place.' }
             ].map((item, i) => (
               <div key={i} className="bg-white p-6 rounded-lg shadow-sm">
                 <h3 className="font-bold text-sm mb-2">{item.title}</h3>
                 <p className="text-xs text-gray-500 mb-4">{item.desc}</p>
                 <span className="text-xs font-bold underline cursor-pointer">Learn More</span>
               </div>
             ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto py-12 px-4">
        <div className="flex flex-col md:flex-row rounded-lg overflow-hidden bg-[#d3dfd1]">
          <div className="w-full md:w-1/2 p-12 flex flex-col justify-center">
            <h2 className="text-2xl font-bold mb-4">Our commitment to<br/>responsible advocacy.</h2>
            <p className="text-xs text-gray-700 mb-8 max-w-sm">Hydro Flask is proud to support Ocean Conservancy as the official hydration partner and exclusive reusable partner of its Protect Where We Play initiative.</p>
            <button className="border border-black px-6 py-2 rounded-full text-xs font-bold self-start hover:bg-black hover:text-white transition-colors">Learn More</button>
          </div>
          <div className="w-full md:w-1/2 h-64 md:h-auto relative">
             <img src="https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?w=800" alt="Sustainability" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

    </div>
  );
}