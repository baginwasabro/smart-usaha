import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import bcrypt from "bcryptjs";
import "./types";
import {
  insertBusinessSchema,
  insertProductSchema,
  insertCartItemSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  insertTransactionSchema,
  insertTransactionCategorySchema,
  insertAssetSchema,
  insertAssetCategorySchema,
  registerSchema,
  loginSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // Custom Auth Routes (Registration & Login)
  app.post('/api/register', async (req, res) => {
    try {
      const data = registerSchema.parse(req.body);
      
      // Check if username or email already exists
      const existingUsername = await storage.getUserByUsername(data.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username sudah digunakan" });
      }

      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email sudah terdaftar" });
      }

      // Hash password with bcrypt (12 rounds)
      const passwordHash = await bcrypt.hash(data.password, 12);

      // Create user and business in transaction
      const { user, business } = await storage.createUserWithBusiness({
        username: data.username,
        email: data.email,
        passwordHash,
        businessName: data.businessName,
        businessType: data.businessType,
        location: data.location,
      });

      // Set session
      req.session.userId = user.id;
      req.session.authProvider = 'local';

      res.status(201).json({ 
        user: { ...user, passwordHash: undefined },
        business,
        message: "Registrasi berhasil" 
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(400).json({ 
        message: error.message || "Gagal mendaftar. Silakan periksa data Anda" 
      });
    }
  });

  app.post('/api/local-login', async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);

      // Find user by username or email
      let user = await storage.getUserByUsername(data.username);
      if (!user) {
        user = await storage.getUserByEmail(data.username);
      }

      if (!user || !user.passwordHash) {
        return res.status(401).json({ message: "Username atau password salah" });
      }

      // Verify password
      const isValid = await bcrypt.compare(data.password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ message: "Username atau password salah" });
      }

      // Set session
      req.session.userId = user.id;
      req.session.authProvider = 'local';

      res.json({ 
        user: { ...user, passwordHash: undefined },
        message: "Login berhasil" 
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(400).json({ 
        message: error.message || "Gagal login. Silakan coba lagi" 
      });
    }
  });

  app.get('/api/local-logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Gagal logout" });
      }
      res.json({ message: "Logout berhasil" });
    });
  });

  // Auth routes (both Replit Auth and custom)
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // Check for custom auth session
      if (req.session?.userId) {
        const user = await storage.getUser(req.session.userId);
        return res.json(user);
      }
      
      // Check for Replit Auth
      if (req.user?.claims?.sub) {
        const userId = req.user.claims.sub;
        const user = await storage.getUser(userId);
        return res.json(user);
      }

      // No authentication
      return res.status(401).json({ message: "Not authenticated" });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Business routes
  app.get('/api/business/me', isAuthenticated, async (req: any, res) => {
    try {
      // Support both custom auth and Replit Auth
      const userId = req.session?.userId || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const business = await storage.getBusinessByUserId(userId);
      res.json(business);
    } catch (error) {
      console.error("Error fetching business:", error);
      res.status(500).json({ message: "Failed to fetch business" });
    }
  });

  app.post('/api/business', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const businessData = insertBusinessSchema.parse({ ...req.body, userId });
      const business = await storage.createBusiness(businessData);
      res.status(201).json(business);
    } catch (error) {
      console.error("Error creating business:", error);
      res.status(400).json({ message: "Failed to create business" });
    }
  });

  app.patch('/api/business/:id', isAuthenticated, async (req: any, res) => {
    try {
      const business = await storage.updateBusiness(req.params.id, req.body);
      res.json(business);
    } catch (error) {
      console.error("Error updating business:", error);
      res.status(400).json({ message: "Failed to update business" });
    }
  });

  // Product routes (public)
  app.get('/api/products', async (req, res) => {
    try {
      const { businessId, category, status } = req.query;
      const products = await storage.getProducts({
        businessId: businessId as string,
        category: category as string,
        status: status as string,
      });
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Product routes (protected - business owner)
  app.post('/api/products', isAuthenticated, async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(400).json({ message: "Failed to create product" });
    }
  });

  app.patch('/api/products/:id', isAuthenticated, async (req, res) => {
    try {
      const product = await storage.updateProduct(req.params.id, req.body);
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(400).json({ message: "Failed to update product" });
    }
  });

  app.delete('/api/products/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteProduct(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(400).json({ message: "Failed to delete product" });
    }
  });

  // Cart routes
  app.get('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartItems = await storage.getCartItems(userId);
      res.json(cartItems);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartItemData = insertCartItemSchema.parse({ ...req.body, userId });
      const cartItem = await storage.addToCart(cartItemData);
      res.status(201).json(cartItem);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(400).json({ message: "Failed to add to cart" });
    }
  });

  app.patch('/api/cart/:id', isAuthenticated, async (req, res) => {
    try {
      const { quantity } = req.body;
      const cartItem = await storage.updateCartItem(req.params.id, quantity);
      res.json(cartItem);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(400).json({ message: "Failed to update cart item" });
    }
  });

  app.delete('/api/cart/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.removeFromCart(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(400).json({ message: "Failed to remove from cart" });
    }
  });

  app.delete('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.clearCart(userId);
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(400).json({ message: "Failed to clear cart" });
    }
  });

  // Order routes
  app.get('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { businessId, status } = req.query;
      const orders = await storage.getOrders({
        buyerId: !businessId ? userId : undefined,
        businessId: businessId as string,
        status: status as string,
      });
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { items, ...orderData } = req.body;
      const parsedOrder = insertOrderSchema.parse({ ...orderData, buyerId: userId });
      const parsedItems = items.map((item: any) => insertOrderItemSchema.parse(item));
      const order = await storage.createOrder(parsedOrder, parsedItems);
      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(400).json({ message: "Failed to create order" });
    }
  });

  app.patch('/api/orders/:id/status', isAuthenticated, async (req, res) => {
    try {
      const { status } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status);
      res.json(order);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(400).json({ message: "Failed to update order status" });
    }
  });

  // Transaction routes
  app.get('/api/transactions', isAuthenticated, async (req, res) => {
    try {
      const { businessId, type, startDate, endDate } = req.query;
      const transactions = await storage.getTransactions(
        businessId as string,
        {
          type: type as string,
          startDate: startDate ? new Date(startDate as string) : undefined,
          endDate: endDate ? new Date(endDate as string) : undefined,
        }
      );
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post('/api/transactions', isAuthenticated, async (req, res) => {
    try {
      const transactionData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction(transactionData);
      res.status(201).json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(400).json({ message: "Failed to create transaction" });
    }
  });

  app.patch('/api/transactions/:id', isAuthenticated, async (req, res) => {
    try {
      const transaction = await storage.updateTransaction(req.params.id, req.body);
      res.json(transaction);
    } catch (error) {
      console.error("Error updating transaction:", error);
      res.status(400).json({ message: "Failed to update transaction" });
    }
  });

  app.delete('/api/transactions/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteTransaction(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting transaction:", error);
      res.status(400).json({ message: "Failed to delete transaction" });
    }
  });

  // Transaction category routes
  app.get('/api/transaction-categories', isAuthenticated, async (req, res) => {
    try {
      const { businessId } = req.query;
      const categories = await storage.getTransactionCategories(businessId as string);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching transaction categories:", error);
      res.status(500).json({ message: "Failed to fetch transaction categories" });
    }
  });

  app.post('/api/transaction-categories', isAuthenticated, async (req, res) => {
    try {
      const categoryData = insertTransactionCategorySchema.parse(req.body);
      const category = await storage.createTransactionCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating transaction category:", error);
      res.status(400).json({ message: "Failed to create transaction category" });
    }
  });

  // Asset routes
  app.get('/api/assets', isAuthenticated, async (req, res) => {
    try {
      const { businessId } = req.query;
      const assets = await storage.getAssets(businessId as string);
      res.json(assets);
    } catch (error) {
      console.error("Error fetching assets:", error);
      res.status(500).json({ message: "Failed to fetch assets" });
    }
  });

  app.post('/api/assets', isAuthenticated, async (req, res) => {
    try {
      const assetData = insertAssetSchema.parse(req.body);
      const asset = await storage.createAsset(assetData);
      res.status(201).json(asset);
    } catch (error) {
      console.error("Error creating asset:", error);
      res.status(400).json({ message: "Failed to create asset" });
    }
  });

  app.patch('/api/assets/:id', isAuthenticated, async (req, res) => {
    try {
      const asset = await storage.updateAsset(req.params.id, req.body);
      res.json(asset);
    } catch (error) {
      console.error("Error updating asset:", error);
      res.status(400).json({ message: "Failed to update asset" });
    }
  });

  app.delete('/api/assets/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteAsset(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting asset:", error);
      res.status(400).json({ message: "Failed to delete asset" });
    }
  });

  // Asset category routes
  app.get('/api/asset-categories', isAuthenticated, async (req, res) => {
    try {
      const { businessId } = req.query;
      const categories = await storage.getAssetCategories(businessId as string);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching asset categories:", error);
      res.status(500).json({ message: "Failed to fetch asset categories" });
    }
  });

  app.post('/api/asset-categories', isAuthenticated, async (req, res) => {
    try {
      const categoryData = insertAssetCategorySchema.parse(req.body);
      const category = await storage.createAssetCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating asset category:", error);
      res.status(400).json({ message: "Failed to create asset category" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
