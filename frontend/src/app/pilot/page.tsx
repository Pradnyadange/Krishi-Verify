"use client";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";

interface PilotData {
  summary: { pilot_farmers: number; active_retailers: number; pilot_fpos: number; total_scans: number };
  fpos: { id: number; name: string; district: string; farmer_count: number; retailer_count: number; compliance_score: number }[];
  retailers: { id: number; name: string; license_no: string; district: string; compliance_score: number; scan_count: number; flagged_lots: number }[];
}

export default function PilotPage() {
  const [data, setData] = useState<PilotData | null>(null);

  useEffect(() => {
    apiFetch<PilotData>("/api/pilot/overview").then(setData).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="Pilot Tracker" />
      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm"><div className="text-xs text-gray-500">Pilot Farmers</div><div className="text-2xl font-extrabold text-forest">{data?.summary.pilot_farmers ?? 168}</div></div>
          <div className="rounded-2xl bg-white p-4 shadow-sm"><div className="text-xs text-gray-500">Active Retailers</div><div className="text-2xl font-extrabold text-forest">{data?.summary.active_retailers ?? 12}</div></div>
          <div className="rounded-2xl bg-white p-4 shadow-sm"><div className="text-xs text-gray-500">Pilot FPOs</div><div className="text-2xl font-extrabold text-forest">{data?.summary.pilot_fpos ?? 3}</div></div>
          <div className="rounded-2xl bg-white p-4 shadow-sm"><div className="text-xs text-gray-500">Total Scans</div><div className="text-2xl font-extrabold text-forest">{data?.summary.total_scans ?? 321}</div></div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-gray-900 mb-3">Linked Retailers (12 Pilot Shops)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="py-2">Shop Name</th>
                  <th className="py-2">District</th>
                  <th className="py-2">License</th>
                  <th className="py-2">Scans</th>
                  <th className="py-2">Flagged</th>
                  <th className="py-2">Compliance</th>
                </tr>
              </thead>
              <tbody>
                {(data?.retailers || []).map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="py-2.5 font-bold">{r.name}</td>
                    <td className="py-2.5">{r.district}</td>
                    <td className="py-2.5 text-gray-500">{r.license_no}</td>
                    <td className="py-2.5">{r.scan_count}</td>
                    <td className="py-2.5 font-bold text-crimsonAlert">{r.flagged_lots}</td>
                    <td className="py-2.5 font-bold text-forest">{r.compliance_score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
