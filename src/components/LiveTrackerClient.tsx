"use client";

import { useState } from "react";
import {
  Search,
  Package,
  MapPin,
  Truck,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

type TrackingEvent = {
  id: string;
  status: string;
  location: string;
  note: string;
  createdAt: string;
};

type ShipmentItem = {
  id: string;
  trackingNumber: string;
  customerName: string;
  customerPhone: string;
  cargoDescription: string;
  weightKg: number;
  origin: string;
  destination: string;
  routeDistanceKm: number;
  estimatedArrival: string;
  status: string;
  priority: string;
  currentLocation: string;
  driver: { name: string; phone: string | null } | null;
  vehicle: { plateNumber: string; model: string; type: string } | null;
  warehouse: { name: string; code: string; city: string } | null;
  events: TrackingEvent[];
};

const STATUS_STEPS = [
  "PENDING",
  "ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

function badgeColor(status: string) {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "IN_TRANSIT":
    case "OUT_FOR_DELIVERY":
      return "bg-amber-100 text-amber-900 border-amber-200";
    case "ASSIGNED":
    case "PICKED_UP":
      return "bg-sky-100 text-sky-800 border-sky-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export default function LiveTrackerClient({
  initialShipments,
}: {
  initialShipments: ShipmentItem[];
}) {
  const [query, setQuery] = useState("");
  const [shipments] = useState<ShipmentItem[]>(initialShipments);
  const [selected, setSelected] = useState<ShipmentItem | null>(
    initialShipments[0] || null
  );
  const [notFound, setNotFound] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) {
      setSelected(shipments[0] || null);
      setNotFound(false);
      return;
    }
    const found = shipments.find(
      (s) =>
        s.trackingNumber.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.destination.toLowerCase().includes(q)
    );
    if (found) {
      setSelected(found);
      setNotFound(false);
    } else {
      setNotFound(true);
    }
  }

  const currentStepIdx = selected ? STATUS_STEPS.indexOf(selected.status) : 0;

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-slate-950 text-white py-12 sm:py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-semibold mb-4">
              <Truck className="w-3.5 h-3.5" />
              <span>Real-Time Freight &amp; Supply Chain Telemetry</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Track Every Shipment Across Every Mile.
            </h1>
            <p className="mt-3 text-slate-300 text-base sm:text-lg">
              Instant cargo visibility, route checkpoints, assigned fleet telemetry, and digital
              Proof of Delivery.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mt-8 flex flex-col sm:flex-row gap-3 max-w-2xl"
          >
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Tracking ID (e.g. FF-2026-8801) or Destination..."
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition cursor-pointer"
            >
              Track Shipment
            </button>
          </form>

          {/* Quick sample tracking pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Quick Sample IDs:</span>
            {shipments.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setQuery(s.trackingNumber);
                  setSelected(s);
                  setNotFound(false);
                }}
                className={`px-2.5 py-1 rounded-md border transition cursor-pointer ${
                  selected?.id === s.id
                    ? "bg-amber-500 text-slate-950 border-amber-500 font-semibold"
                    : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                }`}
              >
                {s.trackingNumber}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {notFound && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-center gap-2.5 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>
              No shipment found matching <strong>&ldquo;{query}&rdquo;</strong>. Try one of the
              active tracking IDs above.
            </span>
          </div>
        )}

        {selected && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 cols: Shipment Status & Checkpoint Timeline */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Waybill ID
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-semibold">
                        {selected.priority}
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
                      {selected.trackingNumber}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">{selected.cargoDescription}</p>
                  </div>
                  <span
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${badgeColor(
                      selected.status
                    )}`}
                  >
                    {selected.status.replaceAll("_", " ")}
                  </span>
                </div>

                {/* Route Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-b border-slate-100">
                  <div>
                    <div className="text-xs text-slate-400 font-medium">Origin Terminal</div>
                    <div className="font-semibold text-slate-900 text-sm mt-0.5">
                      {selected.origin}
                    </div>
                  </div>
                  <div className="flex flex-col justify-center">
                    <div className="text-xs text-amber-600 font-semibold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Live Checkpoint</span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm mt-0.5">
                      {selected.currentLocation}
                    </div>
                    <div className="text-xs text-slate-500">{selected.routeDistanceKm} km route</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 font-medium">Destination</div>
                    <div className="font-semibold text-slate-900 text-sm mt-0.5">
                      {selected.destination}
                    </div>
                    <div className="text-xs text-slate-500">ETA: {selected.estimatedArrival}</div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="pt-5">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Delivery Stage Progress
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {STATUS_STEPS.map((step, idx) => {
                      const done = idx <= currentStepIdx;
                      return (
                        <div
                          key={step}
                          className={`p-2 rounded-lg border text-center ${
                            done
                              ? "bg-amber-50 border-amber-300 text-amber-950"
                              : "bg-slate-50 border-slate-200 text-slate-400"
                          }`}
                        >
                          <div className="text-[10px] font-bold leading-tight">
                            {step.replaceAll("_", " ")}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Checkpoint History */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-500" />
                  <span>Checkpoint &amp; Telemetry Logs</span>
                </h3>
                <div className="space-y-4">
                  {selected.events.map((ev, index) => (
                    <div
                      key={ev.id}
                      className="flex items-start gap-3.5 pb-4 border-b border-slate-100 last:border-none last:pb-0"
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          index === 0
                            ? "bg-amber-500 text-slate-950"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            {ev.status.replaceAll("_", " ")} — {ev.location}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(ev.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mt-0.5">{ev.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Col: Fleet, Driver & Cargo Metadata */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amber-500" />
                  <span>Assigned Fleet &amp; Driver</span>
                </h3>
                {selected.driver && selected.vehicle ? (
                  <div className="space-y-3 text-sm">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-400">Assigned Driver</div>
                      <div className="font-bold text-slate-900">{selected.driver.name}</div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {selected.driver.phone || "On-duty"}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-400">Vehicle Unit</div>
                      <div className="font-bold text-slate-900">
                        {selected.vehicle.plateNumber}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {selected.vehicle.model} ({selected.vehicle.type})
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    Awaiting vehicle and driver dispatch assignment from Operations Control.
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 text-sm">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-5 h-5 text-amber-500" />
                  <span>Cargo &amp; Consignee Details</span>
                </h3>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Consignee</span>
                  <span className="font-semibold text-slate-900">{selected.customerName}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Contact</span>
                  <span className="font-semibold text-slate-900">{selected.customerPhone}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Payload Weight</span>
                  <span className="font-semibold text-slate-900">{selected.weightKg} kg</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-500">Origin Hub</span>
                  <span className="font-semibold text-slate-900">
                    {selected.warehouse ? selected.warehouse.code : "Direct Pickup"}
                  </span>
                </div>
              </div>

              <div className="bg-slate-900 text-white rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs text-amber-400 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Operations &amp; Driver Portals</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Dispatch new shipments or update live driver status.
                  </p>
                </div>
                <a
                  href="/admin"
                  className="p-2.5 rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 transition"
                >
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
