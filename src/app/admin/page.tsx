"use client";

import { useEffect, useState } from "react";
import {
  PackagePlus,
  Truck,
  CheckCircle2,
  Clock,
  Activity,
  Trash2,
  UserCheck,
} from "lucide-react";

type Driver = { id: string; name: string; email: string; phone: string | null };
type Vehicle = { id: string; plateNumber: string; model: string; type: string; status: string };
type Warehouse = { id: string; name: string; code: string; city: string };
type Shipment = {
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
  driver: Driver | null;
  vehicle: Vehicle | null;
  warehouse: Warehouse | null;
};

export default function AdminControlPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "+91 9876500112",
    cargoDescription: "",
    weightKg: "1200",
    origin: "Patna Central Hub, Bihar",
    destination: "",
    routeDistanceKm: "350",
    estimatedArrival: "18 Dec 2026, 05:00 PM",
    priority: "EXPRESS",
    warehouseId: "",
    driverId: "",
    vehicleId: "",
  });

  async function loadAll() {
    setLoading(true);
    const [sRes, fRes] = await Promise.all([fetch("/api/shipments"), fetch("/api/fleet")]);
    const sData = await sRes.json();
    const fData = await fRes.json();
    setShipments(sData.shipments || []);
    setDrivers(fData.drivers || []);
    setVehicles(fData.vehicles || []);
    setWarehouses(fData.warehouses || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateShipment(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/shipments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({
        ...form,
        customerName: "",
        cargoDescription: "",
        destination: "",
      });
      await loadAll();
    }
    setSubmitting(false);
  }

  async function handleAssignDriver(shipmentId: string, driverId: string, vehicleId: string) {
    await fetch(`/api/shipments/${shipmentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        driverId,
        vehicleId,
        status: driverId ? "ASSIGNED" : "PENDING",
        note: driverId
          ? "Dispatcher assigned driver & fleet vehicle for route execution."
          : "Driver unassigned by Operations Control.",
      }),
    });
    await loadAll();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/shipments/${id}`, { method: "DELETE" });
    await loadAll();
  }

  const totalShipments = shipments.length;
  const inTransitCount = shipments.filter((s) =>
    ["IN_TRANSIT", "OUT_FOR_DELIVERY", "PICKED_UP", "ASSIGNED"].includes(s.status)
  ).length;
  const deliveredCount = shipments.filter((s) => s.status === "DELIVERED").length;
  const activeVehicles = vehicles.filter((v) => v.status === "ON_ROUTE").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Operations Control Center
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Create freight dispatches, assign drivers &amp; vehicles, and monitor live KPIs.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>TOTAL SHIPMENTS</span>
            <Activity className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{totalShipments}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>ACTIVE ON ROUTE</span>
            <Truck className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{inTransitCount}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>DELIVERED (POD)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{deliveredCount}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>FLEET UTILIZATION</span>
            <Clock className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {activeVehicles}/{vehicles.length}
          </div>
        </div>
      </div>

      {/* Create New Shipment Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <PackagePlus className="w-5 h-5 text-amber-500" />
          <span>Create &amp; Dispatch New Shipment</span>
        </h2>
        <form onSubmit={handleCreateShipment} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            required
            placeholder="Consignee / Client Name *"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            required
            placeholder="Client Phone *"
            value={form.customerPhone}
            onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            required
            placeholder="Cargo Description (e.g. 40 Boxes Electronics) *"
            value={form.cargoDescription}
            onChange={(e) => setForm({ ...form, cargoDescription: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            required
            placeholder="Origin Hub / City *"
            value={form.origin}
            onChange={(e) => setForm({ ...form, origin: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            required
            placeholder="Destination Address / City *"
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Weight (kg)"
              value={form.weightKg}
              onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="STANDARD">STANDARD</option>
              <option value="EXPRESS">EXPRESS</option>
              <option value="FRAGILE">FRAGILE</option>
            </select>
          </div>

          <select
            value={form.warehouseId}
            onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">Select Origin Warehouse (Optional)</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.code} — {w.name}
              </option>
            ))}
          </select>

          <select
            value={form.driverId}
            onChange={(e) => setForm({ ...form, driverId: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">Assign Driver (Optional)</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.phone})
              </option>
            ))}
          </select>

          <select
            value={form.vehicleId}
            onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">Assign Vehicle (Optional)</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.plateNumber} — {v.model}
              </option>
            ))}
          </select>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Dispatching..." : "Create Shipment Waybill"}
            </button>
          </div>
        </form>
      </div>

      {/* Shipments Dispatch Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-500" />
            <span>Active Waybills &amp; Dispatch Board</span>
          </h2>
          <span className="text-xs text-slate-500">{shipments.length} total shipments</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading dispatch board...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Waybill</th>
                  <th className="py-3.5 px-4">Route</th>
                  <th className="py-3.5 px-4">Cargo</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Driver Assignment</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shipments.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{s.trackingNumber}</div>
                      <div className="text-xs text-slate-500">{s.customerName}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-xs font-medium text-slate-800">{s.origin}</div>
                      <div className="text-xs text-slate-500">→ {s.destination}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-xs text-slate-800 max-w-xs truncate">
                        {s.cargoDescription}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {s.weightKg} kg • {s.priority}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                        {s.status.replaceAll("_", " ")}
                      </span>
                      <div className="text-[11px] text-slate-500 mt-1">{s.currentLocation}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={s.driver?.id || ""}
                        onChange={(e) => {
                          const newDriverId = e.target.value;
                          const matchedVehicle =
                            vehicles.find((v) => v.status === "AVAILABLE")?.id ||
                            s.vehicle?.id ||
                            "";
                          handleAssignDriver(s.id, newDriverId, matchedVehicle);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="">-- Unassigned --</option>
                        {drivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(s.id)}
                        title="Delete shipment"
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
