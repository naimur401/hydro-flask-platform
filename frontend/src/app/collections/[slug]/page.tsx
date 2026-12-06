"use client";

import { useParams } from "next/navigation";
import ShopPage from "../../shop/page";

export default function CollectionPage() {
  const params = useParams<{ slug: string }>();
  return <ShopPage key={params.slug} collectionSlug={params.slug} />;
}
