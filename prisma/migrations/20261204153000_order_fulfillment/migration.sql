ALTER TABLE "Order"
ADD COLUMN "shippingName" TEXT,
ADD COLUMN "shippingPhone" TEXT,
ADD COLUMN "shippingAddress1" TEXT,
ADD COLUMN "shippingAddress2" TEXT,
ADD COLUMN "shippingCity" TEXT,
ADD COLUMN "shippingRegion" TEXT,
ADD COLUMN "shippingPostalCode" TEXT,
ADD COLUMN "shippingCountry" TEXT,
ADD COLUMN "trackingCarrier" TEXT,
ADD COLUMN "trackingNumber" TEXT,
ADD COLUMN "shippedAt" TIMESTAMP(3),
ADD COLUMN "deliveredAt" TIMESTAMP(3);
