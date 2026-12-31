-- A product has a list of images instead of one. The one it has becomes the first.
ALTER TABLE "products" RENAME COLUMN "image_url" TO "image_urls";
ALTER TABLE "products"
    ALTER COLUMN "image_urls" TYPE TEXT[] USING CASE WHEN "image_urls" IS NULL THEN '{}' ELSE ARRAY["image_urls"] END,
    ALTER COLUMN "image_urls" SET DEFAULT ARRAY[]::TEXT[],
    ALTER COLUMN "image_urls" SET NOT NULL;
