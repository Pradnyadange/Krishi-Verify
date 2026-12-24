"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { User, Store, Users, ShieldAlert } from "lucide-react";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";

const ROLES = [
  { id: "farmer", title: "Farmer (शेतकरी)", desc: "Scan QR, 100-seed test, Mandi prices & PDF complaint", icon: User, route: "/farmer" },
  { id: "retailer", title: "Retailer (विक्रेता)", desc: "Verify seed stock, flag suspect lots & compliance score", icon: Store, route: "/retailer" },
  { id: "fpo", title: "FPO Manager", desc: "Monitor 100–200 pilot farmers & 10–15 linked retailers", icon: Users, route: "/fpo" },
  { id: "officer", title: "District Agriculture Officer", desc: "Vidarbha DBSCAN map, AI Risk queue & live alerts", icon: ShieldAlert, route: "/officer" },
];

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleRoleLogin(roleId: string, route: string) {
    setLoading(roleId);
    try {
      const res = await apiFetch<{ access_token: string; role: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ role: roleId, district: "Buldhana" }),
      });
      localStorage.setItem("kv_token", res.access_token);
      localStorage.setItem("kv_role", res.role);
    } catch {
      localStorage.setItem("kv_role", roleId);
    }
    router.push(route);
  }

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="Role Login" />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-extrabold text-gray-900">Select Your Role</h1>
        <p className="mt-1 text-sm text-gray-600">One-click demo access for Vidarbha Pilot (Buldhana, Amravati, Akola)</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {ROLES.map((r) => {
            const Icon = r.icon;
            return (
              <button
                key={r.id}
                onClick={() => handleRoleLogin(r.id, r.route)}
                disabled={loading === r.id}
                className="flex flex-col items-start rounded-2xl border border-green-100 bg-white p-5 text-left shadow-sm transition hover:border-forest hover:shadow"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage text-forest">
                  <Icon className="h-6 w-6" />
                </span>
                <h2 className="mt-3 text-lg font-bold text-gray-900">{r.title}</h2>
                <p className="mt-1 text-xs text-gray-600">{r.desc}</p>
                <span className="mt-4 text-xs font-bold text-forest">
                  {loading === r.id ? "Signing in..." : "Enter Dashboard →"}
                </span>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
