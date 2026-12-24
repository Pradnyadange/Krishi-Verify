"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import MandiWidget from "@/components/MandiWidget";
import { apiFetch } from "@/lib/api";

interface AlertItem {
  id: number;
  batch_id: string;
  channel: string;
  recipient_role: string;
  message: string;
  status: string;
}

export default function FPODashboard() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    apiFetch<{ alerts: AlertItem[] }>("/api/alerts").then((d) => setAlerts(d.alerts)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="FPO Dashboard" />
      <main className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm"><div className="text-xs text-gray-500">Pilot Farmers</div><div className="text-2xl font-extrabold text-forest">168</div></div>
          <div className="rounded-2xl bg-white p-4 shadow-sm"><div className="text-xs text-gray-500">Linked Retailers</div><div className="text-2xl font-extrabold text-forest">12</div></div>
          <div className="rounded-2xl bg-white p-4 shadow-sm"><div className="text-xs text-gray-500">Pilot FPOs</div><div className="text-2xl font-extrabold text-forest">3</div></div>
          <div className="rounded-2xl bg-white p-4 shadow-sm"><div className="text-xs text-gray-500">Flagged Batches</div><div className="text-2xl font-extrabold text-crimsonAlert">1</div></div>
        </div>

        <MandiWidget />

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-extrabold text-gray-900">SMS / WhatsApp Alert History</h2>
            <Link href="/pilot" className="text-xs font-bold text-forest hover:underline">View 12 Retailers →</Link>
          </div>
          <div className="space-y-2">
            {alerts.slice(0, 5).map((a) => (
              <div key={a.id} className="rounded-xl border border-gray-100 bg-sage p-3 text-xs">
                <div className="flex justify-between font-bold">
                  <span>{a.channel} → {a.recipient_role}</span>
                  <span className="text-forest">{a.status}</span>
                </div>
                <p className="mt-1 text-gray-700">{a.message}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
