"use client";
import { useState } from "react";
import { Store, Flag, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function RetailerDashboard() {
  const [flagged, setFlagged] = useState(false);

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="Retailer Dashboard" />
      <main className="mx-auto max-w-4xl px-4 py-6 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="text-xs text-gray-500">Compliance Score</div>
            <div className="text-2xl font-extrabold text-forest">95.0%</div>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="text-xs text-gray-500">Customer Scans</div>
            <div className="text-2xl font-extrabold text-gray-900">42</div>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="text-xs text-gray-500">Assigned Stock</div>
            <div className="text-2xl font-extrabold text-gray-900">2 Batches</div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-gray-900">
            <Store className="h-5 w-5 text-forest" />
            <span>Assigned Seed Stock & Pre-Sale Verification</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-100 bg-sage p-4">
            <div>
              <div className="font-bold text-gray-900">SB2027-001 — Soybean JS-335</div>
              <div className="text-xs text-gray-600">Ed25519 Verified • Expiry: 2027-11-30</div>
            </div>
            <button
              onClick={() => setFlagged(!flagged)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                flagged ? "bg-crimsonAlert text-white" : "bg-amberWatch text-white"
              }`}
            >
              <Flag className="h-4 w-4" />
              {flagged ? "Suspect Lot Flagged" : "Flag Suspect Lot"}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-green-100 bg-white p-4">
            <div>
              <div className="font-bold text-gray-900">SB2027-002 — Soybean MAUS-71</div>
              <div className="text-xs text-gray-600">Ed25519 Verified • Expiry: 2027-12-15</div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1 text-xs font-bold text-forest">
              <ShieldCheck className="h-4 w-4" /> Cleared for Sale
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
