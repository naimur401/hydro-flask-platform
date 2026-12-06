"use client";

import { Suspense, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";
import { ChevronDown, Heart, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type ShopPageProps = {
  mode?: "all" | "bottles" | "drinkware" | "coolers";
  initialCategory?: string;
  collectionSlug?: string;
};

type ShopCategory = { slug: string; name: string; description?: string | null };
type ShopCollection = { name: string; slug: string; description: string | null; image: string | null };
type ShopProduct = {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  price: number;
  compareAtPrice: number | null;
  isFeatured: boolean;
  tags: string[];
  images: { url: string }[];
  variants: { id: string; name: string; color: string | null; capacity: string | null }[];
};

function ShopContent({ mode = "all", initialCategory, collectionSlug }: ShopPageProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const q = searchParams.get("q") || "";
  const queryTag = searchParams.get("tag");
  const queryFeatured = searchParams.get("featured") === "true";
  const defaultCategory = initialCategory ?? (mode === "coolers" ? "coolers" : "");
  const [category, setCategory] = useState(defaultCategory);
  const [sort, setSort] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedCapacity, setSelectedCapacity] = useState("");
  const [selectedVisualFilter, setSelectedVisualFilter] = useState("Shop All");

  const categories = useQuery<ShopCategory[]>({
    queryKey: ["categories"],
    queryFn: async () => (await api.get<ShopCategory[]>("/products/categories")).data,
  });
  const collectionQuery = useQuery<ShopCollection>({
    queryKey: ["collection", collectionSlug],
    queryFn: async () => (await api.get<ShopCollection>(`/products/collections/${collectionSlug}`)).data,
    enabled: Boolean(collectionSlug),
    retry: false,
  });
  const productsQuery = useQuery<ShopProduct[]>({
    queryKey: ["shop", q, category, collectionSlug],
    queryFn: async () => (await api.get<ShopProduct[]>("/products", { params: { q, category, collection: collectionSlug } })).data,
  });

  const products = useMemo(() => {
    let items = [...(productsQuery.data || [])];
    const activeVisualFilter = selectedVisualFilter !== "Shop All"
      ? selectedVisualFilter
      : queryTag === "limited"
        ? "Limited Edition"
        : queryFeatured
          ? "Bestsellers"
          : "Shop All";
    const featuredOnly = activeVisualFilter === "Bestsellers";
    if (featuredOnly) items = items.filter((item) => item.isFeatured);
    const tagByFilter: Record<string, string> = {
      "Carryout Collection": "carryout",
      "Lunch Boxes": "lunch-box",
      "Insulated Totes": "insulated-tote",
      "Bags & Packs": "bags-packs",
      "Soft Coolers": "soft-cooler",
      "Cooler Accessories": "cooler-accessory",
      "Cupholder Compatible": "cupholder",
      "Limited Edition": "limited",
      "Beer, Wine & Spirits": "beer-wine",
      "Mini": "mini",
      "Lightweight": "lightweight",
      "Shaker Bottles": "shaker",
      "Bundles": "bundle",
    };
    const activeTag = tagByFilter[activeVisualFilter] || (activeVisualFilter === "Shop All" ? queryTag || undefined : undefined);
    if (activeTag) items = items.filter((item) => item.tags?.includes(activeTag));
    if (minPrice) items = items.filter((item) => item.price >= Number(minPrice) * 100);
    if (maxPrice) items = items.filter((item) => item.price <= Number(maxPrice) * 100);
    if (selectedColor) items = items.filter((item) => item.variants?.some((variant) => variant.color === selectedColor));
    if (selectedCapacity) items = items.filter((item) => item.variants?.some((variant) => variant.capacity === selectedCapacity));
    if (sort === "price-low") return items.sort((a, b) => a.price - b.price);
    if (sort === "price-high") return items.sort((a, b) => b.price - a.price);
    if (sort === "name") return items.sort((a, b) => a.name.localeCompare(b.name));
    return items;
  }, [productsQuery.data, sort, minPrice, maxPrice, selectedColor, selectedCapacity, selectedVisualFilter, queryFeatured, queryTag]);
  const activeVisualFilter = selectedVisualFilter !== "Shop All"
    ? selectedVisualFilter
    : queryTag === "limited"
      ? "Limited Edition"
      : queryFeatured
        ? "Bestsellers"
        : "Shop All";

  const visualFilters = collectionSlug
    ? ["Bestsellers", "Shop All"]
    : mode === "all"
    ? ["Bestsellers", "Limited Edition", "Shop All"]
    : mode === "coolers"
    ? ["Carryout Collection", "Lunch Boxes", "Insulated Totes", "Bags & Packs", "Soft Coolers", "Cooler Accessories", "Shop All"]
    : mode === "drinkware"
    ? ["Bottles", "Cups & Tumblers", "Coffee & Tea", "Beer, Wine & Spirits", "Shaker Bottles", "Bundles", "Lightweight", "Accessories", "Shop All"]
    : ["Bestsellers", "Cupholder Compatible", "Limited Edition", "Mini", "Lightweight", "Accessories", "Shop All"];
  const categoryOptions: ShopCategory[] = mode === "coolers"
    ? [{ slug: "coolers", name: "Coolers & Lunch Boxes" }, { slug: "accessories", name: "Cooler Accessories" }]
    : mode === "drinkware"
      ? [
        { slug: "drinkware", name: "All Drinkware" },
        ...(categories.data || []).filter((item) => ["tumblers", "coffee-tea"].includes(item.slug)),
      ]
      : [{ slug: "", name: "All" }, ...(categories.data || [])];
  const colorOptions = [
    { name: "Black", color: "#111111" },
    { name: "White", color: "#ffffff" },
    { name: "Grey", color: "#9d9d9d" },
    { name: "Blue", color: "#4d7891" },
    { name: "Red", color: "#8f2638" },
    { name: "Green", color: "#4f725c" },
  ];
  const capacityOptions = mode === "coolers" ? ["20L"] : ["12 oz", "21 oz", "32 oz", "40 oz"];
  const activeFilterCount = [
    category !== defaultCategory,
    Boolean(minPrice),
    Boolean(maxPrice),
    Boolean(selectedColor),
    Boolean(selectedCapacity),
    activeVisualFilter !== "Shop All",
  ].filter(Boolean).length;

  function clearListingQueryFilters() {
    const nextUrl = new URLSearchParams();
    if (q) nextUrl.set("q", q);
    const queryString = nextUrl.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }

  function clearFilters() {
    setCategory(defaultCategory);
    setMinPrice("");
    setMaxPrice("");
    setSelectedColor("");
    setSelectedCapacity("");
    setSelectedVisualFilter("Shop All");
    clearListingQueryFilters();
  }

  const bottleFaqs = [
    ["What’s the difference between a Chug Cap and a Straw Cap water bottle?", "Straw Cap bottles feature a leakproof, closeable cap that opens with one hand. Chug Cap bottles offer a smaller opening for chugging and a larger opening for easy filling."],
    ["What’s the difference between Lightweight bottles and other bottles?", "Lightweight bottles use less material for easier carrying while maintaining reliable temperature control."],
    ["What is the best type of water bottle to buy?", "Choose by capacity, lid style and intended use—wide mouth bottles are versatile, while tumblers work well for beverages on the go."],
    ["How do I choose the right water bottle size?", "Smaller sizes fit daily routines and bags; larger sizes suit longer outings and all-day hydration."],
  ];
  const coolerFaqs = [
    ["How long can a cooler keep food and drinks cold?", "Cooling time depends on the cooler, how full it is, the starting temperature and how often it is opened. Pre-chill the cooler and use ice or reusable ice packs for best results."],
    ["Are soft coolers leak-resistant?", "Cooler construction varies by style. Keep closures fully sealed and check the product details for the intended use before adding loose ice."],
    ["Can I use loose ice in an insulated tote?", "Insulated totes are best for packaged food and cold packs. Use a cooler designed for loose ice if you need to contain meltwater."],
    ["What is the difference between a tote and a soft cooler?", "Totes are lightweight and convenient for everyday carrying; soft coolers typically add more insulation and a closure designed for longer outings."],
    ["How should I clean and store a cooler?", "Wipe the inside with mild soap and water, let it dry completely, and store it open in a cool, dry place."],
  ];
  const faqs = mode === "coolers" ? coolerFaqs : mode === "bottles" ? bottleFaqs : [];
  const activeCategory = categories.data?.find((item) => item.slug === category);
  const pageTitle = collectionSlug
    ? collectionQuery.data?.name || "Collection"
    : activeCategory?.name || (mode === "coolers"
    ? "Coolers, Bags & Totes"
    : mode === "drinkware"
      ? "Bottles & Drinkware"
      : mode === "all"
        ? "Shop All"
        : "Bottles");
  const pageDescription = collectionSlug
    ? collectionQuery.data?.description || "Explore products in this collection."
    : activeCategory?.description || (mode === "coolers"
    ? "Bring snacks and refreshments along with insulated coolers, totes and carry bags for days out."
    : mode === "all"
      ? "Browse insulated bottles, drinkware, food jars, coolers and accessories."
      : mode === "drinkware"
        ? "Explore insulated bottles and drinkware for everyday adventures."
        : "Refreshment for any adventure with stainless steel insulated bottles.");

  async function addToWishlist(productId: string) {
    try {
      await api.post("/wishlist", { productId });
    } catch {
      router.push("/login");
    }
  }

  return (
    <>
      <nav className="border-b border-gray-200 px-5 py-3 text-xs md:px-10">
        <div className="mx-auto max-w-[1440px]">
          <Link href="/" className="hover:underline">Home</Link>
          <span className="mx-2 text-gray-400">/</span>
          {collectionSlug ? (
            <>
              <Link href="/collections" className="hover:underline">Collections</Link>
              <span className="mx-2 text-gray-400">/</span>
              <span>{collectionQuery.data?.name || "Collection"}</span>
            </>
          ) : (
            <span>{mode === "coolers" ? "Coolers & Lunch Boxes" : category ? categories.data?.find((item) => item.slug === category)?.name : mode === "drinkware" ? "More Drinkware" : mode === "all" ? "Shop All" : "Bottles"}</span>
          )}
        </div>
      </nav>

      <main className="bg-white">
        <section className="mx-auto max-w-[1440px] px-5 pb-10 pt-10 md:px-10">
          <h1 className="text-4xl font-black tracking-[-0.04em] md:text-5xl">
            {pageTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-gray-600">{pageDescription}</p>

          <div className="mt-8 overflow-hidden">
            <div className="flex gap-3 overflow-x-auto pb-2">
              {visualFilters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => {
                    setSelectedVisualFilter(filter);
                    clearListingQueryFilters();
                    if (filter === "Shop All") setCategory(mode === "coolers" ? "coolers" : mode === "drinkware" ? "drinkware" : "");
                    else if (filter === "Bestsellers") setCategory(defaultCategory);
                    else if (filter === "Accessories") setCategory("accessories");
                    else if (filter === "Coffee & Tea") setCategory("coffee-tea");
                    else if (filter === "Beer, Wine & Spirits") setCategory("drinkware");
                    else if (filter === "Cups & Tumblers") setCategory("tumblers");
                    else if (filter === "Bottles") setCategory("water-bottles");
                    else if (mode === "coolers") setCategory("coolers");
                    else setCategory("");
                  }}
                  className={`shrink-0 border px-5 py-3 text-xs font-bold hover:border-black ${activeVisualFilter === filter ? "border-black bg-black text-white" : "border-gray-300"}`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-5 md:px-10">
          <div className="mb-6 flex items-center justify-between border-y border-gray-200 py-4">
            <button onClick={() => setFiltersOpen(true)} className="flex items-center gap-2 text-sm font-bold lg:hidden">
              <SlidersHorizontal size={17} /> Filters{activeFilterCount > 0 && ` (${activeFilterCount})`}
            </button>

            <div className="hidden items-center gap-4 text-sm text-gray-500 lg:flex">
              <span>{products.length} products</span>
              {activeFilterCount > 0 && <button onClick={clearFilters} className="font-bold text-black underline">Clear filters ({activeFilterCount})</button>}
            </div>

            <label className="relative ml-auto flex items-center gap-3 text-sm">
              <span className="hidden text-gray-500 sm:inline">Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="appearance-none border-0 bg-transparent pr-7 font-bold outline-none">
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-0" />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-[220px_1fr]">
            <aside className="hidden lg:block">
              <div className="border-b border-gray-200 py-5">
                <h2 className="text-sm font-bold">Category</h2>
                <div className="mt-4 space-y-3">
                  {categoryOptions.map((c) => (
                    <label key={c.slug} className="flex cursor-pointer items-center gap-3 text-sm">
                      <input type="radio" name="category" checked={category === c.slug} onChange={() => setCategory(c.slug)} className="accent-black" />
                      {c.name}
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-b border-gray-200 py-5">
                <h2 className="text-sm font-bold">Price</h2>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} type="number" aria-label="Minimum price" placeholder="$ Min" className="w-full border border-gray-300 px-3 py-2 text-sm" />
                  <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} type="number" aria-label="Maximum price" placeholder="$ Max" className="w-full border border-gray-300 px-3 py-2 text-sm" />
                </div>
              </div>

              <div className="border-b border-gray-200 py-5">
                <h2 className="text-sm font-bold">Color</h2>
                <div className="mt-4 grid grid-cols-5 gap-2">
                  {colorOptions.map(({ name, color }) => (
                    <button key={name} onClick={() => setSelectedColor(selectedColor === name ? "" : name)} aria-label={`Filter by ${name}`} aria-pressed={selectedColor === name} style={{ backgroundColor: color }} className={`size-7 rounded-full border border-gray-300 ${selectedColor === name ? "ring-2 ring-black ring-offset-2" : ""}`} />
                  ))}
                </div>
              </div>

              <div className="py-5">
                <h2 className="text-sm font-bold">Capacity</h2>
                <div className="mt-4 space-y-3 text-sm">
                  {capacityOptions.map((size) => (
                    <label key={size} className="flex items-center gap-3">
                      <input type="checkbox" checked={selectedCapacity === size} onChange={() => setSelectedCapacity(selectedCapacity === size ? "" : size)} className="accent-black" /> {size}
                    </label>
                  ))}
                </div>
              </div>
            </aside>

            <div>
              {productsQuery.isLoading && <p className="py-16 text-center">Loading...</p>}
              {productsQuery.isError && <p className="py-16 text-center">Could not load products.</p>}
              {!productsQuery.isLoading && !productsQuery.isError && products.length === 0 && <p className="py-16 text-center">No products found.</p>}

              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => (
                  <article key={product.id} className="group">
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#f3f3ef]">
                      {product.isFeatured ? (
                        <span className="absolute left-3 top-3 z-10 rounded-full bg-white px-3 py-1 text-[10px] font-bold">Bestseller</span>
                      ) : product.tags?.includes("limited") ? (
                        <span className="absolute left-3 top-3 z-10 rounded-full bg-white px-3 py-1 text-[10px] font-bold">Limited Edition</span>
                      ) : null}
                      <button onClick={() => addToWishlist(product.id)} aria-label={`Add ${product.name} to wishlist`} className="absolute right-3 top-3 z-10 rounded-full bg-white p-2 shadow-sm">
                        <Heart size={17} strokeWidth={1.7} />
                      </button>
                      <Link href={`/products/${product.slug}`} className="block h-full w-full">
                        <img src={product.images?.[0]?.url} alt={product.name} className="h-full w-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
                      </Link>
                    </div>
                    <div className="mt-3">
                      <Link href={`/products/${product.slug}`}>
                        <h2 className="text-sm font-bold md:text-base">{product.name}</h2>
                      </Link>
                      {product.subtitle && <p className="mt-1 text-xs text-gray-500">{product.subtitle}</p>}
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-sm font-bold">${(product.price / 100).toFixed(2)}</span>
                        {product.compareAtPrice && <span className="text-xs text-gray-400 line-through">${(product.compareAtPrice / 100).toFixed(2)}</span>}
                      </div>
                      <Link href={`/products/${product.slug}`} className="mt-3 inline-block border-b border-black text-xs font-bold">
                        {mode === "bottles" && category === "water-bottles" && !collectionSlug ? "Customize" : "View Product"}
                      </Link>
                      {product.variants?.length > 0 && (
                        <div className="mt-3 flex gap-1.5">
                          {product.variants.slice(0, 5).map((variant) => (
                            <span key={variant.id} title={variant.color || variant.name} className="size-3.5 rounded-full border border-gray-300" style={{ backgroundColor: variant.color === "Black" ? "#111" : variant.color === "White" ? "#fff" : variant.color === "Blue" ? "#4d7891" : "#999" }} />
                          ))}
                          {product.variants.length > 5 && <span className="text-[10px] text-gray-500">+{product.variants.length - 5}</span>}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {!collectionSlug && faqs.length > 0 && (
          <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-10">
            <h2 className="mb-6 text-3xl font-black tracking-[-0.03em]">FAQs</h2>
            <div className="border-t border-gray-300">
              {faqs.map(([question, answer], index) => (
                <div key={question} className="border-b border-gray-300">
                  <button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} className="flex w-full items-center justify-between py-5 text-left text-sm font-bold md:text-base">
                    {question}
                    <ChevronDown size={18} className={`transition-transform ${openFaq === index ? "rotate-180" : ""}`} />
                  </button>
                  {openFaq === index && <p className="max-w-4xl pb-6 text-sm leading-relaxed text-gray-600">{answer}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {filtersOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button aria-label="Close filters" onClick={() => setFiltersOpen(false)} className="absolute inset-0 bg-black/40" />
          <aside className="absolute bottom-0 right-0 top-0 w-[85%] max-w-sm overflow-y-auto bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <div className="flex items-center gap-4">
                <button onClick={clearFilters} className="text-xs font-bold underline">Clear all</button>
                <button aria-label="Close filters" onClick={() => setFiltersOpen(false)} className="text-2xl">×</button>
              </div>
            </div>
            <h3 className="mb-3 text-sm font-bold">Category</h3>
            {categoryOptions.map((c) => (
              <button key={c.slug} onClick={() => { setCategory(c.slug); setSelectedVisualFilter("Shop All"); clearListingQueryFilters(); }} className={`mb-2 block w-full border px-4 py-3 text-left text-sm ${category === c.slug ? "bg-black text-white" : "border-gray-300"}`}>
                {c.name}
              </button>
            ))}
            <div className="mt-6 border-t border-gray-200 pt-5">
              <h3 className="mb-3 text-sm font-bold">Price</h3>
              <div className="grid grid-cols-2 gap-2">
                <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} type="number" placeholder="$ Min" aria-label="Minimum price" className="min-w-0 border border-gray-300 px-3 py-2 text-sm" />
                <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} type="number" placeholder="$ Max" aria-label="Maximum price" className="min-w-0 border border-gray-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="mt-6 border-t border-gray-200 pt-5">
              <h3 className="mb-3 text-sm font-bold">Color</h3>
              <div className="grid grid-cols-6 gap-3">
                {colorOptions.map(({ name, color }) => (
                  <button
                    key={name}
                    onClick={() => setSelectedColor(selectedColor === name ? "" : name)}
                    aria-label={`Filter by ${name}`}
                    aria-pressed={selectedColor === name}
                    title={name}
                    style={{ backgroundColor: color }}
                    className={`size-8 rounded-full border border-gray-300 ${selectedColor === name ? "ring-2 ring-black ring-offset-2" : ""}`}
                  />
                ))}
              </div>
            </div>
            <div className="mt-6 border-t border-gray-200 pt-5">
              <h3 className="mb-3 text-sm font-bold">Capacity</h3>
              <div className="space-y-3 text-sm">
                {capacityOptions.map((size) => (
                  <label key={size} className="flex items-center gap-3">
                    <input type="checkbox" checked={selectedCapacity === size} onChange={() => setSelectedCapacity(selectedCapacity === size ? "" : size)} className="accent-black" />
                    {size}
                  </label>
                ))}
              </div>
            </div>
            <div className="sticky bottom-0 mt-8 bg-white pt-3">
              <button onClick={() => setFiltersOpen(false)} className="w-full bg-black py-3 text-sm font-bold text-white">
                View {products.length} products
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

export default function ShopPage(props: ShopPageProps) {
  return (
    <Suspense fallback={<div className="py-16 text-center">Loading products...</div>}>
      <ShopContent {...props} />
    </Suspense>
  );
}