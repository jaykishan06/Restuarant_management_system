# 🍽️ Royal Feast - Restaurant Management System (RMS)

A production-grade, full-stack **Restaurant Management System (RMS)** built with the **MERN** stack (MongoDB, Express, React, Node.js), **Socket.io** real-time bidirectional engine, and **Tailwind CSS**. Designed for touch-first operation on tablets, POS terminals, and kitchen displays.

---

## 🚀 Key Modules & Capabilities

1. **Role-Based Auth & Dual Staff Authentication (`User` Model)**
   - **4 Core Roles**: `Admin`, `Manager`, `Waiter`, `Kitchen`.
   - **Dual Login Methods**:
     - Standard **Email & Password** for Managers & System Administrators.
     - Ultra-fast **4-Digit Staff PIN Pad** for shared floor tablets and kitchen screens.
   - Robust JWT authentication with role authorization middleware (`verifyJWT`, `authorizeRoles`).

2. **Live Interactive Floor Plan (`Table` & `Reservation` Models)**
   - Color-coded real-time status grid synchronized via **Socket.io**:
     - 🟢 **Available (Green)**: Vacant table ready for immediate guest seating.
     - 🔴 **Occupied (Red)**: Active dining table linked to live order ticket & assigned waiter.
     - 🟡 **Reserved (Yellow)**: Booked for upcoming reservations.
     - 🔵 **Needs Cleaning (Blue)**: Vacated table awaiting sanitization before next party.
   - One-tap actions: open table ticket, assign waiter, transfer/merge tables, and manage guest reservations.

3. **Touch-First POS & High-Speed Order Entry (`Order` & `MenuItem` Models)**
   - Fast category navigation (Starters, Mains, Breads, Desserts, Beverages) + Instant search.
   - Dietary taxonomy badges: **Veg**, **Non-Veg**, **Vegan**, and **Jain/Gluten-Free**.
   - Multi-mode dining: **Dine-In**, **Takeaway**, and **Delivery**.
   - Dish customization modal: customizable spice levels (Mild, Medium, Spicy, Extra Spicy), add-ons, and special kitchen instructions.
   - Real-time actions: Hold/Park order, Split Bill (equally or itemized), and apply percentage/flat discounts.

4. **Real-Time Kitchen Display System (KDS)**
   - Instant ticket board dispatched over Socket.io (`new_order`, `order_status_updated`).
   - Pure Web Audio API synthesized **Restaurant Bell Chime** triggering on new tickets.
   - Live elapsed wait-time timers with color escalation:
     - 🟢 **< 10 mins**: Normal preparation speed.
     - 🟡 **10 - 20 mins**: Amber warning.
     - 🔴 **> 20 mins**: Red high-priority alert with pulse animation.
   - One-tap status flow: `Pending` ➔ `Preparing` ➔ `Ready` ➔ `Served`.

