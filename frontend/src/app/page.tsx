"use client";
import Link from "next/link";
import { Leaf, QrCode, Volume2, ShieldCheck, LogIn } from "lucide-react";
import { useLanguage, speakGuide } from "@/lib/i18n";

export default function HomePage() {
  const { lang, setLang, t } = useLanguage();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-white to-sage px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-green-100 bg-white p-6 shadow-sm text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-forest text-white shadow">
          <Leaf className="h-9 w-9" />
        </div>

        <h1 className="text-2xl font-extrabold text-gray-900">{t.appName}</h1>
        <p className="mt-1 text-base font-medium text-forest">{t.tagline}</p>

        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-xs font-semibold text-forest">
          <ShieldCheck className="h-4 w-4" />
          {t.offlineBadge}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {(
            [
              { code: "mr", label: "मराठी" },
              { code: "hi", label: "हिंदी" },
              { code: "en", label: "English" },
            ] as const
          ).map((item) => (
            <button
              key={item.code}
              onClick={() => setLang(item.code)}
              className={`rounded-xl py-3 text-sm font-bold transition ${
                lang === item.code
                  ? "bg-forest text-white shadow-sm"
                  : "border border-green-200 bg-sage text-gray-800 hover:bg-green-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Link
          href="/scan"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-4 text-base font-bold text-white shadow hover:bg-green-800"
        >
          <QrCode className="h-5 w-5" />
          {t.getStarted}
        </Link>

        <button
          onClick={() => speakGuide(t.voiceWelcome, lang)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-green-200 bg-sage py-3.5 text-sm font-bold text-forest hover:bg-green-100"
        >
          <Volume2 className="h-5 w-5" />
          {t.voiceGuide}
        </button>

        <div className="mt-6 border-t border-gray-100 pt-4">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
          >
            <LogIn className="h-4 w-4" />
            {t.roleLogin}
          </Link>
        </div>
      </div>
    </main>
  );
}
