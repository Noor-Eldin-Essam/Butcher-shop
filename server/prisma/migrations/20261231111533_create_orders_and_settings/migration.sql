-- CreateEnum
CREATE TYPE "order_status" AS ENUM ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled');

-- CreateEnum
CREATE TYPE "payment_method" AS ENUM ('cash', 'transfer');

-- AlterTable
ALTER TABLE "stock_movements" ADD COLUMN     "order_id" INTEGER;

-- CreateTable
CREATE TABLE "orders" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "request_id" UUID NOT NULL,
    "status" "order_status" NOT NULL DEFAULT 'pending',
    "contact_name" TEXT NOT NULL,
    "contact_phone" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "notes" TEXT,
    "payment_method" "payment_method" NOT NULL,
    "paid_at" TIMESTAMPTZ(3),
    "delivery_fee" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" SERIAL NOT NULL,
    "order_id" INTEGER NOT NULL,
    "product_id" INTEGER NOT NULL,
    "category_name_ar" TEXT NOT NULL,
    "category_name_en" TEXT NOT NULL,
    "variant_name_ar" TEXT NOT NULL,
    "variant_name_en" TEXT NOT NULL,
    "price_per_kg" INTEGER NOT NULL,
    "requested_grams" INTEGER NOT NULL,
    "actual_grams" INTEGER,
    "line_total" INTEGER NOT NULL,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shop_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "accepting_orders" BOOLEAN NOT NULL DEFAULT false,
    "delivery_fee" INTEGER,
    "delivery_area_ar" TEXT,
    "delivery_area_en" TEXT,
    "contact_phone" TEXT,
    "transfer_account" TEXT,
    "transfer_name" TEXT,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shop_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "orders_user_id_id_idx" ON "orders"("user_id", "id");

-- CreateIndex
CREATE INDEX "orders_status_id_idx" ON "orders"("status", "id");

-- CreateIndex
CREATE UNIQUE INDEX "orders_user_id_request_id_key" ON "orders"("user_id", "request_id");

-- CreateIndex
CREATE INDEX "order_items_product_id_idx" ON "order_items"("product_id");

-- CreateIndex
CREATE UNIQUE INDEX "order_items_order_id_product_id_key" ON "order_items"("order_id", "product_id");

-- CreateIndex
CREATE INDEX "stock_movements_order_id_idx" ON "stock_movements"("order_id");

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Written by hand: amounts that can never be right, whatever the code does
ALTER TABLE "orders" ADD CONSTRAINT "orders_delivery_fee_check" CHECK ("delivery_fee" >= 0);
ALTER TABLE "orders" ADD CONSTRAINT "orders_total_check" CHECK ("total" >= "delivery_fee");
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_price_per_kg_check" CHECK ("price_per_kg" > 0);
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_requested_grams_check" CHECK ("requested_grams" >= 250 AND "requested_grams" % 250 = 0);
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_actual_grams_check" CHECK ("actual_grams" > 0);
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_line_total_check" CHECK ("line_total" >= 0);

-- Written by hand: the settings are one row, and orders cannot be accepted before a customer can be told
-- what delivery costs and whom to call
ALTER TABLE "shop_settings" ADD CONSTRAINT "shop_settings_one_row_check" CHECK ("id" = 1);
ALTER TABLE "shop_settings" ADD CONSTRAINT "shop_settings_delivery_fee_check" CHECK ("delivery_fee" >= 0);
ALTER TABLE "shop_settings" ADD CONSTRAINT "shop_settings_accepting_orders_check"
  CHECK (NOT "accepting_orders" OR ("delivery_fee" IS NOT NULL AND "contact_phone" IS NOT NULL));
INSERT INTO "shop_settings" ("id") VALUES (1);
