"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useParams } from "next/navigation";
import { useState } from "react";
import Reviews from "@/components/Reviews";
import WishlistButton from "@/components/WishlistButton";
import { Star, ShieldCheck, Truck } from "lucide-react";

export default function ProductDetail() {
  const params = useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("description");

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", params.slug],
    queryFn: async () => {
      const { data } = await api.get(`/products/${params.slug}`);
      return data;
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      let sessionId = localStorage.getItem('cart_session');
      if (!sessionId) {
        sessionId = Math.random().toString(36).substring(2, 15);
        localStorage.setItem('cart_session', sessionId);
      }
      return api.post("/cart", { sessionId, productId: product.id, variantId: selectedVariant, quantity });
    },
    onSuccess: () => {
      alert("Added to cart successfully!");
    }
  });

  if (isLoading) return <div className="p-20 text-center">Loading...</div>;
  if (!product) return <div className="p-20 text-center">Product not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col lg:flex-row gap-12">
        
        {/* Left: Images */}
        <div className="w-full lg:w-1/2">
          <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden relative">
            <img 
              src={product.images?.[0]?.url} 
              alt={product.name} 
              className="w-full h-full object-cover mix-blend-multiply"
            />
          </div>
        </div>

        {/* Right: Info */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center">
          <h1 className="text-4xl lg:text-5xl font-black mb-2">{product.name}</h1>
          <p className="text-gray-500 mb-4">{product.subtitle}</p>
          
          <div className="flex items-center gap-2 mb-6">
            <div className="flex text-black">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} fill={n <= Math.round(product.ratingAvg) ? "black" : "none"} />)}</div>
            <span className="text-sm text-gray-500">({product.ratingCount || 0} reviews)</span>
          </div>

          <div className="text-3xl font-bold mb-8">${(product.price / 100).toFixed(2)}</div>

          <p className="text-gray-600 mb-8 leading-relaxed">{product.description}</p>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm font-bold mb-3 uppercase tracking-wider">Select Color</h3>
              <div className="flex gap-3">
                {product.variants.map((v: any) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v.id)}
                    className={`px-6 py-3 border rounded-lg text-sm font-medium transition-all ${
                      selectedVariant === v.id 
                        ? 'border-black bg-black text-white' 
                        : 'border-gray-200 hover:border-black'
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Add to Cart */}
          <div className="flex gap-4 mb-8">
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3 hover:bg-gray-100">-</button>
              <span className="px-4 py-3 w-12 text-center">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-3 hover:bg-gray-100">+</button>
            </div>
            <button 
              onClick={() => addToCartMutation.mutate()}
              disabled={addToCartMutation.isPending}
              className="flex-1 bg-black text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-800 transition-colors"
            >
              {addToCartMutation.isPending ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>

          <WishlistButton productId={product.id} />

          {/* Trust Badges */}
          <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-8">
            <div className="flex items-center gap-3">
              <Truck size={20} className="text-gray-400" />
              <span className="text-sm text-gray-600">Free shipping over $50</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-gray-400" />
              <span className="text-sm text-gray-600">Lifetime Warranty</span>
            </div>
          </div>
        </div>
      </div>

      <Reviews productId={product.id} />

      {/* Tabs Section */}
      <div className="mt-20 border-t border-gray-200 pt-12">
        <div className="flex justify-center gap-8 mb-8">
          {['description', 'features', 'specs'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-sm font-bold uppercase tracking-wider pb-2 border-b-2 transition-colors ${
                activeTab === tab ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-black'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="max-w-3xl mx-auto text-gray-600 text-sm leading-relaxed text-center">
          {activeTab === 'description' && <p>{product.description}</p>}
          {activeTab === 'features' && <p>TempShield double-wall vacuum insulation. Durable 18/8 pro-grade stainless steel. BPA-Free and Phthalate-Free. Color Last powder coat.</p>}
          {activeTab === 'specs' && <p>Product dimensions and weight will be listed here.</p>}
        </div>
      </div>
    </div>
  );
}