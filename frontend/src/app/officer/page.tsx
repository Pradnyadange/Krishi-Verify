"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, MapPin, ShieldAlert, Send } from "lucide-react";
import Navbar from "@/components/Navbar";
import MandiWidget from "@/components/MandiWidget";
import { apiFetch, API_BASE } from "@/lib/api";

interface AlertItem {
  id: number;
  batch_id: string;
  channel: string;
  recipient_role: string;
  message: string;
  status: string;
}

export default function OfficerDashboard() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [sseMsg, setSseMsg] = useState<string>("Listening for Vidarbha high-risk alerts...");

  useEffect(() => {
    apiFetch<{ alerts: AlertItem[] }>("/api/alerts").then((d) => setAlerts(d.alerts)).catch(() => {});
    const es = new EventSource(`${API_BASE}/api/alerts/stream`);
    es.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.type === "high_risk") {
          setSseMsg(`LIVE ALERT: Batch ${data.batch_id} Risk Score ${data.risk_score}/100 in ${data.district}`);
        }
      } catch {}
    };
    return () => es.close();
  }, []);

  async function triggerTestAlert() {
    await apiFetch("/api/alerts/dispatch", {
      method: "POST",
      body: JSON.stringify({
        batch_id: "SB2027-001",
        channel: "WhatsApp",
        recipient_role: "officer",
        template_key: "complaint_update",
        language: "en",
      }),
    });
    const d = await apiFetch<{ alerts: AlertItem[] }>("/api/alerts");
    setAlerts(d.alerts);
  }

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="DAO Command Center" />
      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-crimsonAlert">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Bell className="h-4 w-4 shrink-0" />
            <span>{sseMsg}</span>
          </div>
          <div className="flex gap-2">
            <Link href="/map" className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-gray-900 shadow-sm">
              <MapPin className="h-3.5 w-3.5 text-forest" /> DBSCAN Map
            </Link>
            <Link href="/risk" className="inline-flex items-center gap-1 rounded-xl bg-crimsonAlert px-3 py-1.5 text-xs font-bold text-white">
              <ShieldAlert className="h-3.5 w-3.5" /> AI Risk Queue
            </Link>
          </div>
        </div>

        <MandiWidget />

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-gray-900">Automated WhatsApp / SMS Alert Log</h2>
            <button onClick={triggerTestAlert} className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-3 py-2 text-xs font-bold text-white">
              <Send className="h-3.5 w-3.5" /> Dispatch DAO Alert
            </button>
          </div>
          <div className="space-y-2">
            {alerts.slice(0, 6).map((a) => (
              <div key={a.id} className="rounded-xl border border-gray-100 bg-sage p-3 text-xs">
                <div className="flex justify-between font-bold">
                  <span>{a.channel} ({a.recipient_role}) — {a.batch_id}</span>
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
