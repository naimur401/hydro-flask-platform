"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Address = {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  country: string;
  state: string;
  city: string;
  street: string;
  postalCode: string;
  isDefault: boolean;
};

const fields = [
  ["label", "Address label", "Home, Work (optional)"],
  ["fullName", "Full name", "Full name"],
  ["phone", "Phone number", "Phone number"],
  ["street", "Street address", "Street address"],
  ["city", "City", "City"],
  ["state", "State / Province", "State or province"],
  ["postalCode", "Postal code", "Postal code"],
  ["country", "Country", "Country"],
] as const;

export default function AddressesPage() {
  const client = useQueryClient();
  const [message, setMessage] = useState("");
  const { data: addresses = [], isLoading, isError } = useQuery<Address[]>({
    queryKey: ["addresses"],
    queryFn: async () => (await api.get<Address[]>("/addresses")).data,
    retry: false,
  });
  const addAddress = useMutation({
    mutationFn: async (data: Record<string, FormDataEntryValue>) => api.post("/addresses", {
      ...data,
      isDefault: data.isDefault === "on",
    }),
    onSuccess: async () => {
      setMessage("Address saved.");
      (document.getElementById("address-form") as HTMLFormElement | null)?.reset();
      await client.invalidateQueries({ queryKey: ["addresses"] });
    },
    onError: () => setMessage("Could not save this address. Check the details and try again."),
  });
  const updateDefault = useMutation({
    mutationFn: async (id: string) => api.patch(`/addresses/${id}`, { isDefault: true }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["addresses"] }),
    onError: () => setMessage("Could not update the default address."),
  });
  const removeAddress = useMutation({
    mutationFn: async (id: string) => api.delete(`/addresses/${id}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ["addresses"] }),
    onError: () => setMessage("Could not remove this address."),
  });

  if (isLoading) return <main className="mx-auto max-w-4xl px-5 py-16">Loading addresses...</main>;
  if (isError) return (
    <main className="mx-auto max-w-xl px-5 py-20 text-center">
      <h1 className="text-3xl font-black">Sign in to manage addresses</h1>
      <p className="mt-3 text-sm text-gray-600">Your saved shipping addresses are linked to your account.</p>
      <Link href="/login" className="mt-6 inline-block rounded-full bg-black px-7 py-3 text-sm font-bold text-white">Log in</Link>
    </main>
  );

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 md:px-8 md:py-16">
      <nav className="mb-8 text-xs"><Link href="/account" className="underline">My Account</Link><span className="mx-2 text-gray-400">/</span><span>Addresses</span></nav>
      <h1 className="text-4xl font-black tracking-[-0.04em]">Address Book</h1>
      <p className="mt-3 text-sm text-gray-600">Manage shipping addresses for faster checkout.</p>

      <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="mb-4 text-xl font-bold">Saved addresses</h2>
          {addresses.length === 0 ? (
            <p className="border-y border-gray-200 py-8 text-sm text-gray-600">You haven&apos;t saved an address yet.</p>
          ) : (
            <div className="divide-y border-y border-gray-200">
              {addresses.map((address) => (
                <article key={address.id} className="py-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold">{address.label || address.fullName}</p>
                      {address.isDefault && <span className="mt-2 inline-block bg-[#edf0e8] px-2 py-1 text-[10px] font-bold uppercase tracking-wide">Default</span>}
                    </div>
                    <button onClick={() => removeAddress.mutate(address.id)} className="text-xs font-bold underline" disabled={removeAddress.isPending}>Remove</button>
                  </div>
                  <address className="mt-3 text-sm not-italic leading-6 text-gray-600">
                    {address.fullName}<br />{address.street}<br />{address.city}, {address.state} {address.postalCode}<br />{address.country}<br />{address.phone}
                  </address>
                  {!address.isDefault && (
                    <button onClick={() => updateDefault.mutate(address.id)} className="mt-3 text-xs font-bold underline" disabled={updateDefault.isPending}>Make default</button>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        <section>
          <h2 className="mb-4 text-xl font-bold">Add an address</h2>
          <form id="address-form" onSubmit={(event) => {
            event.preventDefault();
            setMessage("");
            addAddress.mutate(Object.fromEntries(new FormData(event.currentTarget)));
          }} className="grid gap-4 border border-gray-200 bg-white p-5 sm:grid-cols-2">
            {fields.map(([name, label, placeholder]) => (
              <label key={name} className={`text-xs font-bold ${name === "street" || name === "label" ? "sm:col-span-2" : ""}`}>
                {label}
                <input name={name} required={name !== "label"} placeholder={placeholder} className="mt-2 w-full border border-gray-300 px-3 py-3 text-sm font-normal outline-none focus:border-black" />
              </label>
            ))}
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input name="isDefault" type="checkbox" className="accent-black" />
              Set as default shipping address
            </label>
            <button disabled={addAddress.isPending} className="bg-black px-5 py-3 text-sm font-bold text-white disabled:opacity-60 sm:col-span-2">
              {addAddress.isPending ? "Saving..." : "Save address"}
            </button>
            {message && <p role="status" className="text-sm text-gray-700 sm:col-span-2">{message}</p>}
          </form>
        </section>
      </section>
    </main>
  );
}
