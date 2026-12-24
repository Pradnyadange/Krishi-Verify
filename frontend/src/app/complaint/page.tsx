"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FileDown, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import {
  downloadComplaintPdf,
  getLatestGerminationPct,
  saveComplaintRecord,
} from "@/lib/reportsStore";

const TIMELINE = [
  { step: "1. Proof Ready", desc: "Official seed check, 100-seed test & rain check attached." },
  { step: "2. Sent to Officer", desc: "Give this letter to District Agriculture Officer (Buldhana)." },
  { step: "3. Field Check", desc: "Agriculture Officer visits your field to verify." },
  { step: "4. Help & Refund", desc: "Track status in My Reports." },
];

export default function ComplaintPage() {
  const [farmerName, setFarmerName] = useState("Rameshwar Patil");
  const [district, setDistrict] = useState("Buldhana");
  const [germPct, setGermPct] = useState(58);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setGermPct(getLatestGerminationPct());
  }, []);

  function handleDownload() {
    const record = {
      caseId: `KV-${district.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      batchId: "SB2027-001",
      farmerName,
      district,
      germinationPct: germPct,
      status: "Saved" as const,
      createdAt: new Date().toLocaleDateString(),
    };
    saveComplaintRecord(record);
    downloadComplaintPdf(record);
    setSavedBanner(true);
  }

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="Complaint Letter" />
      <main className="mx-auto max-w-3xl px-4 py-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm space-y-4">
          <h1 className="text-xl font-extrabold text-gray-900">
            Ready-to-Submit Complaint Letter (Marathi + English)
          </h1>
          <p className="text-xs text-gray-600">
            For District Agriculture Officer ({district})
          </p>

          <div className="space-y-2 text-xs font-semibold text-gray-700">
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-forest" /> Official Seed Bag Check ✓</div>
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-forest" /> Purchase Bill &amp; Bag Tag Kept ✓</div>
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-forest" /> 100-Seed Test: {germPct} out of 100 sprouted</div>
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-forest" /> Rain Check: Normal Rain ✓</div>
          </div>

          <input
            type="text"
            value={farmerName}
            onChange={(e) => setFarmerName(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold"
            placeholder="Farmer Name"
          />
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold"
          >
            <option value="Buldhana">Buldhana</option>
            <option value="Amravati">Amravati</option>
            <option value="Akola">Akola</option>
          </select>

          <button
            onClick={handleDownload}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3.5 text-sm font-bold text-white shadow hover:bg-green-800"
          >
            <FileDown className="h-4 w-4" />
            Download Bilingual PDF
          </button>

          {savedBanner && (
            <div className="rounded-2xl bg-sage p-4 text-center space-y-2 border border-green-200">
              <div className="text-sm font-extrabold text-forest">Complaint PDF Saved! ✓</div>
              <Link href="/reports" className="inline-block rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white">
                View My Reports
              </Link>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-gray-900">How to Submit</h2>
          <div className="mt-4 space-y-4 border-l-2 border-forest pl-4">
            {TIMELINE.map((t) => (
              <div key={t.step}>
                <div className="text-sm font-bold text-gray-900">{t.step}</div>
                <div className="text-xs text-gray-600">{t.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
