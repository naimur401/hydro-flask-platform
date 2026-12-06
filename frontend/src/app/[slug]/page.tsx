"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

const pages: Record<string, { title: string; intro: string; sections: [string, string][] }> = {
  warranty: {
    title: "Warranty",
    intro: "Hydro Flask stands behind the quality and performance of every product.",
    sections: [
      ["Lifetime warranty", "If your Hydro Flask product fails under normal use, contact our support team with proof of purchase."],
      ["How to request help", "Prepare your order number, purchase date and clear photos of the issue before starting a claim."],
    ],
  },
  shipping: {
    title: "Shipping & Returns",
    intro: "Free standard shipping is available on qualifying orders of $49 or more.",
    sections: [
      ["Returns", "Unused products in their original packaging may be returned within 30 days of delivery."],
      ["Order changes", "Contact us promptly if you need to change or cancel an order before it ships."],
    ],
  },
  "gift-cards": {
    title: "Gift Cards",
    intro: "Give the recipient the freedom to choose their favorite bottle, tumbler or accessory.",
    sections: [
      ["Digital delivery", "Gift cards are added to the order and can be applied at checkout."],
      ["Redeeming", "Enter the gift card code in the checkout payment section."],
    ],
  },
  about: {
    title: "Our Story",
    intro: "Hydro Flask makes durable, reusable hydration products for everyday adventures.",
    sections: [
      ["Built for the outdoors", "Our community inspires practical, dependable and reusable gear."],
      ["Less waste", "We believe the best bottle is the one you use for years."],
    ],
  },
  "brand-values": {
    title: "Brand Values",
    intro: "We design with function, durability and environmental responsibility in mind.",
    sections: [
      ["Intentional design", "Every feature should solve a real everyday need."],
      ["Community", "We support access to the outdoors and responsible stewardship."],
    ],
  },
  careers: {
    title: "Careers",
    intro: "Interested in helping people stay hydrated and explore outdoors?",
    sections: [
      ["Join the team", "Contact our team to ask about current opportunities and future openings."],
    ],
  },
  sustainability: {
    title: "Intentional Design",
    intro: "Long-lasting products and responsible materials help reduce single-use waste.",
    sections: [
      ["Built to last", "Durable construction keeps bottles and coolers in use longer."],
      ["Reuse every day", "Small everyday choices can make a measurable difference."],
    ],
  },
  "trade-in": {
    title: "Trade-In Program",
    intro: "Our trade-in program helps retired gear find the next responsible step.",
    sections: [
      ["How it works", "Send us the product details and our team will explain the available options."],
      ["Participation", "Program availability and credit values may vary by location."],
    ],
  },
  terms: {
    title: "Terms",
    intro: "These terms govern use of the Hydro Flask website and purchases.",
    sections: [
      ["Purchases", "Prices and availability may change, and orders are accepted only after confirmation."],
      ["Returns", "Unused merchandise must be returned according to the published returns process."],
    ],
  },
  "privacy-policy": {
    title: "Privacy Policy",
    intro: "We collect and use customer information only as needed to operate and improve this store.",
    sections: [
      ["Account data", "Contact details are used for orders, account access and requested support."],
      ["Choices", "You may request access or removal of information subject to operational and legal requirements."],
    ],
  },
};

export default function InformationPage() {
  const params = useParams<{ slug: string }>();
  const page = pages[params.slug];

  if (!page) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="text-4xl font-black">Page not found</h1>
        <Link href="/" className="mt-6 inline-block rounded-full bg-black px-7 py-3 text-sm font-bold text-white">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-16 md:px-8">
      <nav className="mb-10 text-xs"><Link href="/" className="underline">Home</Link><span className="mx-2 text-gray-400">/</span><span>{page.title}</span></nav>
      <h1 className="text-4xl font-black md:text-5xl">{page.title}</h1>
      <p className="mt-5 max-w-2xl text-lg text-gray-600">{page.intro}</p>
      <div className="mt-12 divide-y border-y border-gray-300">
        {page.sections.map(([title, text]) => (
          <section key={title} className="py-8">
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-600">{text}</p>
          </section>
        ))}
      </div>
      <Link href="/contact" className="mt-10 inline-block rounded-full border border-black px-7 py-3 text-sm font-bold hover:bg-black hover:text-white">Contact Support</Link>
    </div>
  );
}
