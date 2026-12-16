import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const { status, currentLocation, note, driverId, vehicleId } = body;

    const existing = await prisma.shipment.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Shipment not found" }, { status: 404 });
    }

    const nextStatus = status || existing.status;
    const nextLocation = currentLocation || existing.currentLocation;

    const updated = await prisma.shipment.update({
      where: { id },
      data: {
        status: nextStatus,
        currentLocation: nextLocation,
        driverId: driverId !== undefined ? driverId || null : existing.driverId,
        vehicleId: vehicleId !== undefined ? vehicleId || null : existing.vehicleId,
        events: {
          create: {
            status: nextStatus,
            location: nextLocation,
            note:
              note ||
              `Status updated to ${nextStatus.replaceAll("_", " ")} at ${nextLocation}.`,
          },
        },
      },
      include: {
        driver: { select: { id: true, name: true, phone: true } },
        vehicle: { select: { id: true, plateNumber: true, model: true, type: true } },
        warehouse: { select: { id: true, name: true, code: true, city: true } },
        events: { orderBy: { createdAt: "desc" } },
      },
    });

    const activeVehicleId = updated.vehicleId;
    if (activeVehicleId) {
      await prisma.vehicle.update({
        where: { id: activeVehicleId },
        data: {
          status: nextStatus === "DELIVERED" ? "AVAILABLE" : "ON_ROUTE",
          currentCity: nextLocation,
        },
      });
    }

    return NextResponse.json({ shipment: updated });
  } catch (err) {
    console.error("PATCH /api/shipments/[id] error:", err);
    return NextResponse.json({ error: "Failed to update shipment" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.shipment.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/shipments/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete shipment" }, { status: 500 });
  }
}
