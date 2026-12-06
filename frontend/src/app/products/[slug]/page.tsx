"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Check, ChevronRight, Minus, Plus, ShieldCheck, Star, Truck } from "lucide-react";
import { api } from "@/lib/api";
import Reviews from "@/components/Reviews";
import WishlistButton from "@/components/WishlistButton";

type ProductVariant = {
  id: string;
  name: string;
  sku: string;
  price: number;
  color: string | null;
  size: string | null;
  capacity: string | null;
  image: string | null;
  isActive: boolean;
  inventory: { quantity: number; lowStock: number } | null;
};

type ProductImage = {
  id: string;
  url: string;
  alt: string | null;
  sortOrder: number;
};

type ProductDetailsData = {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  sku: string | null;
  status: string;
  isFeatured: boolean;
  ratingAvg: number;
  ratingCount: number;
  images: ProductImage[];
  variants: ProductVariant[];
  inventory: { quantity: number; lowStock: number; variantId: string | null }[];
  productCategories: { category: { name: string; slug: string } }[];
};

const colorValues: Record<string, string> = {
  black: "#171717",
  white: "#ffffff",
  grey: "#969a9b",
  gray: "#969a9b",
  blue: "#547c93",
  cobalt: "#315c91",
  pacific: "#426f83",
  red: "#8e3542",
  green: "#58745f",
  "palmer green": "#58745f",
  "harbor blue": "#547c93",
  pink: "#d58b98",
  gold: "#c5a45f",
};

