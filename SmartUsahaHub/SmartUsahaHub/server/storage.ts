import {
  users,
  businesses,
  products,
  cartItems,
  orders,
  orderItems,
  transactions,
  transactionCategories,
  assets,
  assetCategories,
  type User,
  type UpsertUser,
  type Business,
  type InsertBusiness,
  type Product,
  type InsertProduct,
  type CartItem,
  type InsertCartItem,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Transaction,
  type InsertTransaction,
  type TransactionCategory,
  type InsertTransactionCategory,
  type Asset,
  type InsertAsset,
  type AssetCategory,
  type InsertAssetCategory,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (Replit Auth integration)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUserWithBusiness(userData: { username: string; email: string; passwordHash: string; businessName: string; businessType: string; location?: string }): Promise<{ user: User; business: Business }>;
  
  // Business operations
  getBusiness(id: string): Promise<Business | undefined>;
  getBusinessByUserId(userId: string): Promise<Business | undefined>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: string, business: Partial<InsertBusiness>): Promise<Business>;
  
  // Product operations
  getProduct(id: string): Promise<Product | undefined>;
  getProducts(filters?: { businessId?: string; category?: string; status?: string }): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  
  // Cart operations
  getCartItems(userId: string): Promise<CartItem[]>;
  addToCart(cartItem: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, quantity: number): Promise<CartItem>;
  removeFromCart(id: string): Promise<void>;
  clearCart(userId: string): Promise<void>;
  
  // Order operations
  getOrder(id: string): Promise<Order | undefined>;
  getOrders(filters?: { buyerId?: string; businessId?: string; status?: string }): Promise<Order[]>;
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order>;
  
  // Transaction operations
  getTransactions(businessId: string, filters?: { type?: string; startDate?: Date; endDate?: Date }): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;
  
  // Transaction category operations
  getTransactionCategories(businessId: string): Promise<TransactionCategory[]>;
  createTransactionCategory(category: InsertTransactionCategory): Promise<TransactionCategory>;
  
  // Asset operations
  getAssets(businessId: string): Promise<Asset[]>;
  createAsset(asset: InsertAsset): Promise<Asset>;
  updateAsset(id: string, asset: Partial<InsertAsset>): Promise<Asset>;
  deleteAsset(id: string): Promise<void>;
  
  // Asset category operations
  getAssetCategories(businessId: string): Promise<AssetCategory[]>;
  createAssetCategory(category: InsertAssetCategory): Promise<AssetCategory>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUserWithBusiness(userData: { username: string; email: string; passwordHash: string; businessName: string; businessType: string; location?: string }): Promise<{ user: User; business: Business }> {
    // Create user and business in a transaction
    return await db.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({
          username: userData.username,
          email: userData.email,
          passwordHash: userData.passwordHash,
          businessName: userData.businessName,
          businessType: userData.businessType as "UMKM" | "BUMDes" | "Koperasi",
          role: 'business' as const,
          authProvider: 'local',
        })
        .returning();

      const [business] = await tx
        .insert(businesses)
        .values({
          userId: user.id,
          businessName: userData.businessName,
          businessType: userData.businessType as "UMKM" | "BUMDes" | "Koperasi",
          location: userData.location || 'Indonesia',
        })
        .returning();

      return { user, business };
    });
  }

  // Business operations
  async getBusiness(id: string): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async getBusinessByUserId(userId: string): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.userId, userId));
    return business;
  }

  async createBusiness(businessData: InsertBusiness): Promise<Business> {
    const [business] = await db.insert(businesses).values(businessData).returning();
    return business;
  }

  async updateBusiness(id: string, businessData: Partial<InsertBusiness>): Promise<Business> {
    const [business] = await db
      .update(businesses)
      .set(businessData)
      .where(eq(businesses.id, id))
      .returning();
    return business;
  }

  // Product operations
  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProducts(filters?: { businessId?: string; category?: string; status?: string }): Promise<Product[]> {
    const conditions = [];
    if (filters?.businessId) conditions.push(eq(products.businessId, filters.businessId));
    if (filters?.category) conditions.push(eq(products.category, filters.category));
    if (filters?.status) conditions.push(eq(products.status, filters.status as any));

    const query = conditions.length > 0 
      ? db.select().from(products).where(and(...conditions))
      : db.select().from(products);

    return await query;
  }

  async createProduct(productData: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(productData).returning();
    return product;
  }

  async updateProduct(id: string, productData: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db
      .update(products)
      .set(productData)
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Cart operations
  async getCartItems(userId: string): Promise<CartItem[]> {
    return await db.select().from(cartItems).where(eq(cartItems.userId, userId));
  }

  async addToCart(cartItemData: InsertCartItem): Promise<CartItem> {
    const [cartItem] = await db.insert(cartItems).values(cartItemData).returning();
    return cartItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem> {
    const [cartItem] = await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return cartItem;
  }

  async removeFromCart(id: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Order operations
  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrders(filters?: { buyerId?: string; businessId?: string; status?: string }): Promise<Order[]> {
    const conditions = [];
    if (filters?.buyerId) conditions.push(eq(orders.buyerId, filters.buyerId));
    if (filters?.businessId) conditions.push(eq(orders.businessId, filters.businessId));
    if (filters?.status) conditions.push(eq(orders.status, filters.status as any));

    const query = conditions.length > 0
      ? db.select().from(orders).where(and(...conditions)).orderBy(desc(orders.createdAt))
      : db.select().from(orders).orderBy(desc(orders.createdAt));

    return await query;
  }

  async createOrder(orderData: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    const orderNumber = `ORD${Date.now()}`;
    const [order] = await db.insert(orders).values({ ...orderData, orderNumber }).returning();
    
    await db.insert(orderItems).values(
      items.map(item => ({ ...item, orderId: order.id }))
    );
    
    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ status: status as any })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  // Transaction operations
  async getTransactions(
    businessId: string,
    filters?: { type?: string; startDate?: Date; endDate?: Date }
  ): Promise<Transaction[]> {
    const conditions = [eq(transactions.businessId, businessId)];
    if (filters?.type) conditions.push(eq(transactions.type, filters.type as any));
    if (filters?.startDate) conditions.push(sql`${transactions.date} >= ${filters.startDate}`);
    if (filters?.endDate) conditions.push(sql`${transactions.date} <= ${filters.endDate}`);

    return await db
      .select()
      .from(transactions)
      .where(and(...conditions))
      .orderBy(desc(transactions.date));
  }

  async createTransaction(transactionData: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(transactionData).returning();
    return transaction;
  }

  async updateTransaction(id: string, transactionData: Partial<InsertTransaction>): Promise<Transaction> {
    const [transaction] = await db
      .update(transactions)
      .set(transactionData)
      .where(eq(transactions.id, id))
      .returning();
    return transaction;
  }

  async deleteTransaction(id: string): Promise<void> {
    await db.delete(transactions).where(eq(transactions.id, id));
  }

  // Transaction category operations
  async getTransactionCategories(businessId: string): Promise<TransactionCategory[]> {
    return await db
      .select()
      .from(transactionCategories)
      .where(eq(transactionCategories.businessId, businessId));
  }

  async createTransactionCategory(categoryData: InsertTransactionCategory): Promise<TransactionCategory> {
    const [category] = await db.insert(transactionCategories).values(categoryData).returning();
    return category;
  }

  // Asset operations
  async getAssets(businessId: string): Promise<Asset[]> {
    return await db.select().from(assets).where(eq(assets.businessId, businessId));
  }

  async createAsset(assetData: InsertAsset): Promise<Asset> {
    const [asset] = await db.insert(assets).values(assetData).returning();
    return asset;
  }

  async updateAsset(id: string, assetData: Partial<InsertAsset>): Promise<Asset> {
    const [asset] = await db
      .update(assets)
      .set(assetData)
      .where(eq(assets.id, id))
      .returning();
    return asset;
  }

  async deleteAsset(id: string): Promise<void> {
    await db.delete(assets).where(eq(assets.id, id));
  }

  // Asset category operations
  async getAssetCategories(businessId: string): Promise<AssetCategory[]> {
    return await db
      .select()
      .from(assetCategories)
      .where(eq(assetCategories.businessId, businessId));
  }

  async createAssetCategory(categoryData: InsertAssetCategory): Promise<AssetCategory> {
    const [category] = await db.insert(assetCategories).values(categoryData).returning();
    return category;
  }
}

export const storage = new DatabaseStorage();
