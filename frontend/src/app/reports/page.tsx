"use client";
import { useEffect, useState } from "react";
import { FileDown, ThumbsUp, AlertTriangle, XCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import {
  downloadComplaintPdf,
  getSavedComplaints,
  getSavedTests,
  SavedComplaint,
  SavedTest,
} from "@/lib/reportsStore";

export default function ReportsPage() {
  const [tests, setTests] = useState<SavedTest[]>([]);
  const [complaints, setComplaints] = useState<SavedComplaint[]>([]);

  useEffect(() => {
    setTests(getSavedTests());
    setComplaints(getSavedComplaints());
  }, []);

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="My Reports" />
      <main className="mx-auto max-w-4xl px-4 py-6 space-y-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h1 className="text-lg font-extrabold text-gray-900 mb-4">My 100-Seed Tests</h1>
          {tests.length === 0 ? (
            <p className="text-xs text-gray-500">No tests saved yet. Run a 100-Seed Test to see it here.</p>
          ) : (
            <div className="space-y-3">
              {tests.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-2xl border border-green-100 bg-sage p-4">
                  <div className="flex items-center gap-3">
                    {t.photoDataUrl && (
                      <img src={t.photoDataUrl} alt="Sprouts" className="h-12 w-12 rounded-xl object-cover border" />
                    )}
                    <div>
                      <div className="text-sm font-bold text-gray-900">{t.batchId} • {t.date}</div>
                      <div className="text-xs text-gray-700">{t.sprouted} out of {t.tested} sprouted</div>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    t.status === "Good Seed" ? "bg-green-100 text-forest" : t.status === "Bad Seed" ? "bg-red-100 text-crimsonAlert" : "bg-amber-100 text-amber-800"
                  }`}>
                    {t.status === "Good Seed" ? <ThumbsUp className="h-3.5 w-3.5" /> : t.status === "Bad Seed" ? <XCircle className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-gray-900 mb-4">My Complaints</h2>
          {complaints.length === 0 ? (
            <p className="text-xs text-gray-500">No complaint letters generated yet.</p>
          ) : (
            <div className="space-y-3">
              {complaints.map((c) => (
                <div key={c.caseId} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-100 bg-sage p-4">
                  <div>
                    <div className="text-sm font-bold text-gray-900">{c.caseId} — {c.district}</div>
                    <div className="text-xs text-gray-600">Status: {c.status} • {c.germinationPct}% sprouted</div>
                  </div>
                  <button
                    onClick={() => downloadComplaintPdf(c)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-3 py-2 text-xs font-bold text-white"
                  >
                    <FileDown className="h-3.5 w-3.5" /> Download PDF Again
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
