"use client";
import Link from "next/link";
import { QrCode, Sprout, BarChart3, ShieldAlert, MapPin, FileText } from "lucide-react";
import Navbar from "@/components/Navbar";

const MODULES = [
  { title: "1. QR & Ed25519 Verify", desc: "Scan bag QR or lookup SB2027-001", href: "/scan", icon: QrCode, badge: "Crypto Ready" },
  { title: "2. Usage & Day-5 Reminder", desc: "Log bags, acres & sowing date", href: "/usage", icon: Sprout, badge: "Stepper UI" },
  { title: "3. 100-Seed Germination", desc: "ICAR 70% standard + photo hash", href: "/monitor", icon: BarChart3, badge: "Offline-Safe" },
  { title: "4. Collective Insights", desc: "120 reports + Open-Meteo rain", href: "/insights", icon: BarChart3, badge: "Live Weather" },
  { title: "5. AI Risk Detection", desc: "Fisher exact + DBSCAN score 84/100", href: "/risk", icon: ShieldAlert, badge: "High Risk" },
  { title: "6. DBSCAN Map & PDF", desc: "PostGIS clusters + DAO complaint", href: "/map", icon: MapPin, badge: "PostGIS" },
];

export default function UnifiedDashboardPage() {
  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="Unified 2×3 Platform" />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Krishi Verify — Unified Command Grid</h1>
            <p className="text-xs text-gray-600">Vidarbha Pilot (Buldhana, Amravati, Akola)</p>
          </div>
          <Link href="/complaint" className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white">
            <FileText className="h-4 w-4" /> Evidence PDF
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.title}
                href={m.href}
                className="flex flex-col justify-between rounded-3xl border border-green-100 bg-white p-6 shadow-sm transition hover:border-forest hover:shadow"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage text-forest">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-sage px-2.5 py-0.5 text-xs font-bold text-forest">{m.badge}</span>
                  </div>
                  <h2 className="mt-4 text-lg font-extrabold text-gray-900">{m.title}</h2>
                  <p className="mt-1 text-xs text-gray-600">{m.desc}</p>
                </div>
                <span className="mt-5 text-xs font-bold text-forest">Open Module →</span>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
