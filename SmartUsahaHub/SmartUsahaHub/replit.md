# SmartUsaha.id - UMKM/BUMDes/Koperasi Platform

## Overview

SmartUsaha.id is an integrated platform designed for Indonesian micro, small, and medium enterprises (UMKM), village-owned enterprises (BUMDes), and cooperatives (Koperasi). The platform combines two core functionalities:

1. **Public Marketplace**: A consumer-facing e-commerce platform where buyers can discover and purchase products from verified local businesses
2. **Business Management System**: A comprehensive dashboard for business owners to manage products, orders, finances, assets, and generate reports

The application serves the Indonesian market with mobile-first design principles, supporting the digital transformation of local businesses while building trust through verification badges and business type indicators.

## Recent Changes (October 16, 2025)

### Edit & Export Functionality (Latest)
- **Edit Functionality**: Complete CRUD operations with edit dialogs for all business data
  - Product Edit: Dialog with pre-filled form, PATCH /api/products/:id, toast notifications
  - Asset Edit: Dialog with pre-filled form, PATCH /api/assets/:id, preserves categoryId
  - Transaction Edit: Dialog with pre-filled form, PATCH /api/transactions/:id
  - All edit forms use separate `editForm` instance from create forms
  - Proper cache invalidation after updates with exact query keys
  
- **CSV Export**: Data export to CSV with Indonesian formatting
  - Transactions Export: Download CSV with Rupiah currency formatting (Intl.NumberFormat)
  - Assets Export: Download CSV with Rupiah currency formatting
  - Proper filename generation with timestamps: `transaksi_YYYYMMDD_HHMMSS.csv`
  - CSV format: UTF-8 with proper escaping for Indonesian text
  
- **PDF Export**: Print-to-PDF functionality for reports
  - Profit/Loss Report: window.print() triggers browser print dialog
  - Asset Depreciation Report: window.print() for PDF generation
  - Custom @media print CSS hides sidebar, buttons, tabs, header for clean output
  - Professional print layout optimized for A4 paper

- **Bug Fixes**:
  - Fixed asset edit overwriting categoryId with null (data loss bug)
  - Fixed CSV export showing raw numbers instead of formatted Rupiah currency
  - All monetary values now use Intl.NumberFormat("id-ID", {style: "currency", currency: "IDR"})

### Business Pages UI Standardization
- **Fixed Store Name Display**: All business dashboard pages now display "Toko Saya" as a fixed label instead of dynamic business names from registration
  - Affected pages: Dashboard, Business Products, Finance Transactions, Assets, Business Orders, Reports
  - Implemented via BusinessSidebar component with hardcoded `businessName="Toko Saya"` and `businessType="UMKM"`

### API Integration & Database Connectivity
- **Transaction Management**: Fully integrated FinanceTransactions page with backend API
  - Add Transaction form connected to POST /api/transactions
  - React Hook Form + Zod validation with coerced decimal types
  - Proper cache invalidation with matching query keys: `['/api/transactions', businessId]`
  
- **Asset Management**: Complete CRUD operations for Assets page
  - Add Asset form integrated with POST /api/assets
  - Form validation with coerced decimal for purchasePrice
  - Cache invalidation aligned with query key: `['/api/assets', businessId]`
  
- **Product Management**: Verified and fixed existing product functionality
  - Add Product form with POST /api/products integration
  - Numeric input validation using z.coerce for price, stock, weight
  - Delete functionality with proper cache invalidation: `['/api/products', businessId]`

### Cache Invalidation Fixes
- **Critical Bug Fix**: Aligned all mutation invalidation keys with their corresponding query keys
  - Previous issue: queries used `['/api/resource', businessId]` but mutations invalidated `['/api/resource']` only
  - Result: Lists now refresh immediately after create/update/delete operations without manual page reload
  - Applied to: transactions, assets, products, orders

### Authentication & Routing
- **Redirect Bug Fix**: Corrected unauthenticated user redirects across all business pages
  - Changed from `/api/login` (404 error) to `/login` (correct client route)
  - Affected components: BusinessProducts, Dashboard, Assets, FinanceTransactions, BusinessOrders
  - Improved user experience by preventing 404 errors on session expiry

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack**:
- React 18 with TypeScript for type safety
- Vite as the build tool and dev server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with custom design system

