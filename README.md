# 🌿 Pepper Farm — Production E-Commerce Platform

A production-ready direct-to-consumer pepper sales platform with dedicated **Customer Portal** and **Admin Operations Portal**. Cultivated and tailored specifically for high-grade estate spices (Tellicherry Extra Bold, Malabar Black, Wayanad White, Dehydrated Green Peppercorns).

---

## 🚀 Quick Start Guide

### 1. Backend Setup
```bash
cd backend
npm install
npm run db:seed    # Initializes SQLite schema & seeds initial farm products
npm run dev        # Starts Express 5 API on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev        # Starts Vite React dev server on http://localhost:5173
```

Visit **http://localhost:5173** in your browser.

---

## 🔑 Admin Access Configuration

Admin credentials are configured securely via environment variables in `backend/.env`:
- `ADMIN_EMAIL` - Administrator login email
- `ADMIN_PASSWORD` - Administrator login password

Credentials are never committed to version control and are authenticated against salted bcrypt hashes in PostgreSQL.

---

## 📦 Key Architectural Highlights

### 1. Gram-Based Measurement Precision
To eliminate floating-point rounding bugs and unit discrepancies between grams (g) and kilograms (kg), all product stock and order items are stored in integer base **grams** (`stock_grams`, `quantity_grams`).
- **500 g** = `500`
- **1 kg** = `1000`
- **2.5 kg** = `2500`
Pricing is anchored per kg as `DECIMAL` / `REAL`. Subtotals are computed via integer arithmetic:
$$\text{subtotal} = \frac{\text{price\_per\_kg} \times \text{quantity\_grams}}{1000.00}$$

### 2. Concurrency & Race Condition Defense
During order placement, inventory is checked and deducted inside an atomic database transaction:
```sql
UPDATE products 
SET stock_grams = stock_grams - ? 
WHERE id = ? AND stock_grams >= ? AND is_available = 1;
```
If two customers attempt to purchase remaining stock simultaneously, exactly one succeeds and the other receives a clear message without stock corruptions or overselling.

### 3. Inventory Auto-Replenishment on Cancellation
If an admin cancels a pending or processing order, the exact ordered quantities in grams are automatically restored to the product inventory.

### 4. Broken Object-Level Authorization (IDOR) Protection
Customers can only query and retrieve their own orders. Customer B querying an order belonging to Customer A receives an immediate `404 Not Found`.

### 5. Role-Based Access Control (RBAC)
Admin endpoints (`/api/v1/admin/*`) strictly verify JWT authentication and enforce `req.user.role === 'ADMIN'`. Regular customers and unauthenticated visitors receive `403 Forbidden`.

---

## 📂 Project Structure

```
Pepper Farm/
├── backend/
│   ├── data/                   # SQLite database file (WAL mode)
│   ├── src/
│   │   ├── config/             # DB connection with transaction runner
│   │   ├── controllers/        # Auth, Product, Order, Admin controllers
│   │   ├── db/                 # Schema initialization & realistic seed data
│   │   ├── middlewares/        # Auth (JWT), RBAC, Zod validator, Multer, Error handler
│   │   ├── routes/             # REST API routes mounted on /api/v1
│   │   ├── validations/        # Full Zod request schemas
│   │   ├── app.js              # Express app setup (Helmet, CORS, Cookie-parser)
│   │   └── server.js           # Server bootstrap & graceful shutdown
│   ├── tests/                  # Automated edge cases & security test suite
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── common/         # Navbar, Footer, QuantitySelector, ProductCard
│   │   ├── context/            # AuthContext (JWT session), CartContext (local sync)
│   │   ├── layouts/            # CustomerLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── customer/       # Home, Catalog, ProductDetail, Cart, Checkout, Confirmation, Auth, Orders, About, Contact
│   │   │   └── admin/          # Dashboard, Product Inventory, Add/Edit Form, Order Manager, Order Detail
│   │   ├── routes/             # AppRoutes, ProtectedRoute, AdminRoute
│   │   ├── services/           # Centralized API fetch wrapper with credentials
│   │   ├── utils/              # Currency (₹ INR), Weight (g/kg), Date formatters
│   │   ├── App.jsx
│   │   └── index.css           # Earthy agricultural design system
│   ├── package.json
│   └── vite.config.js          # API proxy configuration
└── README.md
```

---

## 🧪 Automated Edge Case & Security Test Suite

Run the full verification suite anytime:
```bash
cd backend
node tests/edgeCases.test.js
```
Verifies:
1. Rejection when ordering more than available stock.
2. Concurrent race condition handling (atomic isolation).
3. Inactive/hidden product checkout rejection.
4. IDOR order ownership validation.
5. RBAC role guard rejection on admin routes.
6. Zod validation blocking negative prices/quantities.
7. Automatic stock replenishment on order cancellation.