5. **Menu & Auto-Deducting Inventory (`InventoryItem` Model)**
   - Full Admin CRUD to manage menu pricing, descriptions, images, and prep times.
   - Instant live **Out-of-Stock (Item 86'd)** toggle broadcasting across all connected POS terminals.
   - Direct ingredient recipe mapping: completing an order automatically decrements raw stock levels and fires low-stock alerts.

6. **Billing, GST / Tax Split & 80mm Thermal Receipt**
   - Configurable tax rules (default **5% GST**: 2.5% CGST + 2.5% SGST) and discounts.
   - Support for **Cash**, **Card**, **UPI**, and **Split Payments**.
   - Clean, printable thermal receipt layout (`window.print()` CSS-formatted for standard 80mm thermal printers).

7. **Manager Analytics & Business Intelligence Dashboard**
   - High-performance MongoDB Aggregation Pipelines powering KPI cards:
     - **Today's Revenue**, **Active Orders**, **Average Order Value (AOV)**, and **Total Completed Orders**.
   - Interactive charts powered by **Recharts**:
     - **Peak Hours**: Hourly order volume curve.
     - **Top-Selling Dishes**: Ranked portions and revenues.
     - **Revenue by Category**: Donut chart breakdown by food & beverage departments.

---

## 🏗️ Architecture & Monorepo Structure

```
RMS/
├── package.json                    # Workspace root scripts
├── README.md                       # Documentation & deployment guide
├── server/                         # Express.js + Socket.io + Mongoose
│   ├── .env.example
│   ├── package.json
│   ├── seed.js                     # Sample database population script
│   ├── test_api.js                 # API Smoke test suite
│   └── src/
│       ├── config/                 # Database configuration (with auto in-memory fallback)
│       ├── controllers/            # Route controllers (Auth, Order, KDS, Menu, Analytics)
│       ├── middlewares/            # Auth guard, RBAC, Validator & Error Handler
│       ├── models/                 # Mongoose schemas (User, Table, Order, etc.)
│       ├── routes/                 # Express REST endpoint routers
│       ├── sockets/                # Socket.io connection handlers & rooms
│       ├── utils/                  # Thermal receipt formatter & tax math
│       └── server.js               # Entry point
└── client/                         # React 18 + Vite + Tailwind CSS
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── api/                    # Axios client instance with interceptors
        ├── components/
        │   ├── analytics/          # Recharts visualizations & KPI cards
        │   ├── common/             # Navbar, 4-digit PinPadModal, AlertBanner
        │   ├── floor/              # TableCard, TableActionModal, TableTransferModal, ReservationModal
        │   ├── inventory/          # AddInventoryModal, restock controls
        │   ├── kds/                # KDSTicketCard, ElapsedTimer
        │   ├── menu/               # MenuItemFormModal
        │   └── pos/                # CategoryBar, MenuItemCard, CustomizationModal, Cart, SplitBill, ReceiptModal
        ├── context/                # AuthContext, SocketContext
        ├── pages/                  # FloorPlan, POS, KDS, Menu, Inventory, Analytics, Login
        └── App.jsx                 # App layout & protected routes
```

---

## ⚡ Quick Start & Installation

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- *(Optional)* Local or Atlas **MongoDB** instance. If no URI is provided, RMS automatically initializes an internal high-performance `MongoMemoryServer` with full data persistence during the session.

### 2. Environment Configuration
Copy the sample environment variables:
```bash
# Server Environment
cp server/.env.example server/.env

# Client Environment
cp client/.env.example client/.env
```

**`server/.env`**:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=rms_super_secret_jwt_key_2026
# Leave empty for automatic embedded MongoMemoryServer:
MONGODB_URI=
```

**`client/.env`**:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Install Dependencies & Seed Database
```bash
# Install root and child dependencies
cd server && npm install
cd ../client && npm install
cd ..

# Populate realistic staff, tables, categories, dishes with recipes & stock:
cd server && npm run seed
```

### 4. Run Both Servers Concurrently
Open two terminal windows or run:

**Terminal 1 (Backend API & Socket.io)**:
```bash
cd server
npm start
# Server listens on http://localhost:5000
```

**Terminal 2 (Frontend Client)**:
```bash
cd client
npm run dev
# Vite client serves on http://localhost:3000
```

---

## 🔑 Demo Staff Accounts & Fast PINs

| Role | Name | Email (Manager Login) | Password | Fast PIN (POS Tablets) | Accessible Modules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin** | Rajesh Sharma | `admin@rms.com` | `admin123` | `1111` | All Modules (Floor, POS, KDS, Menu, Stock, Analytics) |
| **Manager** | Priya Nair | `manager@rms.com` | `manager123` | `2222` | Floor, POS, KDS, Menu, Stock, Analytics |
| **Waiter** | Rahul Verma | `waiter@rms.com` | `waiter123` | `3333` | Floor Plan, POS Terminal |
| **Waiter (Floor)** | Anita Roy | `waiter2@rms.com` | `waiter123` | `3334` | Floor Plan, POS Terminal |
| **Kitchen Chef** | Chef Vikram | `kitchen@rms.com` | `kitchen123` | `4444` | Kitchen Display System (KDS) |

*Tip: On the `/login` screen, click any of the 1-Tap Quick Demo Credential buttons to test instantly.*

---

## 📡 REST API Reference

### Authentication
- `POST /api/auth/login` — Email & password login (Admin / Manager)
- `POST /api/auth/pin-login` — 4-digit PIN authentication (Waiters / Kitchen)
- `GET /api/auth/me` — Verify current JWT token session
- `GET /api/auth/staff` — List staff roster (*Admin/Manager*)
- `POST /api/auth/staff` — Register staff member (*Admin*)

### Floor Plan & Tables
- `GET /api/tables` — Fetch all tables with real-time status and active tickets
- `PATCH /api/tables/:id/status` — Update table status (`Available`, `Occupied`, `Reserved`, `Needs Cleaning`)
- `POST /api/tables/:id/transfer` — Transfer or merge tables
- `GET /api/reservations` — Retrieve guest reservations
- `POST /api/reservations` — Create future table booking

### Menu & Stock
- `GET /api/menu` — Fetch catalog with category, dietary, search, and stock filters
- `POST /api/menu` — Create dish with recipe ingredient mapping (*Admin/Manager*)
- `PUT /api/menu/:id` — Update dish (*Admin/Manager*)
- `PATCH /api/menu/:id/toggle-availability` — 86 / Out of Stock instant toggle
- `GET /api/inventory` — View raw materials stock and threshold alerts
- `PATCH /api/inventory/:id/restock` — Quick-restock inventory item

### Orders & Checkout
- `GET /api/orders` — Filter orders by status or active kitchen state
- `POST /api/orders` — Create Dine-In, Takeaway, or Delivery order
- `PATCH /api/orders/:id/status` — Progress status: `Pending` ➔ `Preparing` ➔ `Ready` ➔ `Served`
- `POST /api/orders/:id/checkout` — Settle bill, auto-deduct recipe stock, free table, and generate 80mm thermal receipt

### Analytics & Reports
- `GET /api/analytics/kpis` — Today's Revenue, Active Tickets, AOV, Orders count
- `GET /api/analytics/peak-hours` — Aggregation of orders grouped by hour
- `GET /api/analytics/top-items` — Top-selling portions & sales volume
- `GET /api/analytics/category-revenue` — Revenue share by category

---

## 🔌 Socket.io Real-Time Event Matrix

| Event Name | Direction | Payload | Description |
| :--- | :--- | :--- | :--- |
| `table_status_updated` | Server ➔ All | `{ tableId, status, table }` | Real-time floor plan color change |
| `new_order` | Server ➔ KDS | `{ order, alertChime: true }` | Delivers ticket to kitchen board + chimes |
| `order_status_updated` | Server ➔ POS & KDS | `{ orderId, orderStatus }` | Progresses ticket (`Pending` ➔ `Preparing` ➔ `Ready`) |
| `item_availability_updated` | Server ➔ POS | `{ menuItemId, isAvailable }` | Instantly greys out / enables dish |
| `low_stock_alert` | Server ➔ Admin | `[{ name, currentStock, minThreshold }]` | Alerts managers of depleted ingredients |

---

## 🧪 Testing & Verification

Run the automated backend test suite:
```bash
cd server
node test_api.js
```
The smoke test verifies PIN login, table retrieval, order creation, KDS status progression, checkout with UPI payment, automated inventory deduction, and manager analytics KPIs.
