"use client";
import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Camera, ThumbsUp, AlertTriangle, XCircle, Volume2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";
import { enqueueOffline } from "@/lib/offlineQueue";
import { saveTestReport } from "@/lib/reportsStore";
import { speakGuide, useLanguage } from "@/lib/i18n";

const STATUS_PILLS = ["Healthy", "Weak / Uneven", "Failed"] as const;

export default function MonitorPage() {
  const { lang } = useLanguage();
  const [tested, setTested] = useState(100);
  const [sprouted, setSprouted] = useState(58);
  const [growthStatus, setGrowthStatus] = useState<string>("Weak / Uneven");
  const [photoHash, setPhotoHash] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const pct = Math.round((sprouted / Math.max(tested, 1)) * 100);
  const isPass = pct >= 70;
  const isBad = pct < 50;

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoDataUrl(reader.result as string);
    reader.readAsDataURL(file);

    const buf = await file.arrayBuffer();
    const hashBuf = await crypto.subtle.digest("SHA-256", buf);
    const hex = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, "0")).join("");
    setPhotoHash(hex.slice(0, 16));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const statusLabel = isPass ? "Good Seed" : isBad ? "Bad Seed" : "Weak Seed";
    saveTestReport({
      id: `T-${Date.now()}`,
      batchId: "SB2027-001",
      date: new Date().toLocaleDateString(),
      tested,
      sprouted,
      pct,
      status: statusLabel,
      photoDataUrl,
    });

    const payload = {
      batch_id: "SB2027-001",
      district: "Buldhana",
      village: "Khamgaon",
      seeds_tested: tested,
      seeds_sprouted: sprouted,
      growth_status: growthStatus,
      photo_hash: photoHash,
      lat: 20.5313,
      lon: 76.1844,
    };
    try {
      await apiFetch("/api/monitor", { method: "POST", body: JSON.stringify(payload) });
    } catch {
      await enqueueOffline("/api/monitor", payload);
    }
    setSubmitted(true);
  }

  const spokenSummary = isPass
    ? `Out of ${tested} seeds, ${sprouted} sprouted. This is good seed.`
    : `Out of ${tested} seeds, ${sprouted} sprouted. This is low. Tap the green button to save your complaint letter.`;

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="100-Seed Test" />
      <main className="mx-auto max-w-md px-4 py-6">
        {submitted ? (
          <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm text-center space-y-4">
            <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${isPass ? "bg-sage text-forest" : isBad ? "bg-red-50 text-crimsonAlert" : "bg-amber-50 text-amberWatch"}`}>
              {isPass ? <ThumbsUp className="h-8 w-8" /> : isBad ? <XCircle className="h-8 w-8" /> : <AlertTriangle className="h-8 w-8" />}
            </div>
            <h1 className="text-xl font-extrabold text-gray-900">
              {sprouted} out of {tested} sprouted
            </h1>
            <p className="text-sm font-semibold text-gray-600">
              {isPass ? "Good Seed ✓ (70+ sprouted)" : "Low Sprouting (Good seeds need 70+)"}
            </p>

            <button
              onClick={() => speakGuide(spokenSummary, lang)}
              className="mx-auto inline-flex items-center gap-1.5 rounded-xl bg-sage px-4 py-2 text-xs font-bold text-forest"
            >
              <Volume2 className="h-4 w-4" /> Listen Result
            </button>

            <div className="pt-2 space-y-2.5">
              <Link href="/reports" className="block w-full rounded-2xl border border-green-200 bg-sage py-3.5 text-sm font-bold text-forest">
                View My Reports
              </Link>
              {!isPass && (
                <Link href="/complaint" className="block w-full rounded-2xl bg-forest py-3.5 text-sm font-bold text-white shadow">
                  Make Complaint Letter (Free)
                </Link>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm space-y-5">
            <div>
              <h1 className="text-xl font-extrabold text-gray-900">100-Seed Test</h1>
              <p className={`mt-1 text-xs font-extrabold ${isPass ? "text-forest" : "text-crimsonAlert"}`}>
                {sprouted} out of {tested} sprouted {isPass ? "(Good ✓)" : "(Low — Good seeds need 70+)"}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600">Seeds Tested</label>
              <div className="mt-1.5 flex items-center justify-between rounded-2xl border border-green-200 bg-sage p-2">
                <button type="button" onClick={() => setTested(Math.max(10, tested - 10))} className="rounded-xl bg-white p-3 text-forest shadow-sm"><Minus className="h-5 w-5" /></button>
                <span className="text-2xl font-extrabold">{tested}</span>
                <button type="button" onClick={() => setTested(tested + 10)} className="rounded-xl bg-white p-3 text-forest shadow-sm"><Plus className="h-5 w-5" /></button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600">Seeds Sprouted</label>
              <div className="mt-1.5 flex items-center justify-between rounded-2xl border border-green-200 bg-sage p-2">
                <button type="button" onClick={() => setSprouted(Math.max(0, sprouted - 1))} className="rounded-xl bg-white p-3 text-forest shadow-sm"><Minus className="h-5 w-5" /></button>
                <span className="text-2xl font-extrabold">{sprouted}</span>
                <button type="button" onClick={() => setSprouted(Math.min(tested, sprouted + 1))} className="rounded-xl bg-white p-3 text-forest shadow-sm"><Plus className="h-5 w-5" /></button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">How Do Sprouts Look?</label>
              <div className="grid grid-cols-3 gap-2">
                {STATUS_PILLS.map((pill) => (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => setGrowthStatus(pill)}
                    className={`rounded-xl py-2.5 px-2 text-xs font-bold border ${
                      growthStatus === pill ? "bg-forest text-white border-forest" : "bg-sage text-gray-800 border-green-200"
                    }`}
                  >
                    {pill}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-green-200 bg-sage p-4 text-xs font-bold text-forest">
                <Camera className="h-5 w-5" />
                <span>{photoHash ? "Photo Saved ✓" : "Take Photo of Sprouts"}</span>
                <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
              </label>
            </div>

            <button type="submit" className="w-full rounded-2xl bg-forest py-3.5 text-sm font-bold text-white shadow hover:bg-green-800">
              Submit Germination Report
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
