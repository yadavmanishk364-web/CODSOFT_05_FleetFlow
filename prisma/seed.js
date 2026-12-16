const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding FleetFlow Logistics database...");

  await prisma.trackingEvent.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.warehouse.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: "Manish Kumar Yadav (Ops Lead)",
      email: "admin@fleetflow.in",
      password: "password123",
      role: "ADMIN",
      phone: "+91 9155437755",
    },
  });

  const driver1 = await prisma.user.create({
    data: {
      name: "Rakesh Sharma",
      email: "rakesh@fleetflow.in",
      password: "password123",
      role: "DRIVER",
      phone: "+91 9835011223",
    },
  });

  const driver2 = await prisma.user.create({
    data: {
      name: "Vikram Singh",
      email: "vikram@fleetflow.in",
      password: "password123",
      role: "DRIVER",
      phone: "+91 9835044556",
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: "Aarav Enterprises",
      email: "customer@fleetflow.in",
      password: "password123",
      role: "CUSTOMER",
      phone: "+91 9123456780",
    },
  });

  const whPatna = await prisma.warehouse.create({
    data: {
      name: "Patna Central Fulfillment Hub",
      code: "WH-PAT-01",
      city: "Patna",
      state: "Bihar",
      capacity: 10000,
      usedStock: 7450,
      managerName: "Suresh Prasad",
      status: "ACTIVE",
    },
  });

  const whDelhi = await prisma.warehouse.create({
    data: {
      name: "NCR North Logistics Park",
      code: "WH-DEL-02",
      city: "Gurugram",
      state: "Haryana",
      capacity: 15000,
      usedStock: 11200,
      managerName: "Neha Verma",
      status: "ACTIVE",
    },
  });

  const whKolkata = await prisma.warehouse.create({
    data: {
      name: "Kolkata East Port Depot",
      code: "WH-KOL-03",
      city: "Kolkata",
      state: "West Bengal",
      capacity: 12000,
      usedStock: 5800,
      managerName: "Anirban Sen",
      status: "ACTIVE",
    },
  });

  const vehicle1 = await prisma.vehicle.create({
    data: {
      plateNumber: "BR-01-GA-4821",
      model: "Tata Prima 2825.K",
      type: "Heavy Container Truck",
      capacityKg: 18000,
      fuelLevel: 78,
      status: "ON_ROUTE",
      currentCity: "Varanasi Bypass, UP",
      driverId: driver1.id,
    },
  });

  const vehicle2 = await prisma.vehicle.create({
    data: {
      plateNumber: "BR-06-PC-9104",
      model: "Mahindra Bolero Pik-Up",
      type: "Express Delivery Van",
      capacityKg: 2500,
      fuelLevel: 92,
      status: "ON_ROUTE",
      currentCity: "Muzaffarpur NH-27",
      driverId: driver2.id,
    },
  });

  const vehicle3 = await prisma.vehicle.create({
    data: {
      plateNumber: "HR-55-AK-3319",
      model: "Eicher Pro 3015",
      type: "Refrigerated Box Truck",
      capacityKg: 9500,
      fuelLevel: 85,
      status: "AVAILABLE",
      currentCity: "Gurugram",
    },
  });

  const s1 = await prisma.shipment.create({
    data: {
      trackingNumber: "FF-2026-8801",
      customerName: "Aarav Enterprises",
      customerPhone: "+91 9123456780",
      cargoDescription: "Industrial Solar Inverters & Lithium Packs (24 Pallets)",
      weightKg: 4200,
      origin: "Patna Central Hub, Bihar",
      destination: "Gurugram Sector 44, Haryana",
      routeDistanceKm: 1045,
      estimatedArrival: "17 Dec 2026, 04:30 PM",
      status: "IN_TRANSIT",
      priority: "EXPRESS",
      currentLocation: "Varanasi Toll Plaza, NH-19",
      warehouseId: whPatna.id,
      driverId: driver1.id,
      vehicleId: vehicle1.id,
      events: {
        create: [
          {
            status: "PENDING",
            location: "Patna Central Hub, Bihar",
            note: "Shipment manifested and barcode labels verified.",
          },
          {
            status: "ASSIGNED",
            location: "Patna Central Hub, Bihar",
            note: "Assigned to Driver Rakesh Sharma (BR-01-GA-4821).",
          },
          {
            status: "PICKED_UP",
            location: "Patna West Gate, Bihar",
            note: "Cargo loaded and sealed. Departed origin hub.",
          },
          {
            status: "IN_TRANSIT",
            location: "Varanasi Toll Plaza, NH-19",
            note: "Checkpoint cleared on schedule. GPS telemetry active.",
          },
        ],
      },
    },
  });

  const s2 = await prisma.shipment.create({
    data: {
      trackingNumber: "FF-2026-8802",
      customerName: "MedLife Diagnostics Pvt Ltd",
      customerPhone: "+91 9876543210",
      cargoDescription: "Cold-Chain Diagnostic Kits & Lab Reagents",
      weightKg: 840,
      origin: "Patna Central Hub, Bihar",
      destination: "Bettiah Medical District, Bihar",
      routeDistanceKm: 215,
      estimatedArrival: "16 Dec 2026, 02:15 PM",
      status: "OUT_FOR_DELIVERY",
      priority: "FRAGILE",
      currentLocation: "Motihari Junction, NH-27",
      warehouseId: whPatna.id,
      driverId: driver2.id,
      vehicleId: vehicle2.id,
      events: {
        create: [
          {
            status: "PENDING",
            location: "Patna Central Hub, Bihar",
            note: "Temperature-controlled cargo registered (2°C - 8°C).",
          },
          {
            status: "PICKED_UP",
            location: "Patna Central Hub, Bihar",
            note: "Dispatched via Express Van BR-06-PC-9104.",
          },
          {
            status: "OUT_FOR_DELIVERY",
            location: "Motihari Junction, NH-27",
            note: "Approaching final delivery corridor in West Champaran.",
          },
        ],
      },
    },
  });

  const s3 = await prisma.shipment.create({
    data: {
      trackingNumber: "FF-2026-8803",
      customerName: "Eastern Agro Exports",
      customerPhone: "+91 9001122334",
      cargoDescription: "Packaged Organic Makhana & Grains (80 Cartons)",
      weightKg: 1950,
      origin: "Kolkata East Port Depot, WB",
      destination: "Ranchi Industrial Area, Jharkhand",
      routeDistanceKm: 405,
      estimatedArrival: "18 Dec 2026, 11:00 AM",
      status: "PENDING",
      priority: "STANDARD",
      currentLocation: "Kolkata East Port Depot (Bay 4)",
      warehouseId: whKolkata.id,
      events: {
        create: [
          {
            status: "PENDING",
            location: "Kolkata East Port Depot, WB",
            note: "Awaiting vehicle & driver dispatch assignment.",
          },
        ],
      },
    },
  });

  const s4 = await prisma.shipment.create({
    data: {
      trackingNumber: "FF-2026-8804",
      customerName: "Apex Retail Stores",
      customerPhone: "+91 9988776655",
      cargoDescription: "Consumer Electronics & Smart POS Terminals",
      weightKg: 1120,
      origin: "NCR North Logistics Park, Gurugram",
      destination: "Jaipur Sitapura Zone, Rajasthan",
      routeDistanceKm: 268,
      estimatedArrival: "Delivered on 15 Dec 2026",
      status: "DELIVERED",
      priority: "EXPRESS",
      currentLocation: "Jaipur Sitapura Zone (POD Signed)",
      warehouseId: whDelhi.id,
      events: {
        create: [
          {
            status: "PENDING",
            location: "NCR North Logistics Park, Gurugram",
            note: "Order created and verified.",
          },
          {
            status: "IN_TRANSIT",
            location: "Neemrana Highway Hub, NH-48",
            note: "In transit towards Jaipur.",
          },
          {
            status: "DELIVERED",
            location: "Jaipur Sitapura Zone, Rajasthan",
            note: "Delivered intact. Digital Proof of Delivery (POD) captured.",
          },
        ],
      },
    },
  });

  console.log("Seed completed:", {
    admin: admin.email,
    drivers: [driver1.email, driver2.email],
    customer: customer.email,
    shipments: [s1.trackingNumber, s2.trackingNumber, s3.trackingNumber, s4.trackingNumber],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
