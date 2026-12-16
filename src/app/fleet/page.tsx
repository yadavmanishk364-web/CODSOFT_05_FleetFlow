"use client";

import { useEffect, useState } from "react";
import { Truck, Warehouse as WarehouseIcon, Fuel, PlusCircle } from "lucide-react";

type Vehicle = {
  id: string;
  plateNumber: string;
  model: string;
  type: string;
  capacityKg: number;
  fuelLevel: number;
  status: string;
  currentCity: string;
  driver: { name: string; phone: string | null } | null;
};

type Warehouse = {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  capacity: number;
  usedStock: number;
  managerName: string;
  status: string;
};

export default function FleetAndWarehousesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  const [vForm, setVForm] = useState({
    plateNumber: "",
    model: "",
    type: "Heavy Container Truck",
    capacityKg: "12000",
    currentCity: "Patna",
  });

  const [wForm, setWForm] = useState({
    name: "",
    code: "",
    city: "",
    state: "Bihar",
    capacity: "10000",
    usedStock: "2500",
    managerName: "",
  });

  async function loadFleet() {
    const res = await fetch("/api/fleet");
    const data = await res.json();
    setVehicles(data.vehicles || []);
    setWarehouses(data.warehouses || []);
  }

  useEffect(() => {
    loadFleet();
  }, []);

  async function handleAddVehicle(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/fleet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...vForm, resourceType: "VEHICLE" }),
    });
    if (res.ok) {
      setVForm({
        plateNumber: "",
        model: "",
        type: "Heavy Container Truck",
        capacityKg: "12000",
        currentCity: "Patna",
      });
      await loadFleet();
    }
  }

  async function handleAddWarehouse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/fleet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...wForm, resourceType: "WAREHOUSE" }),
    });
    if (res.ok) {
      setWForm({
        name: "",
        code: "",
        city: "",
        state: "Bihar",
        capacity: "10000",
        usedStock: "2500",
        managerName: "",
      });
      await loadFleet();
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Fleet Vehicles &amp; Regional Warehouses
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Monitor active commercial trucks, fuel levels, payload capacities, and fulfillment hubs.
        </p>
      </div>

      {/* Vehicles Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Truck className="w-5 h-5 text-amber-500" />
          <span>Active Fleet Registry ({vehicles.length})</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-base text-slate-900">{v.plateNumber}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    v.status === "ON_ROUTE"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {v.status.replaceAll("_", " ")}
                </span>
              </div>
              <div>
                <div className="font-semibold text-sm text-slate-800">{v.model}</div>
                <div className="text-xs text-slate-500">
                  {v.type} • Max {v.capacityKg.toLocaleString()} kg
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span>Location: {v.currentCity}</span>
                <span className="flex items-center gap-1 font-semibold">
                  <Fuel className="w-3.5 h-3.5 text-amber-500" />
                  {v.fuelLevel}%
                </span>
              </div>
              <div className="text-xs text-slate-500">
                Driver: <strong className="text-slate-800">{v.driver?.name || "Standby"}</strong>
              </div>
            </div>
          ))}
        </div>

        {/* Add Vehicle Form */}
        <form
          onSubmit={handleAddVehicle}
          className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-center"
        >
          <input
            required
            placeholder="Plate (e.g. BR-01-XY-1234)"
            value={vForm.plateNumber}
            onChange={(e) => setVForm({ ...vForm, plateNumber: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            required
            placeholder="Model (e.g. Tata Signa)"
            value={vForm.model}
            onChange={(e) => setVForm({ ...vForm, model: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="number"
            placeholder="Capacity (kg)"
            value={vForm.capacityKg}
            onChange={(e) => setVForm({ ...vForm, capacityKg: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            placeholder="Base City"
            value={vForm.currentCity}
            onChange={(e) => setVForm({ ...vForm, currentCity: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-amber-400" />
            <span>Add Vehicle</span>
          </button>
        </form>
      </section>

      {/* Warehouses Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <WarehouseIcon className="w-5 h-5 text-amber-500" />
          <span>Fulfillment Hubs &amp; Warehouses ({warehouses.length})</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {warehouses.map((w) => {
            const pct = Math.min(100, Math.round((w.usedStock / w.capacity) * 100));
            return (
              <div
                key={w.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-slate-100 text-slate-800">
                    {w.code}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">{w.status}</span>
                </div>
                <div>
                  <div className="font-bold text-base text-slate-900">{w.name}</div>
                  <div className="text-xs text-slate-500">
                    {w.city}, {w.state} • Manager: {w.managerName}
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                    <span>Storage Utilization</span>
                    <span>
                      {w.usedStock.toLocaleString()} / {w.capacity.toLocaleString()} units ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Warehouse Form */}
        <form
          onSubmit={handleAddWarehouse}
          className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-center"
        >
          <input
            required
            placeholder="Warehouse Name"
            value={wForm.name}
            onChange={(e) => setWForm({ ...wForm, name: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            required
            placeholder="Hub Code (WH-BTH-04)"
            value={wForm.code}
            onChange={(e) => setWForm({ ...wForm, code: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            required
            placeholder="City"
            value={wForm.city}
            onChange={(e) => setWForm({ ...wForm, city: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            placeholder="Manager Name"
            value={wForm.managerName}
            onChange={(e) => setWForm({ ...wForm, managerName: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-amber-400" />
            <span>Add Hub</span>
          </button>
        </form>
      </section>
    </div>
  );
}
