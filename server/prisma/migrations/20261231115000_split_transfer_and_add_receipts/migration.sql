-- Written by hand, to move what is there: "transfer" becomes InstaPay or a wallet, by what the shop's account is
ALTER TABLE "shop_settings"
  ADD COLUMN "instapay_account" TEXT,
  ADD COLUMN "instapay_name" TEXT,
  ADD COLUMN "wallet_number" TEXT,
  ADD COLUMN "wallet_name" TEXT;

UPDATE "shop_settings" SET "wallet_number" = "transfer_account", "wallet_name" = "transfer_name"
  WHERE "transfer_account" ~ '^01[0-9]{9}$';
UPDATE "shop_settings" SET "instapay_account" = "transfer_account", "instapay_name" = "transfer_name"
  WHERE "wallet_number" IS NULL;

ALTER TABLE "orders" ALTER COLUMN "payment_method" TYPE TEXT;
UPDATE "orders" SET "payment_method" =
  CASE WHEN EXISTS (SELECT 1 FROM "shop_settings" WHERE "wallet_number" IS NOT NULL) THEN 'wallet' ELSE 'instapay' END
  WHERE "payment_method" = 'transfer';
DROP TYPE "payment_method";
CREATE TYPE "payment_method" AS ENUM ('cash', 'instapay', 'wallet');
ALTER TABLE "orders" ALTER COLUMN "payment_method" TYPE "payment_method" USING "payment_method"::"payment_method";

ALTER TABLE "shop_settings" DROP COLUMN "transfer_account", DROP COLUMN "transfer_name";

ALTER TABLE "orders" ADD COLUMN "receipt_file" TEXT, ADD COLUMN "receipt_at" TIMESTAMPTZ(3);
ALTER TABLE "orders" ADD CONSTRAINT "orders_receipt_check" CHECK (("receipt_file" IS NULL) = ("receipt_at" IS NULL));
