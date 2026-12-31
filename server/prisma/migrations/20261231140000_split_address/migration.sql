-- The address in parts. Orders from before have all of it in one text, which moves to the street as it is.
ALTER TABLE "orders" RENAME COLUMN "address" TO "street";
ALTER TABLE "orders"
    ADD COLUMN "area" TEXT,
    ADD COLUMN "building" TEXT,
    ADD COLUMN "floor" TEXT,
    ADD COLUMN "apartment" TEXT,
    ADD COLUMN "landmark" TEXT;
