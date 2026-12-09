# Shoplyn — Full-Stack MERN E-Commerce Platform

Shoplyn is a production-style, desktop-first (1440px reference) MERN e-commerce platform built strictly with **JavaScript & JSX** (no TypeScript).

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Tailwind CSS, Redux Toolkit, Axios, React Hook Form, Zod, Lucide React, React Hot Toast, Swiper, Framer Motion
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (HTTP-only cookies + Bearer token), bcryptjs, Multer, Cloudinary, Nodemailer, Razorpay integration structure, Zod

## Quick Start

### 1. Environment Setup
- `server/.env` (copy from `server/.env.example`)
- `client/.env` (copy from `client/.env.example`)

> Note: If no local MongoDB instance or Atlas URI is reachable in development (`USE_IN_MEMORY_DB_FALLBACK=true`), the server automatically starts an embedded MongoDB instance persisted at `server/.mongo-data` and seeds sample catalog, users, coupons, and orders.

### 2. Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 3. Run Development Servers
```bash
# Terminal 1 — Express API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Vite Storefront (http://localhost:5173)
npm run dev:client
```

### 4. Seed Database Manually
```bash
npm run seed
```

## Demo Accounts

- **Customer:** `pooja@shoplyn.store` / `Shoplyn@123`
- **Admin:** `admin@shoplyn.store` / `Admin@123` (at `/admin/login`)

## Active Coupon Codes

- `WELCOME15` — 15% off on orders ₹1,499+
- `SHOPLYN500` — Flat ₹500 off on orders ₹3,999+
- `STYLE20` — 20% off on orders ₹2,499+
- `TECH10` — 10% off on orders ₹4,999+
