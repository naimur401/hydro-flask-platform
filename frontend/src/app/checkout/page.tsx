"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Link from "next/link";
import axios from "axios";

type CheckoutCartItem = {
  id: string;
  quantity: number;
  customText: string | null;
  customFont: string | null;
  customPlacement: string | null;
  customPrice: number;
  variant: { name: string; price: number; image: string | null } | null;
  product: { name: string; price: number; images: { url: string }[] };
};

type CheckoutCart = { items: CheckoutCartItem[] };
const paymentMethods = [
  { value: "credit_card", label: "Credit or debit card" },
  { value: "paypal", label: "PayPal" },
  { value: "shop_pay", label: "Shop Pay" },
  { value: "apple_pay", label: "Apple Pay" },
  { value: "google_pay", label: "Google Pay" },
] as const;
type OrderConfirmation = {
  orderNumber: string;
  total: number;
  paymentMethod: (typeof paymentMethods)[number]["value"];
};
type SavedAddress = {
  id: string;
  label: string | null;
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export default function CheckoutPage() {
  const client = useQueryClient();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [orderResult, setOrderResult] = useState<OrderConfirmation | null>(null);
  const [addressId, setAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<(typeof paymentMethods)[number]["value"]>("credit_card");
  const [shippingFields, setShippingFields] = useState({ name: "", address: "", city: "", state: "", postalCode: "", country: "" });
  const { data: cart } = useQuery<CheckoutCart>({
    queryKey: ["checkout-cart"],
    queryFn: async () => {
      const id = localStorage.getItem("cart_session");
      return id ? (await api.get<CheckoutCart>(`/cart/${id}`)).data : { items: [] };
    },
  });
  const { data: savedAddresses = [] } = useQuery<SavedAddress[]>({
    queryKey: ["addresses"],
    queryFn: async () => (await api.get<SavedAddress[]>("/addresses")).data,
    retry: false,
  });

  function chooseAddress(id: string) {
    setAddressId(id);
    const address = savedAddresses.find((item) => item.id === id);
    setShippingFields(address
      ? { name: address.fullName, address: address.street, city: address.city, state: address.state, postalCode: address.postalCode, country: address.country }
      : { name: "", address: "", city: "", state: "", postalCode: "", country: "" });
  }

  function updateShippingField(field: keyof typeof shippingFields, value: string) {
    setAddressId("");
    setShippingFields((current) => ({ ...current, [field]: value }));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await api.post<OrderConfirmation>("/orders", { ...data, sessionId: localStorage.getItem("cart_session") || "" });
      client.invalidateQueries({ queryKey: ["cart"] });
      client.invalidateQueries({ queryKey: ["orders"] });
      setOrderResult(res.data);
      setMessage("Demo order placed. No payment was taken.");
    } catch (error) {
      if (axios.isAxiosError<{ error?: string }>(error)) {
        setMessage(error.response?.data?.error || `Order failed (${error.response?.status || "no response"})`);
      } else {
        setMessage("Order failed. Please try again.");
      }
    }
    setBusy(false);
  }

  const subtotal = (cart?.items || []).reduce((sum, item) => {
    const price = (item.variant?.price ?? item.product.price) + item.customPrice;
    return sum + price * item.quantity;
  }, 0);

  return (
    <main className="min-h-[70vh] bg-[#f7f7f4]">
      {orderResult ? (
        <div className="mx-auto max-w-xl px-5 py-20 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-black text-2xl text-white">✓</div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em]">Demo order received</p>
          <h1 className="mt-3 text-4xl font-black">Thank you for your order.</h1>
          <p className="mt-4 text-sm text-gray-600">{message}</p>
          <div className="mt-8 border-y border-gray-300 py-5">
            <p className="text-xs text-gray-500">Order number</p>
            <p className="mt-1 text-lg font-bold">{orderResult.orderNumber}</p>
            <p className="mt-4 text-xs text-gray-500">Demo payment method</p>
            <p className="mt-1 text-sm font-bold">{paymentMethods.find((method) => method.value === orderResult.paymentMethod)?.label || orderResult.paymentMethod}</p>
          </div>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/account/orders" className="rounded-full bg-black px-7 py-3 text-sm font-bold text-white">View order</Link>
            <Link href="/shop" className="rounded-full border border-black px-7 py-3 text-sm font-bold">Continue shopping</Link>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1100px] px-5 py-10 md:px-8 md:py-16">
          <nav className="mb-8 text-xs"><Link href="/cart" className="underline">Cart</Link><span className="mx-2 text-gray-400">/</span><span>Checkout</span></nav>
          <h1 className="mb-8 text-4xl font-black tracking-[-0.04em]">Checkout</h1>
          <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
            <form onSubmit={submit} className="border border-gray-200 bg-white p-6 md:p-8">
              <section>
                <h2 className="text-xl font-black">Contact & shipping</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {savedAddresses.length > 0 && (
                    <label className="text-xs font-bold md:col-span-2">
                      Use a saved address
                      <select name="addressId" value={addressId} onChange={(event) => chooseAddress(event.target.value)} className="mt-2 w-full border border-gray-300 bg-white px-4 py-3 text-sm font-normal">
                        <option value="">Enter a new address</option>
                        {savedAddresses.map((address) => (
                          <option key={address.id} value={address.id}>
                            {address.label || address.fullName} — {address.street}, {address.city}
                          </option>
                        ))}
                      </select>
                      <Link href="/account/addresses" className="mt-2 inline-block font-normal underline">Manage address book</Link>
                    </label>
                  )}
                  <label className="text-xs font-bold md:col-span-2">Email address<input name="email" type="email" required className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" /></label>
                  <label className="text-xs font-bold md:col-span-2">Full name<input name="name" value={shippingFields.name} onChange={(event) => updateShippingField("name", event.target.value)} required className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" /></label>
                  <label className="text-xs font-bold md:col-span-2">Street address<input name="address" value={shippingFields.address} onChange={(event) => updateShippingField("address", event.target.value)} required className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" /></label>
                  <label className="text-xs font-bold">City<input name="city" value={shippingFields.city} onChange={(event) => updateShippingField("city", event.target.value)} required className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" /></label>
                  <label className="text-xs font-bold">State / Province<input name="state" value={shippingFields.state} onChange={(event) => updateShippingField("state", event.target.value)} required className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" /></label>
                  <label className="text-xs font-bold">Postal code<input name="postalCode" value={shippingFields.postalCode} onChange={(event) => updateShippingField("postalCode", event.target.value)} required className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" /></label>
                  <label className="text-xs font-bold">Country<input name="country" value={shippingFields.country} onChange={(event) => updateShippingField("country", event.target.value)} required className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" /></label>
                </div>
              </section>
              <section className="mt-10 border-t border-gray-200 pt-8">
                <h2 className="text-xl font-black">Payment</h2>
                <p className="mt-2 text-sm text-gray-600">Choose a demo payment method. No payment details are collected and no charge is made.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {paymentMethods.map((method) => (
                    <label key={method.value} className={`flex cursor-pointer items-center gap-3 border p-4 text-sm font-bold ${paymentMethod === method.value ? "border-black" : "border-gray-300"}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={paymentMethod === method.value}
                        onChange={() => setPaymentMethod(method.value)}
                        required
                      />
                      {method.label}
                      <span className="ml-auto text-[10px] font-normal uppercase tracking-wide text-gray-500">Demo</span>
                    </label>
                  ))}
                </div>
              </section>
              <section className="mt-10 border-t border-gray-200 pt-8">
                <h2 className="text-xl font-black">Discounts</h2>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <label className="text-xs font-bold">Coupon code<input name="coupon" placeholder="Optional" className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" /></label>
                  <label className="text-xs font-bold">Gift card<input name="giftCard" placeholder="Optional" className="mt-2 w-full border border-gray-300 px-4 py-3 text-sm font-normal outline-none focus:border-black" /></label>
                </div>
              </section>
              <button disabled={busy} className="mt-8 w-full rounded-full bg-black px-6 py-4 text-sm font-bold text-white disabled:opacity-60">{busy ? "Placing order..." : "Place order"}</button>
              {message && <p className="mt-4 text-center text-sm font-bold text-red-700">{message}</p>}
            </form>
            <aside className="h-fit border border-gray-200 bg-white p-6">
              <h2 className="text-lg font-black">Order summary</h2>
              <div className="mt-5 max-h-72 space-y-4 overflow-y-auto">
                {(cart?.items || []).map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="size-16 shrink-0 overflow-hidden bg-[#f3f3ef]"><img src={item.variant?.image || item.product.images[0]?.url} alt={item.product.name} className="h-full w-full object-cover" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">{item.product.name}</p>
                      <p className="mt-1 text-xs text-gray-500">{item.variant?.name || ""} · Qty {item.quantity}</p>
                      {item.customText && <p className="mt-1 text-xs text-gray-600">Custom: “{item.customText}” ({item.customFont}, {item.customPlacement})</p>}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 border-t border-gray-200 pt-5 text-sm">
                <p className="flex justify-between"><span>Shipping</span><span>{subtotal >= 4900 ? "Free" : "$5.00"}</span></p>
                <p className="mt-3 flex justify-between text-lg font-black"><span>Total</span><span>${((subtotal + (subtotal >= 4900 ? 0 : 500)) / 100).toFixed(2)}</span></p>
              </div>
              <p className="mt-5 text-xs leading-relaxed text-gray-500">Demo checkout: the selected method is recorded as pending; no payment is processed. Free shipping on orders over $49.</p>
            </aside>
          </div>
        </div>
      )}
    </main>
  );
}