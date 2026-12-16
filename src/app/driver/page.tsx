"use client";

import { useEffect, useState } from "react";
import { Navigation, MapPin, CheckCircle2, Truck, PhoneCall } from "lucide-react";

type Shipment = {
  id: string;
  trackingNumber: string;
  customerName: string;
  customerPhone: string;
  cargoDescription: string;
  weightKg: number;
  origin: string;
  destination: string;
  status: string;
  priority: string;
  currentLocation: string;
  driver: { id: string; name: string } | null;
  vehicle: { plateNumber: string; model: string } | null;
};

const DRIVER_STATUS_OPTIONS = [
  "ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export default function DriverConsolePage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [locationInputs, setLocationInputs] = useState<Record<string, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [statusInputs, setStatusInputs] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function loadShipments() {
    const res = await fetch("/api/shipments");
    const data = await res.json();
    const list: Shipment[] = data.shipments || [];
    setShipments(list);

    const locMap: Record<string, string> = {};
    const stMap: Record<string, string> = {};
    list.forEach((s) => {
      locMap[s.id] = s.currentLocation;
      stMap[s.id] = s.status === "PENDING" ? "PICKED_UP" : s.status;
    });
    setLocationInputs(locMap);
    setStatusInputs(stMap);
  }

  useEffect(() => {
    loadShipments();
  }, []);

  async function handleStatusUpdate(shipment: Shipment) {
    setSavingId(shipment.id);
    const nextStatus = statusInputs[shipment.id] || shipment.status;
    const nextLocation = locationInputs[shipment.id] || shipment.currentLocation;
    const customNote =
      noteInputs[shipment.id] ||
      `Driver updated checkpoint at ${nextLocation} (${nextStatus.replaceAll("_", " ")}).`;

    const res = await fetch(`/api/shipments/${shipment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        currentLocation: nextLocation,
        note: customNote,
      }),
    });

    if (res.ok) {
      setToast(`Updated ${shipment.trackingNumber} → ${nextStatus.replaceAll("_", " ")}`);
      setNoteInputs({ ...noteInputs, [shipment.id]: "" });
      await loadShipments();
      setTimeout(() => setToast(null), 3500);
    }
    setSavingId(null);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600">
            <Navigation className="w-4 h-4" />
            <span>Mobile Driver Execution Interface</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Driver Route &amp; Delivery Console
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Update live GPS checkpoint locations, transit milestones, and Proof of Delivery (POD).
          </p>
        </div>
      </div>

      {toast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {shipments.map((s) => (
          <div
            key={s.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-lg text-slate-900">{s.trackingNumber}</span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-900 text-amber-400">
                  {s.status.replaceAll("_", " ")}
                </span>
              </div>

              <p className="text-sm text-slate-700 font-medium">{s.cargoDescription}</p>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div>
                  <span className="text-slate-400">Pickup:</span>{" "}
                  <strong className="text-slate-800">{s.origin}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Drop:</span>{" "}
                  <strong className="text-slate-800">{s.destination}</strong>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200 mt-1.5">
                  <span className="text-slate-600">
                    Driver: <strong>{s.driver?.name || "Unassigned"}</strong>
                  </span>
                  <span className="text-slate-600 flex items-center gap-1">
                    <PhoneCall className="w-3.5 h-3.5 text-amber-600" />
                    {s.customerPhone}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Next Delivery Status
                </label>
                <select
                  value={statusInputs[s.id] || s.status}
                  onChange={(e) => setStatusInputs({ ...statusInputs, [s.id]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white font-medium"
                >
                  {DRIVER_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Current Checkpoint / Highway Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={locationInputs[s.id] || ""}
                    onChange={(e) =>
                      setLocationInputs({ ...locationInputs, [s.id]: e.target.value })
                    }
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Telemetry / POD Note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cleared toll gate / Signed by store manager"
                  value={noteInputs[s.id] || ""}
                  onChange={(e) => setNoteInputs({ ...noteInputs, [s.id]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <button
                onClick={() => handleStatusUpdate(s)}
                disabled={savingId === s.id}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <Truck className="w-4 h-4" />
                <span>{savingId === s.id ? "Syncing Telemetry..." : "Push Live Status Update"}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
