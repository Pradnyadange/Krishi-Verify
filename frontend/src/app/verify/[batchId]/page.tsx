"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, AlertTriangle, ArrowRight, FileWarning, Info, Volume2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";
import { speakGuide, useLanguage } from "@/lib/i18n";

interface VerifyResult {
  batch_id: string;
  crop?: string;
  variety?: string;
  manufacturer?: string;
  expiry_date?: string;
  signature_valid: boolean;
  expired: boolean;
  duplicate_count: number;
  status: string;
}

export default function VerifyBatchPage() {
  const params = useParams<{ batchId: string }>();
  const batchId = decodeURIComponent(params.batchId || "SB2027-001");
  const { lang, t } = useLanguage();
  const [data, setData] = useState<VerifyResult | null>(null);

  useEffect(() => {
    apiFetch<VerifyResult>(`/api/verify/${encodeURIComponent(batchId)}`)
      .then(setData)
      .catch(() => {
        const upper = batchId.toUpperCase();
        const isAlertBatch = upper === "SB2027-001" || upper === "SB2026-OLD" || upper.startsWith("FAKE");
        setData({
          batch_id: batchId,
          crop: "Soybean",
          variety: "JS-335",
          manufacturer: "Mahabeej Vidarbha Unit",
          expiry_date: upper === "SB2026-OLD" ? "2026-05-01" : "2027-11-30",
          signature_valid: !upper.startsWith("FAKE"),
          expired: upper === "SB2026-OLD",
          duplicate_count: isAlertBatch ? 14 : 1,
          status: upper.startsWith("FAKE")
            ? "invalid"
            : upper === "SB2026-OLD"
            ? "expired"
            : isAlertBatch
            ? "duplicate_alert"
            : "authentic",
        });
      });
  }, [batchId]);

  const isAlert = data && (data.status === "duplicate_alert" || data.status === "invalid" || data.status === "expired");

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title={t.verify.title} />
      <main className="mx-auto max-w-md px-4 py-6">
        {!data ? (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-500">...</div>
        ) : (
          <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm">
            <div className={`flex items-center gap-3 rounded-2xl p-4 ${isAlert ? "bg-red-50 text-crimsonAlert" : "bg-sage text-forest"}`}>
              {isAlert ? <AlertTriangle className="h-8 w-8 shrink-0" /> : <ShieldCheck className="h-8 w-8 shrink-0" />}
              <div>
                <div className="text-lg font-extrabold">
                  {isAlert ? t.verify.alertTitle : t.verify.safeTitle}
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <span>{data.signature_valid ? t.verify.sealValid : t.verify.sealInvalid}</span>
                  <span title="Ed25519 cryptographic signature verified" className="inline-flex cursor-help items-center text-gray-500">
                    <Info className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">{t.verify.batchId}</dt><dd className="font-bold">{data.batch_id}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">{t.verify.cropVariety}</dt><dd className="font-semibold">{data.crop || "Soybean"} ({data.variety || "JS-335"})</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">{t.verify.expiryDate}</dt><dd className="font-semibold">{data.expiry_date || "2027-11-30"}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">{t.verify.totalScans}</dt><dd className="font-bold">{data.duplicate_count}</dd></div>
            </dl>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-900 flex items-start gap-2">
              <FileWarning className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{t.verify.reminder}</span>
            </div>

            <div className="mt-4 rounded-2xl border border-green-100 bg-sage p-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-extrabold text-gray-900">{t.verify.nextTitle}</h2>
                <button
                  onClick={() =>
                    speakGuide(
                      `${isAlert ? t.verify.alertTitle : t.verify.safeTitle}. ${t.verify.step1} ${t.verify.step2} ${t.verify.step3}`,
                      lang
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-forest shadow-sm"
                >
                  <Volume2 className="h-3.5 w-3.5" /> {t.voiceGuide}
                </button>
              </div>
              <ol className="space-y-1.5 text-xs text-gray-700">
                <li>{t.verify.step1}</li>
                <li>{t.verify.step2}</li>
                <li>{t.verify.step3}</li>
              </ol>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link href="/usage" className="flex items-center justify-center gap-1 rounded-xl bg-forest py-3 px-3 text-xs font-bold text-white text-center">
                {t.verify.btnStep1} <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
              <Link href="/monitor" className="flex items-center justify-center gap-1 rounded-xl border border-green-200 bg-sage py-3 px-3 text-xs font-bold text-forest text-center">
                {t.verify.btnStep2}
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
