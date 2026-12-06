ALTER TABLE "cart_items"
ADD COLUMN "custom_text" TEXT,
ADD COLUMN "custom_font" TEXT,
ADD COLUMN "custom_placement" TEXT,
ADD COLUMN "custom_price" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "order_items"
ADD COLUMN "custom_text" TEXT,
ADD COLUMN "custom_font" TEXT,
ADD COLUMN "custom_placement" TEXT,
ADD COLUMN "custom_price" INTEGER NOT NULL DEFAULT 0;

DROP INDEX IF EXISTS "cart_items_cart_id_product_id_variant_id_key";

CREATE INDEX "cart_items_cart_id_product_id_variant_id_idx"
ON "cart_items"("cart_id", "product_id", "variant_id");
