import { relations } from "drizzle-orm/relations";
import { user, session, account, categoryEntity, product, productVariant, media, brand, customer, cart, cartItem, order, address, coupon, orderItem, shipping, inventory, wishlist, auditLog, inventoryLog, review, productTag, tag, collection, collectionProduct } from "./schema";

export const sessionRelations = relations(session, ({one}) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id]
	}),
}));

export const userRelations = relations(user, ({many}) => ({
	sessions: many(session),
	accounts: many(account),
	customers: many(customer),
	auditLogs: many(auditLog),
	inventoryLogs: many(inventoryLog),
}));

export const accountRelations = relations(account, ({one}) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id]
	}),
}));

export const categoryEntityRelations = relations(categoryEntity, ({one, many}) => ({
	categoryEntity: one(categoryEntity, {
		fields: [categoryEntity.parentId],
		references: [categoryEntity.id],
		relationName: "categoryEntity_parentId_categoryEntity_id"
	}),
	categoryEntities: many(categoryEntity, {
		relationName: "categoryEntity_parentId_categoryEntity_id"
	}),
	products: many(product),
}));

export const productVariantRelations = relations(productVariant, ({one, many}) => ({
	product: one(product, {
		fields: [productVariant.productId],
		references: [product.id]
	}),
	cartItems: many(cartItem),
	orderItems: many(orderItem),
	inventories: many(inventory),
}));

export const productRelations = relations(product, ({one, many}) => ({
	productVariants: many(productVariant),
	media: many(media),
	categoryEntity: one(categoryEntity, {
		fields: [product.categoryId],
		references: [categoryEntity.id]
	}),
	brand: one(brand, {
		fields: [product.brandId],
		references: [brand.id]
	}),
	cartItems: many(cartItem),
	orderItems: many(orderItem),
	wishlists: many(wishlist),
	reviews: many(review),
	productTags: many(productTag),
	collectionProducts: many(collectionProduct),
}));

export const mediaRelations = relations(media, ({one}) => ({
	product: one(product, {
		fields: [media.productId],
		references: [product.id]
	}),
}));

export const brandRelations = relations(brand, ({many}) => ({
	products: many(product),
}));

export const cartRelations = relations(cart, ({one, many}) => ({
	customer: one(customer, {
		fields: [cart.customerId],
		references: [customer.id]
	}),
	cartItems: many(cartItem),
}));

export const customerRelations = relations(customer, ({one, many}) => ({
	carts: many(cart),
	orders: many(order),
	user: one(user, {
		fields: [customer.userId],
		references: [user.id]
	}),
	addresses: many(address),
	wishlists: many(wishlist),
	reviews: many(review),
}));

export const cartItemRelations = relations(cartItem, ({one}) => ({
	cart: one(cart, {
		fields: [cartItem.cartId],
		references: [cart.id]
	}),
	product: one(product, {
		fields: [cartItem.productId],
		references: [product.id]
	}),
	productVariant: one(productVariant, {
		fields: [cartItem.variantId],
		references: [productVariant.id]
	}),
}));

export const orderRelations = relations(order, ({one, many}) => ({
	customer: one(customer, {
		fields: [order.customerId],
		references: [customer.id]
	}),
	address_shippingAddressId: one(address, {
		fields: [order.shippingAddressId],
		references: [address.id],
		relationName: "order_shippingAddressId_address_id"
	}),
	address_billingAddressId: one(address, {
		fields: [order.billingAddressId],
		references: [address.id],
		relationName: "order_billingAddressId_address_id"
	}),
	coupon: one(coupon, {
		fields: [order.couponId],
		references: [coupon.id]
	}),
	orderItems: many(orderItem),
	shippings: many(shipping),
}));

export const addressRelations = relations(address, ({one, many}) => ({
	orders_shippingAddressId: many(order, {
		relationName: "order_shippingAddressId_address_id"
	}),
	orders_billingAddressId: many(order, {
		relationName: "order_billingAddressId_address_id"
	}),
	customer: one(customer, {
		fields: [address.customerId],
		references: [customer.id]
	}),
}));

export const couponRelations = relations(coupon, ({many}) => ({
	orders: many(order),
}));

export const orderItemRelations = relations(orderItem, ({one}) => ({
	order: one(order, {
		fields: [orderItem.orderId],
		references: [order.id]
	}),
	product: one(product, {
		fields: [orderItem.productId],
		references: [product.id]
	}),
	productVariant: one(productVariant, {
		fields: [orderItem.variantId],
		references: [productVariant.id]
	}),
}));

export const shippingRelations = relations(shipping, ({one}) => ({
	order: one(order, {
		fields: [shipping.orderId],
		references: [order.id]
	}),
}));

export const inventoryRelations = relations(inventory, ({one, many}) => ({
	productVariant: one(productVariant, {
		fields: [inventory.variantId],
		references: [productVariant.id]
	}),
	inventoryLogs: many(inventoryLog),
}));

export const wishlistRelations = relations(wishlist, ({one}) => ({
	customer: one(customer, {
		fields: [wishlist.customerId],
		references: [customer.id]
	}),
	product: one(product, {
		fields: [wishlist.productId],
		references: [product.id]
	}),
}));

export const auditLogRelations = relations(auditLog, ({one}) => ({
	user: one(user, {
		fields: [auditLog.performedBy],
		references: [user.id]
	}),
}));

export const inventoryLogRelations = relations(inventoryLog, ({one}) => ({
	inventory: one(inventory, {
		fields: [inventoryLog.inventoryId],
		references: [inventory.id]
	}),
	user: one(user, {
		fields: [inventoryLog.performedBy],
		references: [user.id]
	}),
}));

export const reviewRelations = relations(review, ({one}) => ({
	product: one(product, {
		fields: [review.productId],
		references: [product.id]
	}),
	customer: one(customer, {
		fields: [review.customerId],
		references: [customer.id]
	}),
}));

export const productTagRelations = relations(productTag, ({one}) => ({
	product: one(product, {
		fields: [productTag.productId],
		references: [product.id]
	}),
	tag: one(tag, {
		fields: [productTag.tagId],
		references: [tag.id]
	}),
}));

export const tagRelations = relations(tag, ({many}) => ({
	productTags: many(productTag),
}));

export const collectionProductRelations = relations(collectionProduct, ({one}) => ({
	collection: one(collection, {
		fields: [collectionProduct.collectionId],
		references: [collection.id]
	}),
	product: one(product, {
		fields: [collectionProduct.productId],
		references: [product.id]
	}),
}));

export const collectionRelations = relations(collection, ({many}) => ({
	collectionProducts: many(collectionProduct),
}));