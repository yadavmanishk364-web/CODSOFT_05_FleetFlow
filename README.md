# FleetFlow — Logistics & Fleet Management Platform (CodSoft Task 5)

A full-stack Logistics & Fleet Management Platform built with **Next.js (App Router)**, **TypeScript**, **Prisma ORM**, **SQLite**, and **Tailwind CSS** for the **CodSoft Full-Stack Web Development Internship (Task 5)**.

## Core Modules & Features

1. **Live Customer Shipment Tracking (`/`)**
   - Search shipments by Tracking Waybill ID (`FF-2026-8801`, `FF-2026-8802`, etc.), consignee name, or destination.
   - Real-time 6-stage delivery progress indicator (`PENDING` → `ASSIGNED` → `PICKED_UP` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED`).
   - Timestamped telemetry & checkpoint logs plus assigned driver/vehicle details.

2. **Operations Control Center (`/admin`)**
   - Live KPI overview (Total Shipments, Active on Route, Delivered PODs, Fleet Utilization).
   - Create and dispatch new shipment waybills with priority tags (`STANDARD`, `EXPRESS`, `FRAGILE`).
   - Assign or reassign drivers and vehicles directly from the dispatch board.

3. **Driver Route & Delivery Console (`/driver`)**
   - Mobile-friendly driver execution interface to push live status updates, current highway/city checkpoints, and Proof of Delivery (POD) notes.

4. **Fleet Vehicles & Regional Warehouses (`/fleet`)**
   - Manage active trucks/vans, fuel levels, payload capacities, and warehouse storage utilization.
   - Register new fleet vehicles and fulfillment hubs.

5. **Role-Based Demo Authentication (`/login`)**
   - One-click sign-in for **Operations Admin** (`admin@fleetflow.in`), **Driver** (`rakesh@fleetflow.in`), and **Customer** (`customer@fleetflow.in`) — password: `password123`.

## Local Setup & Run Instructions

```bash
# 1. Install dependencies
npm install

# 2. Initialize SQLite database & seed demo shipments/fleet
npx prisma db push
node prisma/seed.js

# 3. Start development server
npm run dev
```

Open `http://localhost:3000` in your browser.
