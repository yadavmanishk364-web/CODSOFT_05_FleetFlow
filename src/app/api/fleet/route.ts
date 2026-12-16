import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [vehicles, warehouses, drivers] = await Promise.all([
      prisma.vehicle.findMany({
        include: {
          driver: { select: { id: true, name: true, phone: true, email: true } },
          shipments: { where: { status: { not: "DELIVERED" } } },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.warehouse.findMany({
        include: {
          _count: { select: { shipments: true } },
        },
        orderBy: { code: "asc" },
      }),
      prisma.user.findMany({
        where: { role: "DRIVER" },
        select: { id: true, name: true, email: true, phone: true },
      }),
    ]);

    return NextResponse.json({ vehicles, warehouses, drivers });
  } catch (err) {
    console.error("GET /api/fleet error:", err);
    return NextResponse.json({ error: "Failed to fetch fleet data" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { resourceType } = body;

    if (resourceType === "WAREHOUSE") {
      const { name, code, city, state, capacity, usedStock, managerName } = body;
      if (!name || !code || !city) {
        return NextResponse.json(
          { error: "Warehouse name, code, and city are required" },
          { status: 400 }
        );
      }
      const warehouse = await prisma.warehouse.create({
        data: {
          name: String(name),
          code: String(code).toUpperCase(),
          city: String(city),
          state: String(state || "Bihar"),
          capacity: Number(capacity) || 10000,
          usedStock: Number(usedStock) || 1000,
          managerName: String(managerName || "Hub Supervisor"),
        },
      });
      return NextResponse.json({ warehouse }, { status: 201 });
    }

    const { plateNumber, model, type, capacityKg, currentCity, driverId } = body;
    if (!plateNumber || !model) {
      return NextResponse.json(
        { error: "Plate number and vehicle model are required" },
        { status: 400 }
      );
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        plateNumber: String(plateNumber).toUpperCase(),
        model: String(model),
        type: String(type || "Heavy Container Truck"),
        capacityKg: Number(capacityKg) || 10000,
        currentCity: String(currentCity || "Patna"),
        driverId: driverId || null,
      },
    });

    return NextResponse.json({ vehicle }, { status: 201 });
  } catch (err) {
    console.error("POST /api/fleet error:", err);
    return NextResponse.json({ error: "Failed to add fleet resource" }, { status: 500 });
  }
}
