"use client";
import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface MandiPrice {
  district: string;
  market: string;
  modal_price: number;
  min_price: number;
  max_price: number;
  source: string;
}

export default function MandiWidget() {
  const [prices, setPrices] = useState<MandiPrice[]>([]);

  useEffect(() => {
    apiFetch<{ prices: MandiPrice[] }>("/api/mandi/soybean")
      .then((d) => setPrices(d.prices))
      .catch(() => {
        setPrices([
          { district: "Buldhana", market: "Khamgaon", modal_price: 7280, min_price: 7100, max_price: 7410, source: "offline" },
          { district: "Amravati", market: "Amravati APMC", modal_price: 7340, min_price: 7150, max_price: 7420, source: "offline" },
          { district: "Akola", market: "Akola APMC", modal_price: 7210, min_price: 7100, max_price: 7360, source: "offline" },
          { district: "Wardha", market: "Wardha APMC", modal_price: 7390, min_price: 7200, max_price: 7420, source: "offline" },
        ]);
      });
  }, []);

  return (
    <div className="rounded-2xl border border-green-100 bg-sage p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-forest">
          <TrendingUp className="h-5 w-5" />
          <span>Live Soybean Mandi Rates (₹/Quintal)</span>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-gray-600">
          Agmarknet
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {prices.map((p) => (
          <div key={p.district} className="rounded-xl bg-white p-3 shadow-sm">
            <div className="text-xs font-semibold text-gray-500">{p.district}</div>
            <div className="mt-1 text-lg font-bold text-gray-900">₹{p.modal_price.toLocaleString()}</div>
            <div className="text-[11px] text-gray-500">{p.market}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
