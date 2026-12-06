"use client";

import { useParams } from "next/navigation";
import ShopPage from "../page";

export default function CategoryShopPage() {
  const params = useParams<{ category: string }>();
  const category = params.category;
  const mode = category === "coolers"
    ? "coolers"
    : ["drinkware", "tumblers", "coffee-tea", "food-jars"].includes(category)
      ? "drinkware"
      : "bottles";
  const initialCategory = category === "bottles"
    ? "water-bottles"
    : category === "drinkware"
      ? "drinkware"
      : category;
  return <ShopPage key={category} mode={mode} initialCategory={initialCategory} />;
}
