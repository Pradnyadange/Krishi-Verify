"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Leaf, Wifi, WifiOff, LogIn } from "lucide-react";
import { getPendingCount, syncOfflineQueue } from "@/lib/offlineQueue";
import { API_BASE } from "@/lib/api";
import { useLanguage, Lang } from "@/lib/i18n";

export default function Navbar({ title }: { title?: string }) {
  const { lang, setLang, t } = useLanguage();
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setOnline(navigator.onLine);
    const updateStatus = async () => {
      setOnline(navigator.onLine);
      if (navigator.onLine) {
        await syncOfflineQueue(API_BASE);
      }
      setPending(await getPendingCount());
    };
    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);
    updateStatus();
    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-green-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-forest text-lg">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-white">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="truncate max-w-[140px] sm:max-w-none">{title || t.appName}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-4 text-sm font-medium text-gray-700">
          <Link href="/scan" className="hover:text-forest">{t.nav.scan}</Link>
          <Link href="/monitor" className="hover:text-forest">{t.nav.test}</Link>
          <Link href="/insights" className="hover:text-forest">{t.nav.insights}</Link>
          <Link href="/reports" className="hover:text-forest">{t.nav.reports}</Link>
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-lg border border-green-200 bg-sage px-2.5 py-1 text-xs font-bold text-forest hover:bg-green-100"
            >
              {t.nav.allFeatures}
            </button>
            {menuOpen && (
              <div
                onMouseLeave={() => setMenuOpen(false)}
                className="absolute left-0 mt-2 w-56 rounded-2xl border border-green-100 bg-white p-2 shadow-lg z-50 text-xs font-semibold text-gray-700"
              >
                <Link href="/usage" className="block rounded-lg px-3 py-2 hover:bg-sage hover:text-forest">Log Sowing (/usage)</Link>
                <Link href="/risk" className="block rounded-lg px-3 py-2 hover:bg-sage hover:text-forest">AI Risk Detection (/risk)</Link>
                <Link href="/map" className="block rounded-lg px-3 py-2 hover:bg-sage hover:text-forest">DBSCAN Cluster Map (/map)</Link>
                <Link href="/complaint" className="block rounded-lg px-3 py-2 hover:bg-sage hover:text-forest">Complaint PDF &amp; Guide</Link>
                <Link href="/dashboard" className="block rounded-lg px-3 py-2 hover:bg-sage hover:text-forest">Unified 2×3 Dashboard</Link>
                <Link href="/pilot" className="block rounded-lg px-3 py-2 hover:bg-sage hover:text-forest">Retailer &amp; FPO Pilot</Link>
                <Link href="/officer" className="block rounded-lg px-3 py-2 hover:bg-sage hover:text-forest">Officer Command Center</Link>
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-green-200 bg-sage p-0.5 text-[11px] font-bold">
            {(
              [
                { code: "mr", label: "मराठी" },
                { code: "hi", label: "हिंदी" },
                { code: "en", label: "EN" },
              ] as { code: Lang; label: string }[]
            ).map((item) => (
              <button
                key={item.code}
                onClick={() => setLang(item.code)}
                className={`rounded-md px-2 py-1 transition ${
                  lang === item.code ? "bg-forest text-white" : "text-gray-700 hover:bg-green-100"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span
            className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              online ? "bg-sage text-forest" : "bg-amber-100 text-amber-800"
            }`}
          >
            {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {online ? t.nav.online : `${t.nav.offline} (${pending})`}
          </span>

          <Link
            href="/login"
            className="inline-flex items-center gap-1 rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-800"
          >
            <LogIn className="h-3.5 w-3.5" />
            {t.nav.login}
          </Link>
        </div>
      </div>
    </header>
  );
}