function getColorValue(color: string | null, fallback: string) {
  if (!color) return fallback;
  return colorValues[color.toLowerCase()] || color;
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default function ProductDetail() {
  const params = useParams<{ slug: string }>();
  const queryClient = useQueryClient();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("details");
  const [cartMessage, setCartMessage] = useState("");
  const [personalizationEnabled, setPersonalizationEnabled] = useState(false);
  const [personalizationText, setPersonalizationText] = useState("");
  const [personalizationFont, setPersonalizationFont] = useState<"sans" | "serif" | "script">("sans");
  const [personalizationPlacement, setPersonalizationPlacement] = useState<"front" | "back">("front");

  const { data: product, isLoading, isError } = useQuery<ProductDetailsData>({
    queryKey: ["product", params.slug],
    queryFn: async () => (await api.get(`/products/${params.slug}`)).data,
  });

  const activeVariants = useMemo(
    () => product?.variants.filter((variant) => variant.isActive) || [],
    [product?.variants],
  );
  const activeVariant = activeVariants.find((variant) => variant.id === selectedVariantId) || activeVariants[0];
  const images = useMemo(
    () => [...(product?.images || [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [product?.images],
  );
  const colors = useMemo(() => {
    const seen = new Set<string>();
    return activeVariants.filter((variant) => {
      if (!variant.color || seen.has(variant.color.toLowerCase())) return false;
      seen.add(variant.color.toLowerCase());
      return true;
    });
  }, [activeVariants]);
  const capacities = useMemo(
    () => [...new Set(activeVariants.map((variant) => variant.capacity || variant.size).filter((value): value is string => Boolean(value)))],
    [activeVariants],
  );
  const relatedQuery = useQuery({
    queryKey: ["related-products", product?.id],
    enabled: Boolean(product),
    queryFn: async () => {
      const category = product?.productCategories[0]?.category.slug;
      return (await api.get("/products", { params: category ? { category } : undefined })).data;
    },
  });

  const stock = activeVariant?.inventory?.quantity
    ?? product?.inventory?.find((row) => row.variantId === null)?.quantity
    ?? 0;
  const currentPrice = activeVariant?.price ?? product?.price ?? 0;
  const displayedImage = selectedImageUrl || activeVariant?.image || images[0]?.url;
  const addToCartMutation = useMutation({
    mutationFn: async () => {
      let sessionId = localStorage.getItem("cart_session");
      if (!sessionId) {
        sessionId = crypto.randomUUID();
        localStorage.setItem("cart_session", sessionId);
      }
      return api.post("/cart", {
        sessionId,
        productId: product?.id,
        variantId: activeVariant?.id || null,
        quantity,
        ...(personalizationEnabled && {
          personalization: {
            text: personalizationText.trim(),
            font: personalizationFont,
            placement: personalizationPlacement,
          },
        }),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      setCartMessage("Added to your cart.");
    },
    onError: () => setCartMessage("Could not add this item. Please try again."),
  });

  function chooseColor(variant: ProductVariant) {
    setSelectedVariantId(variant.id);
    setSelectedImageUrl(variant.image || null);
    setCartMessage("");
  }

  function chooseCapacity(capacity: string) {
    const matchingVariants = activeVariants.filter((variant) => (variant.capacity || variant.size) === capacity);
    const colorMatch = matchingVariants.find((variant) => variant.color === activeVariant?.color);
    const nextVariant = colorMatch || matchingVariants[0];
    if (nextVariant) chooseColor(nextVariant);
  }

  if (isLoading) return <div className="p-20 text-center">Loading product...</div>;
  if (isError || !product) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="text-2xl font-bold">Product unavailable</h1>
        <p className="mt-3 text-gray-600">We couldn&apos;t load this product. Please try again or browse the shop.</p>
        <Link href="/shop" className="mt-6 inline-block border-b border-black text-sm font-bold">Back to shop</Link>
      </div>
    );
  }

  const productCategory = product.productCategories[0]?.category;
  const canPersonalize = product.productCategories.some(({ category }) => category.slug === "water-bottles");
  const relatedProducts = (relatedQuery.data || [])
    .filter((item: ProductDetailsData) => item.id !== product.id)
    .slice(0, 4);

  return (
    <main className="bg-white pb-24 lg:pb-12">
      <nav aria-label="Breadcrumb" className="border-b border-gray-200 px-5 py-3 text-xs md:px-10">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2 text-gray-600">
          <Link href="/" className="hover:underline">Home</Link>
          <ChevronRight size={13} />
          {productCategory && (
            <>
              <Link href={`/shop/${productCategory.slug === "coolers" ? "coolers" : productCategory.slug === "water-bottles" ? "bottles" : "drinkware"}`} className="hover:underline">
                {productCategory.name}
              </Link>
              <ChevronRight size={13} />
            </>
          )}
          <span className="truncate text-black">{product.name}</span>
        </div>
      </nav>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-5 py-8 md:px-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(390px,0.85fr)] lg:gap-14 lg:py-12">
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto sm:w-[76px] sm:shrink-0 sm:flex-col sm:overflow-y-auto">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  onClick={() => setSelectedImageUrl(image.url)}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={(selectedImageUrl || displayedImage) === image.url}
                  className={`size-[68px] shrink-0 overflow-hidden border ${displayedImage === image.url ? "border-black" : "border-transparent"}`}
                >
                  <img src={image.url} alt={image.alt || `${product.name} view ${index + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="relative min-h-[360px] flex-1 overflow-hidden bg-[#f3f3ef] sm:min-h-[520px]">
            {product.isFeatured && (
              <span className="absolute left-4 top-4 z-10 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide">Bestseller</span>
            )}
            {displayedImage ? (
              <img src={displayedImage} alt={product.name} className="h-full min-h-[360px] w-full object-cover mix-blend-multiply sm:min-h-[520px]" />
            ) : (
              <div className="flex min-h-[360px] items-center justify-center text-sm text-gray-500 sm:min-h-[520px]">No product image available</div>
            )}
          </div>
        </div>

        <div className="lg:sticky lg:top-36 lg:self-start">
          <h1 className="text-3xl font-black tracking-[-0.04em] md:text-4xl">{product.name}</h1>
          {product.subtitle && <p className="mt-2 text-sm text-gray-600">{product.subtitle}</p>}

          <button onClick={() => setActiveTab("reviews")} className="mt-4 flex w-fit items-center gap-2 text-left" aria-label={`${product.ratingAvg} out of 5 stars, ${product.ratingCount} reviews`}>
            <span className="flex text-black">
              {[1, 2, 3, 4, 5].map((number) => (
                <Star key={number} size={15} fill={number <= Math.round(product.ratingAvg) ? "currentColor" : "none"} strokeWidth={1.5} />
              ))}
            </span>
            <span className="text-xs text-gray-600">{product.ratingCount ? `${product.ratingCount} reviews` : "Be the first to review"}</span>
          </button>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-2xl font-bold">{formatPrice(currentPrice)}</span>
            {product.compareAtPrice && product.compareAtPrice > currentPrice && (
              <>
                <span className="text-sm text-gray-500 line-through">{formatPrice(product.compareAtPrice)}</span>
                <span className="text-xs font-bold text-[#8b2432]">Sale</span>
              </>
            )}
          </div>
          {product.shortDescription && <p className="mt-4 text-sm leading-relaxed text-gray-700">{product.shortDescription}</p>}

          {colors.length > 0 && (
            <fieldset className="mt-7">
              <legend className="mb-3 text-sm font-bold">Color: {activeVariant?.color || activeVariant?.name}</legend>
              <div className="flex flex-wrap gap-3">
                {colors.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => chooseColor(variant)}
                    title={variant.color || variant.name}
                    aria-label={`Select color ${variant.color || variant.name}`}
                    aria-pressed={activeVariant?.color === variant.color}
                    className={`size-9 rounded-full border border-gray-300 p-[3px] ${activeVariant?.color === variant.color ? "ring-1 ring-black ring-offset-2" : ""}`}
                  >
                    <span className="block size-full rounded-full border border-black/10" style={{ backgroundColor: getColorValue(variant.color, "#999999") }} />
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {capacities.length > 0 && (
            <fieldset className="mt-7">
              <legend className="mb-3 text-sm font-bold">{activeVariant?.capacity ? "Capacity" : "Size"}</legend>
              <div className="flex flex-wrap gap-2">
                {capacities.map((capacity) => {
                  const isSelected = (activeVariant?.capacity || activeVariant?.size) === capacity;
                  return (
                    <button key={capacity} onClick={() => chooseCapacity(capacity)} aria-pressed={isSelected} className={`min-w-16 border px-4 py-2.5 text-sm font-semibold ${isSelected ? "border-black bg-black text-white" : "border-gray-300 hover:border-black"}`}>
                      {capacity}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {canPersonalize && (
            <section className="mt-7 border-y border-gray-200 py-5">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={personalizationEnabled}
                  onChange={(event) => {
                    setPersonalizationEnabled(event.target.checked);
                    setCartMessage("");
                  }}
                  className="mt-1 size-4 accent-black"
                />
                <span>
                  <span className="block text-sm font-bold">Personalize this bottle</span>
                  <span className="mt-1 block text-xs text-gray-600">Add a custom name or short message for {formatPrice(500)}.</span>
                </span>
              </label>
              {personalizationEnabled && (
                <div className="mt-5 space-y-4">
                  <label className="block text-sm font-bold">
                    Engraving text
                    <input
                      value={personalizationText}
                      onChange={(event) => setPersonalizationText(event.target.value.slice(0, 12))}
                      maxLength={12}
                      required
                      placeholder="Up to 12 characters"
                      className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black"
                    />
                    <span className="mt-1 block text-right text-xs font-normal text-gray-500">{personalizationText.length}/12</span>
                  </label>
                  <label className="block text-sm font-bold">
                    Engraving style
                    <select
                      value={personalizationFont}
                      onChange={(event) => setPersonalizationFont(event.target.value as "sans" | "serif" | "script")}
                      className="mt-2 w-full border border-gray-300 bg-white px-4 py-3 text-sm font-normal"
                    >
                      <option value="sans">Modern</option>
                      <option value="serif">Classic</option>
                      <option value="script">Handwritten</option>
                    </select>
                  </label>
                  <fieldset>
                    <legend className="text-sm font-bold">Placement</legend>
                    <div className="mt-2 flex gap-2">
                      {(["front", "back"] as const).map((placement) => (
                        <button
                          key={placement}
                          type="button"
                          aria-pressed={personalizationPlacement === placement}
                          onClick={() => setPersonalizationPlacement(placement)}
                          className={`border px-4 py-2 text-sm capitalize ${personalizationPlacement === placement ? "border-black bg-black text-white" : "border-gray-300"}`}
                        >
                          {placement}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>
              )}
            </section>
          )}

          {activeVariants.length > 0 && colors.length === 0 && capacities.length === 0 && (
            <fieldset className="mt-7">
              <legend className="mb-3 text-sm font-bold">Choose an option</legend>
              <div className="flex flex-wrap gap-2">
                {activeVariants.map((variant) => (
                  <button key={variant.id} onClick={() => chooseColor(variant)} aria-pressed={activeVariant?.id === variant.id} className={`border px-4 py-2.5 text-sm font-semibold ${activeVariant?.id === variant.id ? "border-black bg-black text-white" : "border-gray-300 hover:border-black"}`}>
                    {variant.name}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-8 flex gap-3">
            <div className="flex h-12 items-center border border-gray-300">
              <button onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity" disabled={quantity <= 1} className="h-full px-3 disabled:opacity-40"><Minus size={15} /></button>
              <span aria-live="polite" className="min-w-9 text-center text-sm">{quantity}</span>
              <button onClick={() => setQuantity((value) => Math.min(stock, value + 1))} aria-label="Increase quantity" disabled={quantity >= stock} className="h-full px-3 disabled:opacity-40"><Plus size={15} /></button>
            </div>
            <button
              onClick={() => { setCartMessage(""); addToCartMutation.mutate(); }}
              disabled={addToCartMutation.isPending || stock < 1 || (personalizationEnabled && !personalizationText.trim())}
              className="flex h-12 flex-1 items-center justify-center gap-2 bg-black px-5 text-sm font-bold text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {addToCartMutation.isPending ? "Adding to cart..." : stock < 1 ? "Out of stock" : "Add to Cart"}
            </button>
          </div>
          {cartMessage && <p role="status" className={`mt-3 text-sm ${addToCartMutation.isError ? "text-red-700" : "text-green-700"}`}>{cartMessage}</p>}
          {stock > 0 && stock <= 5 && <p className="mt-3 text-xs font-semibold text-[#8b2432]">Low stock — only a few left.</p>}

          <div className="mt-5">
            <WishlistButton productId={product.id} />
          </div>

          <div className="mt-2 grid gap-3 border-t border-gray-200 py-5 sm:grid-cols-2">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Truck size={19} className="shrink-0 text-gray-500" />
              <span>Free shipping on orders over $49</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <ShieldCheck size={19} className="shrink-0 text-gray-500" />
              <span>Quality checked before shipping</span>
            </div>
          </div>
          {(activeVariant?.sku || product.sku) && <p className="text-xs text-gray-500">SKU: {activeVariant?.sku || product.sku}</p>}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-8 md:px-10">
        <div role="tablist" aria-label="Product information" className="grid grid-cols-2 border-b border-gray-300 sm:grid-cols-4">
          {[
            ["details", "Product Details"],
            ["specifications", "Specifications"],
            ["reviews", "Reviews"],
            ["warranty", "Warranty & Care"],
          ].map(([tab, label]) => (
            <button key={tab} role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)} className={`border-b-2 px-3 py-4 text-sm font-bold ${activeTab === tab ? "border-black text-black" : "border-transparent text-gray-500 hover:text-black"}`}>
              {label}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="min-h-48 py-8">
          {activeTab === "details" && (
            <div className="mx-auto max-w-3xl">
              <h2 className="text-2xl font-black">{product.name}</h2>
              {product.description && <p className="mt-4 whitespace-pre-line text-sm leading-7 text-gray-700">{product.description}</p>}
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  product.subtitle,
                  product.shortDescription,
                  activeVariant?.capacity ? `Available in ${activeVariant.capacity}` : null,
                  activeVariant?.color ? `Selected color: ${activeVariant.color}` : null,
                ].filter(Boolean).map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-gray-700">
                    <Check size={16} className="mt-0.5 shrink-0" /> {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {activeTab === "specifications" && (
            <dl className="mx-auto max-w-3xl divide-y divide-gray-200 text-sm">
              {[
                ["Product", product.name],
                ["SKU", activeVariant?.sku || product.sku || "Not specified"],
                ["Category", productCategory?.name || "Drinkware"],
                ["Capacity", activeVariant?.capacity || activeVariant?.size || "See available options"],
                ["Color", activeVariant?.color || activeVariant?.name || "Not specified"],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-[130px_1fr] gap-4 py-3">
                  <dt className="font-bold">{label}</dt>
                  <dd className="text-gray-600">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {activeTab === "reviews" && <div id="product-reviews"><Reviews productId={product.id} /></div>}
          {activeTab === "warranty" && (
            <div className="mx-auto max-w-3xl">
              <h2 className="text-xl font-bold">Care and support</h2>
              <p className="mt-3 text-sm leading-7 text-gray-700">For product care questions or help with an order, visit our support pages or contact our team.</p>
              <Link href="/faq" className="mt-4 inline-block border-b border-black text-sm font-bold">Visit FAQs</Link>
            </div>
          )}
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 py-10 md:px-10">
          <h2 className="mb-6 text-2xl font-black">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {relatedProducts.map((item: ProductDetailsData) => (
              <Link key={item.id} href={`/products/${item.slug}`} className="group">
                <div className="aspect-[4/5] overflow-hidden bg-[#f3f3ef]">
                  <img src={item.images?.[0]?.url} alt={item.name} className="h-full w-full object-cover mix-blend-multiply transition-transform group-hover:scale-105" />
                </div>
                <h3 className="mt-3 text-sm font-bold">{item.name}</h3>
                <p className="mt-1 text-sm">{formatPrice(item.price)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
