"use client";

import { useState } from "react";
import Link from "next/link";

export default function StoreLocatorPage() {
  const [location, setLocation] = useState("");
  const [searchedLocation, setSearchedLocation] = useState("");

  function searchStores(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchedLocation(location.trim());
  }

  const mapsUrl = searchedLocation
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Hydro Flask retailers near ${searchedLocation}`)}`
    : "";

  return (
    <main className="mx-auto max-w-3xl px-5 py-16 md:py-24">
      <nav className="mb-10 text-xs">
        <Link href="/" className="underline">Home</Link>
        <span className="mx-2 text-gray-400">/</span>
        <span>Find a Store</span>
      </nav>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">Retailer search</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight md:text-5xl">Find a store near you</h1>
      <p className="mt-5 max-w-2xl text-sm leading-6 text-gray-600">
        Enter a city, state, or ZIP code to search Google Maps for nearby Hydro Flask retailers. This demo does not maintain a verified store directory.
      </p>
      <form onSubmit={searchStores} className="mt-8 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="store-location" className="sr-only">City, state, or ZIP code</label>
        <input
          id="store-location"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          required
          minLength={2}
          placeholder="City, state, or ZIP code"
          className="min-w-0 flex-1 border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
        />
        <button type="submit" className="rounded-full bg-black px-7 py-3 text-sm font-bold text-white hover:bg-gray-800">
          Search
        </button>
      </form>
      {mapsUrl && (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-block border-b border-black pb-1 text-sm font-bold"
        >
          View retailer search results on Google Maps
        </a>
      )}
    </main>
  );
}
