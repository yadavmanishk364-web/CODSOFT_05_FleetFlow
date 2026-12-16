import { prisma } from "@/lib/prisma";
import LiveTrackerClient from "@/components/LiveTrackerClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const shipments = await prisma.shipment.findMany({
    include: {
      driver: { select: { name: true, phone: true } },
      vehicle: { select: { plateNumber: true, model: true, type: true } },
      warehouse: { select: { name: true, code: true, city: true } },
      events: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  const serialized = shipments.map((s) => ({
    ...s,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
    events: s.events.map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
    })),
  }));

  return <LiveTrackerClient initialShipments={serialized} />;
}
