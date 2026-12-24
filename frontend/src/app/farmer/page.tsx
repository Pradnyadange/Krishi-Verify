"use client";
import Link from "next/link";
import { QrCode, Sprout, BarChart3, FileDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import MandiWidget from "@/components/MandiWidget";

export default function FarmerDashboard() {
  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="Farmer Dashboard" />
      <main className="mx-auto max-w-4xl px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link href="/scan" className="flex flex-col items-center justify-center rounded-2xl bg-forest p-5 text-white shadow-sm">
            <QrCode className="h-7 w-7 mb-2" />
            <span className="text-sm font-bold">Scan Seed QR</span>
          </Link>
          <Link href="/usage" className="flex flex-col items-center justify-center rounded-2xl bg-white p-5 text-gray-900 shadow-sm border border-green-100">
            <Sprout className="h-7 w-7 mb-2 text-forest" />
            <span className="text-sm font-bold">Log Usage</span>
          </Link>
          <Link href="/monitor" className="flex flex-col items-center justify-center rounded-2xl bg-white p-5 text-gray-900 shadow-sm border border-green-100">
            <BarChart3 className="h-7 w-7 mb-2 text-forest" />
            <span className="text-sm font-bold">100-Seed Test</span>
          </Link>
          <Link href="/complaint" className="flex flex-col items-center justify-center rounded-2xl bg-white p-5 text-crimsonAlert shadow-sm border border-red-100">
            <FileDown className="h-7 w-7 mb-2" />
            <span className="text-sm font-bold">Complaint PDF</span>
          </Link>
          <Link href="/reports" className="col-span-2 sm:col-span-4 flex items-center justify-center rounded-2xl border border-green-200 bg-white p-4 text-forest shadow-sm font-bold text-sm">
            View My Reports (Tests &amp; Complaints) →
          </Link>
        </div>

        <MandiWidget />
      </main>
    </div>
  );
}
