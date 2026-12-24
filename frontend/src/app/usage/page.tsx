"use client";
import { useState } from "react";
import { Minus, Plus, Calendar, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";
import { enqueueOffline } from "@/lib/offlineQueue";

export default function UsagePage() {
  const [bags, setBags] = useState(4);
  const [acres, setAcres] = useState(2.5);
  const [crop, setCrop] = useState("Soybean");
  const [sowingDate, setSowingDate] = useState("2026-06-18");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const day5Date = (() => {
    const d = new Date(sowingDate);
    if (isNaN(d.getTime())) return "";
    d.setDate(d.getDate() + 5);
    return d.toISOString().split("T")[0];
  })();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      batch_id: "SB2027-001",
      quantity_bags: bags,
      field_area_acres: acres,
      crop,
      sowing_date: sowingDate,
    };
    try {
      const res = await apiFetch<{ message: string }>("/api/usage", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setSavedMsg(res.message);
    } catch {
      await enqueueOffline("/api/usage", payload);
      setSavedMsg(`Saved offline! Day 5 test reminder: ${day5Date}`);
    }
  }

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="Usage Tracking" />
      <main className="mx-auto max-w-md px-4 py-6">
        <form onSubmit={handleSubmit} className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm space-y-5">
          <h1 className="text-xl font-extrabold text-gray-900">Seed Usage & Sowing</h1>

          {/* Quantity Used Stepper */}
          <div>
            <label className="block text-xs font-bold text-gray-600">Quantity Used (Bags)</label>
            <div className="mt-2 flex items-center justify-between rounded-2xl border border-green-200 bg-sage p-2">
              <button type="button" onClick={() => setBags(Math.max(1, bags - 1))} className="rounded-xl bg-white p-3 text-forest shadow-sm"><Minus className="h-5 w-5" /></button>
              <span className="text-2xl font-extrabold text-gray-900">{bags}</span>
              <button type="button" onClick={() => setBags(bags + 1)} className="rounded-xl bg-white p-3 text-forest shadow-sm"><Plus className="h-5 w-5" /></button>
            </div>
          </div>

          {/* Field Area Stepper */}
          <div>
            <label className="block text-xs font-bold text-gray-600">Field Area (Acres)</label>
            <div className="mt-2 flex items-center justify-between rounded-2xl border border-green-200 bg-sage p-2">
              <button type="button" onClick={() => setAcres(Math.max(0.5, +(acres - 0.5).toFixed(1)))} className="rounded-xl bg-white p-3 text-forest shadow-sm"><Minus className="h-5 w-5" /></button>
              <span className="text-2xl font-extrabold text-gray-900">{acres}</span>
              <button type="button" onClick={() => setAcres(+(acres + 0.5).toFixed(1))} className="rounded-xl bg-white p-3 text-forest shadow-sm"><Plus className="h-5 w-5" /></button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600">Crop</label>
              <select value={crop} onChange={(e) => setCrop(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm font-semibold">
                <option value="Soybean">Soybean</option>
                <option value="Cotton">Cotton</option>
                <option value="Tur">Tur (Pigeon Pea)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600">Sowing Date</label>
              <input type="date" value={sowingDate} onChange={(e) => setSowingDate(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold" />
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-sage p-3 text-xs font-semibold text-forest">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>Auto Day-5 100-Seed Test Reminder: <strong>{day5Date}</strong></span>
          </div>

          <button type="submit" className="w-full rounded-2xl bg-forest py-3.5 text-sm font-bold text-white shadow hover:bg-green-800">
            Save Usage & Set Reminder
          </button>

          {savedMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-xs font-bold text-forest">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}
        </form>
      </main>
    </div>
  );
}
