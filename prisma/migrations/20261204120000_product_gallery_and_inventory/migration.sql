-- These payment fields exist in the current application schema but were added outside
-- the checked-in historical migrations. Keep fresh installs and baselined databases aligned.
ALTER TABLE "Order"
ADD COLUMN IF NOT EXISTS "paymentProvider" TEXT DEFAULT 'paystack',
ADD COLUMN IF NOT EXISTS "payfastToken" TEXT,
ADD COLUMN IF NOT EXISTS "payfastMp" TEXT,
ADD COLUMN IF NOT EXISTS "payfastResponse" JSONB;

ALTER TABLE "Product"
ADD COLUMN "images" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "stockBySize" JSONB NOT NULL DEFAULT '{}'::jsonb;

UPDATE "Product"
SET "images" = ARRAY["imageUrl"]
WHERE "imageUrl" <> '';

ALTER TABLE "Order"
ADD COLUMN "inventoryDeductedAt" TIMESTAMP(3);

-- Existing paid orders predate inventory tracking and must not decrement new stock on webhook retries.
UPDATE "Order"
SET "inventoryDeductedAt" = COALESCE("paidAt", "createdAt")
WHERE "paid" = true;
