"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Minus, Plus, ShieldCheck, Trash2, Truck } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";

type CartImage = {
  url: string;
  alt: string | null;
  sortOrder: number;
  isPrimary: boolean;
};

type CartVariant = {
  name: string;
  price: number;
  color: string | null;
  size: string | null;
  capacity: string | null;
  image: string | null;
};

type CartItem = {
  id: string;
  quantity: number;
  customText: string | null;
  customFont: string | null;
  customPlacement: string | null;
  customPrice: number;
  product: {
    name: string;
    slug: string;
    price: number;
    images: CartImage[];
  };
  variant: CartVariant | null;
};

type CartResponse = {
  items: CartItem[];
};

const FREE_SHIPPING_THRESHOLD = 5000;
const SHIPPING_FEE = 500;

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function getItemPrice(item: CartItem) {
  return (item.variant?.price ?? item.product.price) + item.customPrice;
}

function getItemOption(item: CartItem) {
  if (!item.variant) return null;
  return [item.variant.color, item.variant.capacity || item.variant.size]
    .filter(Boolean)
    .join(" / ") || item.variant.name;
}

export default function CartPage() {
  const client = useQueryClient();
  const {
    data: cart,
    isLoading,
    isError,
    refetch,
  } = useQuery<CartResponse>({
    queryKey: ["cart"],
    queryFn: async () => {
      const id = localStorage.getItem("cart_session");
      return id ? (await api.get(`/cart/${id}`)).data : { items: [] };
    },
  });

  const change = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      const sessionId = localStorage.getItem("cart_session");
      if (!sessionId) throw new Error("Your cart session has expired. Please refresh the page.");
      const url = `/cart/${sessionId}/items/${id}`;
      return quantity === 0 ? api.delete(url) : api.patch(url, { quantity });
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["cart"] }),
  });

  if (isLoading) {
    return (
      <main className="mx-auto min-h-[50vh] max-w-[1440px] px-5 py-14 md:px-10">
        <div className="h-9 w-48 animate-pulse rounded bg-gray-100" />
        <div className="mt-10 h-48 animate-pulse rounded bg-gray-100" />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="mx-auto min-h-[50vh] max-w-[1440px] px-5 py-20 text-center md:px-10">
        <h1 className="text-3xl font-bold">We couldn&apos;t load your cart</h1>
        <p className="mt-3 text-gray-600">Please check your connection and try again.</p>
        <button
          onClick={() => refetch()}
          className="mt-6 rounded-full bg-black px-7 py-3 text-sm font-bold text-white"
        >
          Try again
        </button>
      </main>
    );
  }

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);
  const shipping = subtotal > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD + 1 - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / (FREE_SHIPPING_THRESHOLD + 1)) * 100);

  return (
    <main className="min-h-[55vh] bg-white">
      <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-10 md:py-14">
        <div className="mb-8 flex items-end justify-between border-b border-gray-200 pb-5">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-gray-500">Your shopping bag</p>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Your Cart</h1>
          </div>
          <Link href="/shop" className="hidden text-sm font-bold underline underline-offset-4 sm:block">
            Continue shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <section className="py-12 text-center md:py-20">
            <div className="mx-auto max-w-lg">
              <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-[#f3f3ef]">
                <Truck size={26} strokeWidth={1.6} />
              </div>
              <h2 className="text-2xl font-bold">Your cart is looking a little empty</h2>
              <p className="mt-3 text-gray-600">Find a reusable favorite for your next adventure.</p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/shop/bottles" className="rounded-full bg-black px-7 py-3 text-sm font-bold text-white">
                  Shop bottles
                </Link>
                <Link href="/shop/coolers" className="rounded-full border border-black px-7 py-3 text-sm font-bold">
                  Shop coolers
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
              <section aria-label="Cart items">
                <div className="mb-4 hidden grid-cols-[minmax(0,1fr)_100px_100px] gap-4 border-b border-gray-200 pb-3 text-xs font-bold uppercase tracking-wider text-gray-500 sm:grid">
                  <span>Product</span>
                  <span className="text-center">Quantity</span>
                  <span className="text-right">Total</span>
                </div>

                <div className="divide-y divide-gray-200">
                  {items.map((item) => {
                    const image = [...item.product.images].sort(
                      (a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder,
                    )[0];
                    const price = getItemPrice(item);
                    const itemOption = getItemOption(item);
                    const isChanging = change.isPending && change.variables?.id === item.id;

                    return (
                      <article key={item.id} className="grid gap-4 py-6 sm:grid-cols-[minmax(0,1fr)_100px_100px] sm:items-center sm:gap-4">
                        <div className="flex min-w-0 gap-4">
                          <Link
                            href={`/products/${item.product.slug}`}
                            className="size-24 shrink-0 overflow-hidden bg-[#f3f3ef] sm:size-32"
                          >
                            {image && (
                              <img
                                src={item.variant?.image || image.url}
                                alt={image.alt || item.product.name}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link href={`/products/${item.product.slug}`} className="font-bold hover:underline">
                              {item.product.name}
                            </Link>
                            {itemOption && <p className="mt-1 text-sm text-gray-600">{itemOption}</p>}
                            {item.customText && (
                              <p className="mt-1 text-xs text-gray-600">
                                Personalized: “{item.customText}” · {item.customFont} · {item.customPlacement}
                              </p>
                            )}
                            <p className="mt-2 text-sm">{formatPrice(price)}</p>
                            <button
                              onClick={() => change.mutate({ id: item.id, quantity: 0 })}
                              disabled={isChanging}
                              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 underline underline-offset-2 hover:text-black disabled:opacity-50 sm:hidden"
                            >
                              <Trash2 size={13} />
                              Remove
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-center">
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-500 sm:hidden">Quantity</span>
                          <div className="inline-flex h-10 items-center rounded-full border border-gray-300">
                            <button
                              aria-label={`Decrease ${item.product.name} quantity`}
                              disabled={isChanging || item.quantity <= 1}
                              onClick={() => change.mutate({ id: item.id, quantity: item.quantity - 1 })}
                              className="flex size-9 items-center justify-center rounded-full disabled:opacity-30"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-6 text-center text-sm tabular-nums">{item.quantity}</span>
                            <button
                              aria-label={`Increase ${item.product.name} quantity`}
                              disabled={isChanging || item.quantity >= 99}
                              onClick={() => change.mutate({ id: item.id, quantity: item.quantity + 1 })}
                              className="flex size-9 items-center justify-center rounded-full disabled:opacity-30"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end">
                          <button
                            onClick={() => change.mutate({ id: item.id, quantity: 0 })}
                            disabled={isChanging}
                            className="hidden text-xs font-semibold text-gray-500 underline underline-offset-2 hover:text-black disabled:opacity-50 sm:block"
                          >
                            Remove
                          </button>
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-500 sm:hidden">Item total</span>
                          <span className="font-bold tabular-nums">{formatPrice(price * item.quantity)}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
                {change.isError && (
                  <p role="alert" className="mt-4 text-sm font-semibold text-red-700">
                    We couldn&apos;t update your cart. Please try again.
                  </p>
                )}
              </section>

              <aside className="h-fit bg-[#f6f6f2] p-5 md:p-7">
                <h2 className="text-xl font-bold">Order Summary</h2>
                <div className="mt-5 border-b border-gray-300 pb-5">
                  <div className="flex items-center justify-between text-sm">
                    <span>Subtotal ({items.reduce((count, item) => count + item.quantity, 0)} items)</span>
                    <span className="font-semibold tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span>Shipping</span>
                    <span className="font-semibold">{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-gray-600">Taxes are calculated at checkout.</p>
                </div>

                <div className="py-5">
                  <div className="flex items-center justify-between text-lg font-bold">
                    <span>Estimated total</span>
                    <span className="tabular-nums">{formatPrice(subtotal + shipping)}</span>
                  </div>
                  {amountToFreeShipping > 0 ? (
                    <div className="mt-5">
                      <p className="text-xs leading-5 text-gray-700">
                        You&apos;re {formatPrice(amountToFreeShipping)} away from free shipping.
                      </p>
                      <div
                        role="progressbar"
                        aria-label="Progress toward free shipping"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(freeShippingProgress)}
                        className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-300"
                      >
                        <div className="h-full rounded-full bg-black transition-all" style={{ width: `${freeShippingProgress}%` }} />
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 flex items-center gap-2 text-sm font-semibold">
                      <Truck size={17} /> You unlocked free shipping.
                    </p>
                  )}
                  <Link
                    href="/checkout"
                    className="mt-6 flex w-full items-center justify-center rounded-full bg-black px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-gray-800"
                  >
                    Continue to checkout
                  </Link>
                  <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-gray-600">
                    <ShieldCheck size={15} /> Secure checkout
                  </p>
                </div>
              </aside>
            </div>

            <Link href="/shop" className="mt-8 inline-block text-sm font-bold underline underline-offset-4 sm:hidden">
              Continue shopping
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
