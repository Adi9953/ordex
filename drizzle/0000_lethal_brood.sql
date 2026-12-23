-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TYPE "public"."AddressType" AS ENUM('SHIPPING', 'BILLING', 'BOTH');--> statement-breakpoint
CREATE TYPE "public"."AuditAction" AS ENUM('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'ORDER_PLACED', 'ORDER_UPDATED', 'SETTINGS_CHANGED');--> statement-breakpoint
CREATE TYPE "public"."CollectionStatus" AS ENUM('DRAFT', 'ACTIVE', 'ARCHIVED');--> statement-breakpoint
CREATE TYPE "public"."CouponType" AS ENUM('PERCENTAGE', 'FIXED_AMOUNT', 'FREE_SHIPPING');--> statement-breakpoint
CREATE TYPE "public"."InventoryChangeReason" AS ENUM('PURCHASE', 'RETURN', 'ADJUSTMENT', 'RESTOCK', 'DAMAGE', 'RESERVED');--> statement-breakpoint
CREATE TYPE "public"."InventoryStatus" AS ENUM('IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK');--> statement-breakpoint
CREATE TYPE "public"."MediaType" AS ENUM('IMAGE', 'VIDEO', 'DOCUMENT');--> statement-breakpoint
CREATE TYPE "public"."OrderStatus" AS ENUM('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED');--> statement-breakpoint
CREATE TYPE "public"."PaymentMethod" AS ENUM('COD', 'UPI', 'CARD', 'NET_BANKING', 'WALLET');--> statement-breakpoint
CREATE TYPE "public"."PaymentStatus" AS ENUM('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED');--> statement-breakpoint
CREATE TYPE "public"."ProductStatus" AS ENUM('DRAFT', 'ACTIVE', 'ARCHIVED');--> statement-breakpoint
CREATE TYPE "public"."ShippingStatus" AS ENUM('PENDING', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'RETURNED');--> statement-breakpoint
CREATE TYPE "public"."UserRole" AS ENUM('ADMIN', 'USER');--> statement-breakpoint
CREATE TABLE "_prisma_migrations" (
	"id" varchar(36) PRIMARY KEY NOT NULL,
	"checksum" varchar(64) NOT NULL,
	"finished_at" timestamp with time zone,
	"migration_name" varchar(255) NOT NULL,
	"logs" text,
	"rolled_back_at" timestamp with time zone,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"applied_steps_count" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expiresAt" timestamp(3) NOT NULL,
	"token" text NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"ipAddress" text,
	"userAgent" text,
	"userId" text NOT NULL,
	"impersonatedBy" text
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expiresAt" timestamp(3) NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"accountId" text NOT NULL,
	"providerId" text NOT NULL,
	"userId" text NOT NULL,
	"accessToken" text,
	"refreshToken" text,
	"idToken" text,
	"accessTokenExpiresAt" timestamp(3),
	"refreshTokenExpiresAt" timestamp(3),
	"scope" text,
	"password" text,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "brand" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"logo" text,
	"website" text,
	"isActive" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tag" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"color" text,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "category_entity" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"image" text,
	"sortOrder" integer DEFAULT 0 NOT NULL,
	"isActive" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"parentId" text
);
--> statement-breakpoint
CREATE TABLE "product_variant" (
	"id" text PRIMARY KEY NOT NULL,
	"size" text NOT NULL,
	"color" text NOT NULL,
	"colorHex" text,
	"sku" text NOT NULL,
	"price" integer,
	"stock" integer DEFAULT 0 NOT NULL,
	"isActive" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"productId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" text PRIMARY KEY NOT NULL,
	"url" text NOT NULL,
	"alt" text,
	"type" "MediaType" DEFAULT 'IMAGE' NOT NULL,
	"mimeType" text,
	"fileSize" integer,
	"width" integer,
	"height" integer,
	"isPrimary" boolean DEFAULT false NOT NULL,
	"sortOrder" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"productId" text
);
--> statement-breakpoint
CREATE TABLE "collection" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"image" text,
	"status" "CollectionStatus" DEFAULT 'DRAFT' NOT NULL,
	"isFeatured" boolean DEFAULT false NOT NULL,
	"sortOrder" integer DEFAULT 0 NOT NULL,
	"publishedAt" timestamp(3),
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text NOT NULL,
	"longDescription" text,
	"material" text,
	"careInstructions" text[],
	"basePrice" integer NOT NULL,
	"compareAtPrice" integer,
	"costPrice" integer,
	"currency" text DEFAULT 'INR' NOT NULL,
	"sku" text NOT NULL,
	"barcode" text,
	"weight" double precision,
	"isNew" boolean DEFAULT false NOT NULL,
	"isBestseller" boolean DEFAULT false NOT NULL,
	"isFeatured" boolean DEFAULT false NOT NULL,
	"status" "ProductStatus" DEFAULT 'DRAFT' NOT NULL,
	"rating" double precision DEFAULT 0 NOT NULL,
	"reviewCount" integer DEFAULT 0 NOT NULL,
	"metaTitle" text,
	"metaDescription" text,
	"metaKeywords" text[],
	"publishedAt" timestamp(3),
	"deletedAt" timestamp(3),
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"categoryId" text,
	"brandId" text
);
--> statement-breakpoint
CREATE TABLE "cart" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"customerId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cart_item" (
	"id" text PRIMARY KEY NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"cartId" text NOT NULL,
	"productId" text NOT NULL,
	"variantId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order" (
	"id" text PRIMARY KEY NOT NULL,
	"orderNumber" text NOT NULL,
	"status" "OrderStatus" DEFAULT 'PENDING' NOT NULL,
	"subtotal" integer NOT NULL,
	"shippingCost" integer DEFAULT 0 NOT NULL,
	"taxAmount" integer DEFAULT 0 NOT NULL,
	"discountAmount" integer DEFAULT 0 NOT NULL,
	"totalAmount" integer NOT NULL,
	"currency" text DEFAULT 'INR' NOT NULL,
	"notes" text,
	"adminNotes" text,
	"paymentStatus" "PaymentStatus" DEFAULT 'PENDING' NOT NULL,
	"paymentMethod" "PaymentMethod",
	"paymentId" text,
	"paidAt" timestamp(3),
	"confirmedAt" timestamp(3),
	"shippedAt" timestamp(3),
	"deliveredAt" timestamp(3),
	"cancelledAt" timestamp(3),
	"deletedAt" timestamp(3),
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"customerId" text NOT NULL,
	"shippingAddressId" text NOT NULL,
	"billingAddressId" text,
	"couponId" text
);
--> statement-breakpoint
CREATE TABLE "order_item" (
	"id" text PRIMARY KEY NOT NULL,
	"quantity" integer NOT NULL,
	"unitPrice" integer NOT NULL,
	"totalPrice" integer NOT NULL,
	"size" text NOT NULL,
	"color" text NOT NULL,
	"productName" text NOT NULL,
	"sku" text NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"orderId" text NOT NULL,
	"productId" text NOT NULL,
	"variantId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipping" (
	"id" text PRIMARY KEY NOT NULL,
	"trackingNumber" text,
	"carrier" text,
	"status" "ShippingStatus" DEFAULT 'PENDING' NOT NULL,
	"estimatedDelivery" timestamp(3),
	"shippedAt" timestamp(3),
	"deliveredAt" timestamp(3),
	"weight" double precision,
	"notes" text,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"orderId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inventory" (
	"id" text PRIMARY KEY NOT NULL,
	"quantity" integer DEFAULT 0 NOT NULL,
	"reservedQuantity" integer DEFAULT 0 NOT NULL,
	"lowStockThreshold" integer DEFAULT 10 NOT NULL,
	"warehouseLocation" text,
	"status" "InventoryStatus" DEFAULT 'IN_STOCK' NOT NULL,
	"lastRestockDate" timestamp(3),
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"variantId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer" (
	"id" text PRIMARY KEY NOT NULL,
	"phone" text,
	"dateOfBirth" timestamp(3),
	"gender" text,
	"preferences" jsonb,
	"notes" text,
	"loyaltyPoints" integer DEFAULT 0 NOT NULL,
	"isActive" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"userId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "address" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"firstName" text NOT NULL,
	"lastName" text NOT NULL,
	"phone" text NOT NULL,
	"street" text NOT NULL,
	"apartment" text,
	"city" text NOT NULL,
	"state" text NOT NULL,
	"pincode" text NOT NULL,
	"country" text DEFAULT 'India' NOT NULL,
	"type" "AddressType" DEFAULT 'BOTH' NOT NULL,
	"isDefault" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"customerId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "wishlist" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"customerId" text NOT NULL,
	"productId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" text PRIMARY KEY NOT NULL,
	"action" "AuditAction" NOT NULL,
	"entityType" text NOT NULL,
	"entityId" text,
	"description" text NOT NULL,
	"metadata" jsonb,
	"ipAddress" text,
	"userAgent" text,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"performedBy" text
);
--> statement-breakpoint
CREATE TABLE "inventory_log" (
	"id" text PRIMARY KEY NOT NULL,
	"quantityChange" integer NOT NULL,
	"reason" "InventoryChangeReason" NOT NULL,
	"notes" text,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"inventoryId" text NOT NULL,
	"performedBy" text
);
--> statement-breakpoint
CREATE TABLE "review" (
	"id" text PRIMARY KEY NOT NULL,
	"rating" integer NOT NULL,
	"title" text,
	"comment" text,
	"isVerified" boolean DEFAULT false NOT NULL,
	"isVisible" boolean DEFAULT true NOT NULL,
	"helpfulCount" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"productId" text NOT NULL,
	"customerId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "coupon" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"description" text,
	"type" "CouponType" NOT NULL,
	"value" integer NOT NULL,
	"minimumPurchase" integer,
	"maximumDiscount" integer,
	"usageLimit" integer,
	"usedCount" integer DEFAULT 0 NOT NULL,
	"perUserLimit" integer DEFAULT 1 NOT NULL,
	"isActive" boolean DEFAULT true NOT NULL,
	"startsAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"expiresAt" timestamp(3),
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"emailVerified" boolean DEFAULT false NOT NULL,
	"image" text,
	"createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp(3) NOT NULL,
	"banExpires" timestamp(3),
	"banReason" text,
	"banned" boolean DEFAULT false,
	"role" "UserRole" DEFAULT 'USER' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_tag" (
	"productId" text NOT NULL,
	"tagId" text NOT NULL,
	CONSTRAINT "product_tag_pkey" PRIMARY KEY("productId","tagId")
);
--> statement-breakpoint
CREATE TABLE "collection_product" (
	"collectionId" text NOT NULL,
	"productId" text NOT NULL,
	"sortOrder" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "collection_product_pkey" PRIMARY KEY("collectionId","productId")
);
--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "category_entity" ADD CONSTRAINT "category_entity_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "public"."category_entity"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "product_variant" ADD CONSTRAINT "product_variant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "product" ADD CONSTRAINT "product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."category_entity"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "product" ADD CONSTRAINT "product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "public"."brand"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "cart" ADD CONSTRAINT "cart_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "public"."cart"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "public"."product_variant"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customer"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_shippingAddressId_fkey" FOREIGN KEY ("shippingAddressId") REFERENCES "public"."address"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_billingAddressId_fkey" FOREIGN KEY ("billingAddressId") REFERENCES "public"."address"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "public"."coupon"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "public"."order"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."product"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "public"."product_variant"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "shipping" ADD CONSTRAINT "shipping_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "public"."order"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "public"."product_variant"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "customer" ADD CONSTRAINT "customer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "address" ADD CONSTRAINT "address_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "wishlist" ADD CONSTRAINT "wishlist_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "wishlist" ADD CONSTRAINT "wishlist_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_performedBy_fkey" FOREIGN KEY ("performedBy") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "inventory_log" ADD CONSTRAINT "inventory_log_inventoryId_fkey" FOREIGN KEY ("inventoryId") REFERENCES "public"."inventory"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "inventory_log" ADD CONSTRAINT "inventory_log_performedBy_fkey" FOREIGN KEY ("performedBy") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "review" ADD CONSTRAINT "review_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "review" ADD CONSTRAINT "review_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "product_tag" ADD CONSTRAINT "product_tag_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "product_tag" ADD CONSTRAINT "product_tag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "public"."tag"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "collection_product" ADD CONSTRAINT "collection_product_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "public"."collection"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "collection_product" ADD CONSTRAINT "collection_product_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE UNIQUE INDEX "session_token_key" ON "session" USING btree ("token" text_ops);--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" USING btree ("userId" text_ops);--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier" text_ops);--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" USING btree ("userId" text_ops);--> statement-breakpoint
CREATE INDEX "brand_slug_idx" ON "brand" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "brand_slug_key" ON "brand" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE INDEX "tag_slug_idx" ON "tag" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "tag_slug_key" ON "tag" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE INDEX "category_entity_parentId_idx" ON "category_entity" USING btree ("parentId" text_ops);--> statement-breakpoint
CREATE INDEX "category_entity_slug_idx" ON "category_entity" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "category_entity_slug_key" ON "category_entity" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE INDEX "product_variant_productId_idx" ON "product_variant" USING btree ("productId" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "product_variant_productId_size_color_key" ON "product_variant" USING btree ("productId" text_ops,"size" text_ops,"color" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "product_variant_sku_key" ON "product_variant" USING btree ("sku" text_ops);--> statement-breakpoint
CREATE INDEX "media_productId_idx" ON "media" USING btree ("productId" text_ops);--> statement-breakpoint
CREATE INDEX "collection_slug_idx" ON "collection" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "collection_slug_key" ON "collection" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE INDEX "product_brandId_idx" ON "product" USING btree ("brandId" text_ops);--> statement-breakpoint
CREATE INDEX "product_categoryId_idx" ON "product" USING btree ("categoryId" text_ops);--> statement-breakpoint
CREATE INDEX "product_createdAt_idx" ON "product" USING btree ("createdAt" timestamp_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "product_sku_key" ON "product" USING btree ("sku" text_ops);--> statement-breakpoint
CREATE INDEX "product_slug_idx" ON "product" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "product_slug_key" ON "product" USING btree ("slug" text_ops);--> statement-breakpoint
CREATE INDEX "product_status_idx" ON "product" USING btree ("status" enum_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "cart_customerId_key" ON "cart" USING btree ("customerId" text_ops);--> statement-breakpoint
CREATE INDEX "cart_item_cartId_idx" ON "cart_item" USING btree ("cartId" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "cart_item_cartId_variantId_key" ON "cart_item" USING btree ("cartId" text_ops,"variantId" text_ops);--> statement-breakpoint
CREATE INDEX "order_createdAt_idx" ON "order" USING btree ("createdAt" timestamp_ops);--> statement-breakpoint
CREATE INDEX "order_customerId_idx" ON "order" USING btree ("customerId" text_ops);--> statement-breakpoint
CREATE INDEX "order_orderNumber_idx" ON "order" USING btree ("orderNumber" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "order_orderNumber_key" ON "order" USING btree ("orderNumber" text_ops);--> statement-breakpoint
CREATE INDEX "order_status_idx" ON "order" USING btree ("status" enum_ops);--> statement-breakpoint
CREATE INDEX "order_item_orderId_idx" ON "order_item" USING btree ("orderId" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "shipping_orderId_key" ON "shipping" USING btree ("orderId" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "inventory_variantId_key" ON "inventory" USING btree ("variantId" text_ops);--> statement-breakpoint
CREATE INDEX "customer_userId_idx" ON "customer" USING btree ("userId" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "customer_userId_key" ON "customer" USING btree ("userId" text_ops);--> statement-breakpoint
CREATE INDEX "address_customerId_idx" ON "address" USING btree ("customerId" text_ops);--> statement-breakpoint
CREATE INDEX "wishlist_customerId_idx" ON "wishlist" USING btree ("customerId" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "wishlist_customerId_productId_key" ON "wishlist" USING btree ("customerId" text_ops,"productId" text_ops);--> statement-breakpoint
CREATE INDEX "audit_log_action_idx" ON "audit_log" USING btree ("action" enum_ops);--> statement-breakpoint
CREATE INDEX "audit_log_createdAt_idx" ON "audit_log" USING btree ("createdAt" timestamp_ops);--> statement-breakpoint
CREATE INDEX "audit_log_entityType_entityId_idx" ON "audit_log" USING btree ("entityType" text_ops,"entityId" text_ops);--> statement-breakpoint
CREATE INDEX "audit_log_performedBy_idx" ON "audit_log" USING btree ("performedBy" text_ops);--> statement-breakpoint
CREATE INDEX "inventory_log_createdAt_idx" ON "inventory_log" USING btree ("createdAt" timestamp_ops);--> statement-breakpoint
CREATE INDEX "inventory_log_inventoryId_idx" ON "inventory_log" USING btree ("inventoryId" text_ops);--> statement-breakpoint
CREATE INDEX "review_customerId_idx" ON "review" USING btree ("customerId" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "review_productId_customerId_key" ON "review" USING btree ("productId" text_ops,"customerId" text_ops);--> statement-breakpoint
CREATE INDEX "review_productId_idx" ON "review" USING btree ("productId" text_ops);--> statement-breakpoint
CREATE INDEX "coupon_code_idx" ON "coupon" USING btree ("code" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "coupon_code_key" ON "coupon" USING btree ("code" text_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "user_email_key" ON "user" USING btree ("email" text_ops);
*/