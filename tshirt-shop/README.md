# 👕 T-Shirt Shop

## Quick Start

### 1. Setup Database
```bash
mysql -u root -p < database/schema.sql
```

### 2. Configure Environment
```bash
cp server/.env server/.env.local
# Edit DB_PASSWORD and JWT_SECRET
```

### 3. Start Backend
```bash
cd server
npm install
npm run dev
```

### 4. Start Frontend
```bash
cd client
npm install
npm run dev
```

### 5. Open in Browser
- Frontend: http://localhost:5173
- Backend:  http://localhost:5000
- Admin login: admin@tshirtshop.com / admin123

## Asking AI to Build Features

Use prompts like:
- "Build the Login page in client/src/pages/Login.jsx using the POST /api/auth/login endpoint"
- "Build ProductDetail page fetching from GET /api/products/:id and add to cart using POST /api/cart"
- "Build the Admin Dashboard at client/src/pages/admin/Dashboard.jsx showing all orders from GET /api/orders"
# Sell
