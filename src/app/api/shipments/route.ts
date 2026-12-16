import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tracking = searchParams.get("tracking");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (tracking) {
      where.trackingNumber = { contains: tracking.trim() };
    }
    if (status && status !== "ALL") {
      where.status = status;
    }

    const shipments = await prisma.shipment.findMany({
      where,
      include: {
        driver: { select: { id: true, name: true, phone: true, email: true } },
        vehicle: { select: { id: true, plateNumber: true, model: true, type: true } },
        warehouse: { select: { id: true, name: true, code: true, city: true } },
        events: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ shipments });
  } catch (err) {
    console.error("GET /api/shipments error:", err);
    return NextResponse.json({ error: "Failed to load shipments" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerPhone,
      cargoDescription,
      weightKg,
      origin,
      destination,
      routeDistanceKm,
      estimatedArrival,
      priority,
      warehouseId,
      driverId,
      vehicleId,
    } = body;

    if (!customerName || !cargoDescription || !origin || !destination) {
      return NextResponse.json(
        { error: "Customer name, cargo description, origin, and destination are required." },
        { status: 400 }
      );
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const trackingNumber = `FF-2026-${randomCode}`;
    const initialStatus = driverId ? "ASSIGNED" : "PENDING";

    const shipment = await prisma.shipment.create({
      data: {
        trackingNumber,
        customerName: String(customerName),
        customerPhone: String(customerPhone || "+91 9000000000"),
        cargoDescription: String(cargoDescription),
        weightKg: Number(weightKg) || 500,
        origin: String(origin),
        destination: String(destination),
        routeDistanceKm: Number(routeDistanceKm) || 250,
        estimatedArrival: String(estimatedArrival || "Within 48 Hours"),
        priority: String(priority || "STANDARD"),
        status: initialStatus,
        currentLocation: String(origin),
        warehouseId: warehouseId || null,
        driverId: driverId || null,
        vehicleId: vehicleId || null,
        events: {
          create: [
            {
              status: initialStatus,
              location: String(origin),
              note: driverId
                ? "Shipment created and dispatched to assigned driver."
                : "Shipment manifested at origin terminal. Awaiting driver assignment.",
            },
          ],
        },
      },
      include: {
        driver: true,
        vehicle: true,
        warehouse: true,
        events: true,
      },
    });

    if (vehicleId) {
      await prisma.vehicle.update({
        where: { id: vehicleId },
        data: { status: "ON_ROUTE" },
      });
    }

    return NextResponse.json({ shipment }, { status: 201 });
  } catch (err) {
    console.error("POST /api/shipments error:", err);
    return NextResponse.json({ error: "Failed to create shipment" }, { status: 500 });
  }
}