**Design System**:
- Dual-identity approach: warm marketplace aesthetics vs. professional dashboard UI
- Custom color palette with HSL-based theming supporting light/dark modes
- Typography system using Plus Jakarta Sans (headings), Inter (body), and JetBrains Mono (financial data)
- Component variants optimized for Indonesian e-commerce patterns (trust badges, business type indicators)

**State Management**:
- React Query for server state with automatic caching and revalidation
- React Context for theme management
- Local component state for UI interactions
- Session-based authentication state

### Backend Architecture

**Technology Stack**:
- Node.js with Express.js framework
- TypeScript for type-safe server code
- Session-based authentication using Replit's OpenID Connect integration
- RESTful API design pattern

**Authentication & Authorization**:
- Replit Auth integration via OpenID Connect (passport strategy)
- Session storage in PostgreSQL using connect-pg-simple
- Role-based access control (buyer vs. business roles)
- HTTP-only secure cookies for session management

**API Structure**:
- `/api/auth/*` - User authentication and session management
- `/api/business/*` - Business profile operations
- `/api/products/*` - Product CRUD and filtering
- `/api/cart/*` - Shopping cart management
- `/api/orders/*` - Order processing and status updates
- `/api/transactions/*` - Financial transaction recording
- `/api/assets/*` - Asset management and depreciation tracking

### Data Layer

**Database**: PostgreSQL (via Neon serverless)

**ORM**: Drizzle ORM with type-safe schema definitions

**Schema Design**:
- `users` - User profiles with Replit Auth integration (UUID primary keys)
- `businesses` - Business profiles linked to users (UMKM/BUMDes/Koperasi types)
- `products` - Product catalog with images, pricing, and inventory
- `cart_items` - Shopping cart entries
- `orders` & `order_items` - Order management with status tracking
- `transactions` & `transaction_categories` - Financial records (income/expense)
- `assets` & `asset_categories` - Asset tracking with condition monitoring
- `sessions` - Session storage for authentication

**Key Design Decisions**:
- UUID primary keys for better distribution and security
- Enums for business types, order statuses, transaction types
- JSON fields for flexible data (product images array)
- Cascading deletes for referential integrity
- Timestamp tracking for audit trails

### Business Logic Patterns

**Dual User Experience**:
- Public marketplace routes serve anonymous and authenticated buyers
- Protected dashboard routes require authentication and business role
- Conditional UI rendering based on user role and authentication state

**Product Discovery**:
- Filtering by business type (UMKM/BUMDes/Koperasi)
- Category-based browsing
- Trust indicators (verification badges, sold counts)

**Order Management**:
- Status workflow: new → packed → shipped → completed/cancelled
- Real-time order tracking for both buyers and sellers

**Financial Management**:
- Transaction categorization (income/expense)
- Account tracking (cash/bank)
- Automated report generation (P&L, asset depreciation)

## External Dependencies

### Third-Party Services

**Neon Database**:
- Serverless PostgreSQL hosting
- WebSocket connection support for real-time features
- Connection pooling via @neondatabase/serverless

**Replit Platform Services**:
- Authentication via OpenID Connect (Replit Auth)
- Development tooling (Vite plugins for dev banner, error overlay, cartographer)
- Environment variable management (DATABASE_URL, SESSION_SECRET, ISSUER_URL)

### Key NPM Packages

**UI & Components**:
- @radix-ui/* - Headless UI primitives (20+ components)
- class-variance-authority - Component variant management
- tailwindcss - Utility-first CSS framework
- cmdk - Command palette component
- recharts - Charting library for dashboard visualizations

**Data & Forms**:
- @tanstack/react-query - Async state management
- react-hook-form - Form handling with validation
- @hookform/resolvers - Validation resolvers (Zod integration)
- zod - Schema validation
- drizzle-zod - Database schema to Zod conversion

**Authentication**:
- passport - Authentication middleware
- openid-client - OpenID Connect client
- express-session - Session management
- connect-pg-simple - PostgreSQL session store

**Utilities**:
- date-fns - Date manipulation
- memoizee - Function result caching
- nanoid - Unique ID generation

### Development Dependencies

- TypeScript with strict mode enabled
- ESBuild for server bundling
- Vite for frontend bundling and HMR
- Drizzle Kit for database migrations