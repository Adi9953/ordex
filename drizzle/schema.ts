import { pgTable, varchar, timestamp, text, integer, uniqueIndex, index, foreignKey, boolean, doublePrecision, jsonb, primaryKey, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const addressType = pgEnum("AddressType", ['SHIPPING', 'BILLING', 'BOTH'])
export const auditAction = pgEnum("AuditAction", ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'ORDER_PLACED', 'ORDER_UPDATED', 'SETTINGS_CHANGED'])
export const collectionStatus = pgEnum("CollectionStatus", ['DRAFT', 'ACTIVE', 'ARCHIVED'])
export const couponType = pgEnum("CouponType", ['PERCENTAGE', 'FIXED_AMOUNT', 'FREE_SHIPPING'])
export const inventoryChangeReason = pgEnum("InventoryChangeReason", ['PURCHASE', 'RETURN', 'ADJUSTMENT', 'RESTOCK', 'DAMAGE', 'RESERVED'])
export const inventoryStatus = pgEnum("InventoryStatus", ['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'])
export const mediaType = pgEnum("MediaType", ['IMAGE', 'VIDEO', 'DOCUMENT'])
export const orderStatus = pgEnum("OrderStatus", ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED'])
export const paymentMethod = pgEnum("PaymentMethod", ['COD', 'UPI', 'CARD', 'NET_BANKING', 'WALLET'])
export const paymentStatus = pgEnum("PaymentStatus", ['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'])
export const productStatus = pgEnum("ProductStatus", ['DRAFT', 'ACTIVE', 'ARCHIVED'])
export const shippingStatus = pgEnum("ShippingStatus", ['PENDING', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'RETURNED'])
export const userRole = pgEnum("UserRole", ['ADMIN', 'USER'])


export const prismaMigrations = pgTable("_prisma_migrations", {
	id: varchar({ length: 36 }).primaryKey().notNull(),
	checksum: varchar({ length: 64 }).notNull(),
	finishedAt: timestamp("finished_at", { withTimezone: true, mode: 'string' }),
	migrationName: varchar("migration_name", { length: 255 }).notNull(),
	logs: text(),
	rolledBackAt: timestamp("rolled_back_at", { withTimezone: true, mode: 'string' }),
	startedAt: timestamp("started_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	appliedStepsCount: integer("applied_steps_count").default(0).notNull(),
});

export const session = pgTable("session", {
	id: text().primaryKey().notNull(),
	expiresAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	token: text().notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	ipAddress: text(),
	userAgent: text(),
	userId: text().notNull(),
	impersonatedBy: text(),
}, (table) => [
	uniqueIndex("session_token_key").using("btree", table.token.asc().nullsLast().op("text_ops")),
	index("session_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_userId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const verification = pgTable("verification", {
	id: text().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("verification_identifier_idx").using("btree", table.identifier.asc().nullsLast().op("text_ops")),
]);

export const account = pgTable("account", {
	id: text().primaryKey().notNull(),
	accountId: text().notNull(),
	providerId: text().notNull(),
	userId: text().notNull(),
	accessToken: text(),
	refreshToken: text(),
	idToken: text(),
	accessTokenExpiresAt: timestamp({ precision: 3, mode: 'string' }),
	refreshTokenExpiresAt: timestamp({ precision: 3, mode: 'string' }),
	scope: text(),
	password: text(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("account_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_userId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const brand = pgTable("brand", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	description: text(),
	logo: text(),
	website: text(),
	isActive: boolean().default(true).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("brand_slug_idx").using("btree", table.slug.asc().nullsLast().op("text_ops")),
	uniqueIndex("brand_slug_key").using("btree", table.slug.asc().nullsLast().op("text_ops")),
]);

export const tag = pgTable("tag", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	description: text(),
	color: text(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("tag_slug_idx").using("btree", table.slug.asc().nullsLast().op("text_ops")),
	uniqueIndex("tag_slug_key").using("btree", table.slug.asc().nullsLast().op("text_ops")),
]);

export const categoryEntity = pgTable("category_entity", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	description: text(),
	image: text(),
	sortOrder: integer().default(0).notNull(),
	isActive: boolean().default(true).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	parentId: text(),
}, (table) => [
	index("category_entity_parentId_idx").using("btree", table.parentId.asc().nullsLast().op("text_ops")),
	index("category_entity_slug_idx").using("btree", table.slug.asc().nullsLast().op("text_ops")),
	uniqueIndex("category_entity_slug_key").using("btree", table.slug.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.parentId],
			foreignColumns: [table.id],
			name: "category_entity_parentId_fkey"
		}).onUpdate("cascade").onDelete("set null"),
]);

export const productVariant = pgTable("product_variant", {
	id: text().primaryKey().notNull(),
	size: text().notNull(),
	color: text().notNull(),
	colorHex: text(),
	sku: text().notNull(),
	price: integer(),
	stock: integer().default(0).notNull(),
	isActive: boolean().default(true).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	productId: text().notNull(),
}, (table) => [
	index("product_variant_productId_idx").using("btree", table.productId.asc().nullsLast().op("text_ops")),
	uniqueIndex("product_variant_productId_size_color_key").using("btree", table.productId.asc().nullsLast().op("text_ops"), table.size.asc().nullsLast().op("text_ops"), table.color.asc().nullsLast().op("text_ops")),
	uniqueIndex("product_variant_sku_key").using("btree", table.sku.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.productId],
			foreignColumns: [product.id],
			name: "product_variant_productId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const media = pgTable("media", {
	id: text().primaryKey().notNull(),
	url: text().notNull(),
	alt: text(),
	type: mediaType().default('IMAGE').notNull(),
	mimeType: text(),
	fileSize: integer(),
	width: integer(),
	height: integer(),
	isPrimary: boolean().default(false).notNull(),
	sortOrder: integer().default(0).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	productId: text(),
}, (table) => [
	index("media_productId_idx").using("btree", table.productId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.productId],
			foreignColumns: [product.id],
			name: "media_productId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const collection = pgTable("collection", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	description: text(),
	image: text(),
	status: collectionStatus().default('DRAFT').notNull(),
	isFeatured: boolean().default(false).notNull(),
	sortOrder: integer().default(0).notNull(),
	publishedAt: timestamp({ precision: 3, mode: 'string' }),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("collection_slug_idx").using("btree", table.slug.asc().nullsLast().op("text_ops")),
	uniqueIndex("collection_slug_key").using("btree", table.slug.asc().nullsLast().op("text_ops")),
]);

export const product = pgTable("product", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	description: text().notNull(),
	longDescription: text(),
	material: text(),
	careInstructions: text().array(),
	basePrice: integer().notNull(),
	compareAtPrice: integer(),
	costPrice: integer(),
	currency: text().default('INR').notNull(),
	sku: text().notNull(),
	barcode: text(),
	weight: doublePrecision(),
	isNew: boolean().default(false).notNull(),
	isBestseller: boolean().default(false).notNull(),
	isFeatured: boolean().default(false).notNull(),
	status: productStatus().default('DRAFT').notNull(),
	rating: doublePrecision().default(0).notNull(),
	reviewCount: integer().default(0).notNull(),
	metaTitle: text(),
	metaDescription: text(),
	metaKeywords: text().array(),
	publishedAt: timestamp({ precision: 3, mode: 'string' }),
	deletedAt: timestamp({ precision: 3, mode: 'string' }),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	categoryId: text(),
	brandId: text(),
}, (table) => [
	index("product_brandId_idx").using("btree", table.brandId.asc().nullsLast().op("text_ops")),
	index("product_categoryId_idx").using("btree", table.categoryId.asc().nullsLast().op("text_ops")),
	index("product_createdAt_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	uniqueIndex("product_sku_key").using("btree", table.sku.asc().nullsLast().op("text_ops")),
	index("product_slug_idx").using("btree", table.slug.asc().nullsLast().op("text_ops")),
	uniqueIndex("product_slug_key").using("btree", table.slug.asc().nullsLast().op("text_ops")),
	index("product_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.categoryId],
			foreignColumns: [categoryEntity.id],
			name: "product_categoryId_fkey"
		}).onUpdate("cascade").onDelete("set null"),
	foreignKey({
			columns: [table.brandId],
			foreignColumns: [brand.id],
			name: "product_brandId_fkey"
		}).onUpdate("cascade").onDelete("set null"),
]);

export const cart = pgTable("cart", {
	id: text().primaryKey().notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	customerId: text().notNull(),
}, (table) => [
	uniqueIndex("cart_customerId_key").using("btree", table.customerId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.customerId],
			foreignColumns: [customer.id],
			name: "cart_customerId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const cartItem = pgTable("cart_item", {
	id: text().primaryKey().notNull(),
	quantity: integer().default(1).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	cartId: text().notNull(),
	productId: text().notNull(),
	variantId: text().notNull(),
}, (table) => [
	index("cart_item_cartId_idx").using("btree", table.cartId.asc().nullsLast().op("text_ops")),
	uniqueIndex("cart_item_cartId_variantId_key").using("btree", table.cartId.asc().nullsLast().op("text_ops"), table.variantId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.cartId],
			foreignColumns: [cart.id],
			name: "cart_item_cartId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.productId],
			foreignColumns: [product.id],
			name: "cart_item_productId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.variantId],
			foreignColumns: [productVariant.id],
			name: "cart_item_variantId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const order = pgTable("order", {
	id: text().primaryKey().notNull(),
	orderNumber: text().notNull(),
	status: orderStatus().default('PENDING').notNull(),
	subtotal: integer().notNull(),
	shippingCost: integer().default(0).notNull(),
	taxAmount: integer().default(0).notNull(),
	discountAmount: integer().default(0).notNull(),
	totalAmount: integer().notNull(),
	currency: text().default('INR').notNull(),
	notes: text(),
	adminNotes: text(),
	paymentStatus: paymentStatus().default('PENDING').notNull(),
	paymentMethod: paymentMethod(),
	paymentId: text(),
	paidAt: timestamp({ precision: 3, mode: 'string' }),
	confirmedAt: timestamp({ precision: 3, mode: 'string' }),
	shippedAt: timestamp({ precision: 3, mode: 'string' }),
	deliveredAt: timestamp({ precision: 3, mode: 'string' }),
	cancelledAt: timestamp({ precision: 3, mode: 'string' }),
	deletedAt: timestamp({ precision: 3, mode: 'string' }),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	customerId: text().notNull(),
	shippingAddressId: text().notNull(),
	billingAddressId: text(),
	couponId: text(),
}, (table) => [
	index("order_createdAt_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("order_customerId_idx").using("btree", table.customerId.asc().nullsLast().op("text_ops")),
	index("order_orderNumber_idx").using("btree", table.orderNumber.asc().nullsLast().op("text_ops")),
	uniqueIndex("order_orderNumber_key").using("btree", table.orderNumber.asc().nullsLast().op("text_ops")),
	index("order_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.customerId],
			foreignColumns: [customer.id],
			name: "order_customerId_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
	foreignKey({
			columns: [table.shippingAddressId],
			foreignColumns: [address.id],
			name: "order_shippingAddressId_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
	foreignKey({
			columns: [table.billingAddressId],
			foreignColumns: [address.id],
			name: "order_billingAddressId_fkey"
		}).onUpdate("cascade").onDelete("set null"),
	foreignKey({
			columns: [table.couponId],
			foreignColumns: [coupon.id],
			name: "order_couponId_fkey"
		}).onUpdate("cascade").onDelete("set null"),
]);

export const orderItem = pgTable("order_item", {
	id: text().primaryKey().notNull(),
	quantity: integer().notNull(),
	unitPrice: integer().notNull(),
	totalPrice: integer().notNull(),
	size: text().notNull(),
	color: text().notNull(),
	productName: text().notNull(),
	sku: text().notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	orderId: text().notNull(),
	productId: text().notNull(),
	variantId: text().notNull(),
}, (table) => [
	index("order_item_orderId_idx").using("btree", table.orderId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [order.id],
			name: "order_item_orderId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.productId],
			foreignColumns: [product.id],
			name: "order_item_productId_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
	foreignKey({
			columns: [table.variantId],
			foreignColumns: [productVariant.id],
			name: "order_item_variantId_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
]);

export const shipping = pgTable("shipping", {
	id: text().primaryKey().notNull(),
	trackingNumber: text(),
	carrier: text(),
	status: shippingStatus().default('PENDING').notNull(),
	estimatedDelivery: timestamp({ precision: 3, mode: 'string' }),
	shippedAt: timestamp({ precision: 3, mode: 'string' }),
	deliveredAt: timestamp({ precision: 3, mode: 'string' }),
	weight: doublePrecision(),
	notes: text(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	orderId: text().notNull(),
}, (table) => [
	uniqueIndex("shipping_orderId_key").using("btree", table.orderId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [order.id],
			name: "shipping_orderId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const inventory = pgTable("inventory", {
	id: text().primaryKey().notNull(),
	quantity: integer().default(0).notNull(),
	reservedQuantity: integer().default(0).notNull(),
	lowStockThreshold: integer().default(10).notNull(),
	warehouseLocation: text(),
	status: inventoryStatus().default('IN_STOCK').notNull(),
	lastRestockDate: timestamp({ precision: 3, mode: 'string' }),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	variantId: text().notNull(),
}, (table) => [
	uniqueIndex("inventory_variantId_key").using("btree", table.variantId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.variantId],
			foreignColumns: [productVariant.id],
			name: "inventory_variantId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const customer = pgTable("customer", {
	id: text().primaryKey().notNull(),
	phone: text(),
	dateOfBirth: timestamp({ precision: 3, mode: 'string' }),
	gender: text(),
	preferences: jsonb(),
	notes: text(),
	loyaltyPoints: integer().default(0).notNull(),
	isActive: boolean().default(true).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	userId: text().notNull(),
}, (table) => [
	index("customer_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	uniqueIndex("customer_userId_key").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "customer_userId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const address = pgTable("address", {
	id: text().primaryKey().notNull(),
	label: text(),
	firstName: text().notNull(),
	lastName: text().notNull(),
	phone: text().notNull(),
	street: text().notNull(),
	apartment: text(),
	city: text().notNull(),
	state: text().notNull(),
	pincode: text().notNull(),
	country: text().default('India').notNull(),
	type: addressType().default('BOTH').notNull(),
	isDefault: boolean().default(false).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	customerId: text().notNull(),
}, (table) => [
	index("address_customerId_idx").using("btree", table.customerId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.customerId],
			foreignColumns: [customer.id],
			name: "address_customerId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const wishlist = pgTable("wishlist", {
	id: text().primaryKey().notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	customerId: text().notNull(),
	productId: text().notNull(),
}, (table) => [
	index("wishlist_customerId_idx").using("btree", table.customerId.asc().nullsLast().op("text_ops")),
	uniqueIndex("wishlist_customerId_productId_key").using("btree", table.customerId.asc().nullsLast().op("text_ops"), table.productId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.customerId],
			foreignColumns: [customer.id],
			name: "wishlist_customerId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.productId],
			foreignColumns: [product.id],
			name: "wishlist_productId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const auditLog = pgTable("audit_log", {
	id: text().primaryKey().notNull(),
	action: auditAction().notNull(),
	entityType: text().notNull(),
	entityId: text(),
	description: text().notNull(),
	metadata: jsonb(),
	ipAddress: text(),
	userAgent: text(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	performedBy: text(),
}, (table) => [
	index("audit_log_action_idx").using("btree", table.action.asc().nullsLast().op("enum_ops")),
	index("audit_log_createdAt_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("audit_log_entityType_entityId_idx").using("btree", table.entityType.asc().nullsLast().op("text_ops"), table.entityId.asc().nullsLast().op("text_ops")),
	index("audit_log_performedBy_idx").using("btree", table.performedBy.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.performedBy],
			foreignColumns: [user.id],
			name: "audit_log_performedBy_fkey"
		}).onUpdate("cascade").onDelete("set null"),
]);

export const inventoryLog = pgTable("inventory_log", {
	id: text().primaryKey().notNull(),
	quantityChange: integer().notNull(),
	reason: inventoryChangeReason().notNull(),
	notes: text(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	inventoryId: text().notNull(),
	performedBy: text(),
}, (table) => [
	index("inventory_log_createdAt_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("inventory_log_inventoryId_idx").using("btree", table.inventoryId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.inventoryId],
			foreignColumns: [inventory.id],
			name: "inventory_log_inventoryId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.performedBy],
			foreignColumns: [user.id],
			name: "inventory_log_performedBy_fkey"
		}).onUpdate("cascade").onDelete("set null"),
]);

export const review = pgTable("review", {
	id: text().primaryKey().notNull(),
	rating: integer().notNull(),
	title: text(),
	comment: text(),
	isVerified: boolean().default(false).notNull(),
	isVisible: boolean().default(true).notNull(),
	helpfulCount: integer().default(0).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	productId: text().notNull(),
	customerId: text().notNull(),
}, (table) => [
	index("review_customerId_idx").using("btree", table.customerId.asc().nullsLast().op("text_ops")),
	uniqueIndex("review_productId_customerId_key").using("btree", table.productId.asc().nullsLast().op("text_ops"), table.customerId.asc().nullsLast().op("text_ops")),
	index("review_productId_idx").using("btree", table.productId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.productId],
			foreignColumns: [product.id],
			name: "review_productId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.customerId],
			foreignColumns: [customer.id],
			name: "review_customerId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const coupon = pgTable("coupon", {
	id: text().primaryKey().notNull(),
	code: text().notNull(),
	description: text(),
	type: couponType().notNull(),
	value: integer().notNull(),
	minimumPurchase: integer(),
	maximumDiscount: integer(),
	usageLimit: integer(),
	usedCount: integer().default(0).notNull(),
	perUserLimit: integer().default(1).notNull(),
	isActive: boolean().default(true).notNull(),
	startsAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	expiresAt: timestamp({ precision: 3, mode: 'string' }),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("coupon_code_idx").using("btree", table.code.asc().nullsLast().op("text_ops")),
	uniqueIndex("coupon_code_key").using("btree", table.code.asc().nullsLast().op("text_ops")),
]);

export const user = pgTable("user", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	emailVerified: boolean().default(false).notNull(),
	image: text(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	banExpires: timestamp({ precision: 3, mode: 'string' }),
	banReason: text(),
	banned: boolean().default(false),
	role: userRole().default('USER').notNull(),
}, (table) => [
	uniqueIndex("user_email_key").using("btree", table.email.asc().nullsLast().op("text_ops")),
]);

export const productTag = pgTable("product_tag", {
	productId: text().notNull(),
	tagId: text().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.productId],
			foreignColumns: [product.id],
			name: "product_tag_productId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.tagId],
			foreignColumns: [tag.id],
			name: "product_tag_tagId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	primaryKey({ columns: [table.productId, table.tagId], name: "product_tag_pkey"}),
]);

export const collectionProduct = pgTable("collection_product", {
	collectionId: text().notNull(),
	productId: text().notNull(),
	sortOrder: integer().default(0).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.collectionId],
			foreignColumns: [collection.id],
			name: "collection_product_collectionId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.productId],
			foreignColumns: [product.id],
			name: "collection_product_productId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	primaryKey({ columns: [table.collectionId, table.productId], name: "collection_product_pkey"}),
]);
