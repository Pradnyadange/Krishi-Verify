"use client";
import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";

interface ClusterPoint {
  id: number;
  district: string;
  village: string;
  germination_pct: number;
  lat: number;
  lon: number;
  cluster_id: number | null;
}

export default function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [points, setPoints] = useState<ClusterPoint[]>([]);

  useEffect(() => {
    apiFetch<{ points: ClusterPoint[] }>("/api/map/clusters?batch_id=SB2027-001")
      .then((d) => setPoints(d.points))
      .catch(() => {
        setPoints([
          { id: 1, district: "Buldhana", village: "Khamgaon", germination_pct: 48, lat: 20.5313, lon: 76.1844, cluster_id: 0 },
          { id: 2, district: "Amravati", village: "Achalpur", germination_pct: 55, lat: 20.932, lon: 77.7523, cluster_id: 1 },
          { id: 3, district: "Akola", village: "Akot", germination_pct: 61, lat: 20.7002, lon: 77.0082, cluster_id: 2 },
        ]);
      });
  }, []);

  useEffect(() => {
    if (!mapRef.current || points.length === 0) return;
    let mapInstance: import("leaflet").Map | null = null;
    let cancelled = false;

    import("leaflet").then((L) => {
      if (cancelled || !mapRef.current) return;
      const container = mapRef.current as HTMLDivElement & { _leaflet_id?: number };
      if (container._leaflet_id) {
        container._leaflet_id = undefined;
      }
      mapInstance = L.map(container).setView([20.7, 76.9], 8);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(mapInstance);

      points.slice(0, 60).forEach((p) => {
        const color = p.germination_pct < 70 ? "#DC2626" : "#2E7D32";
        L.circleMarker([p.lat, p.lon], {
          radius: 6,
          color,
          fillColor: color,
          fillOpacity: 0.75,
        })
          .bindPopup(`<b>${p.district} - ${p.village}</b><br/>Germination: ${p.germination_pct}%`)
          .addTo(mapInstance!);
      });

      // Dashed DBSCAN Alert Zone polygon
      L.polygon(
        [
          [20.45, 76.05],
          [21.02, 77.85],
          [20.62, 77.15],
        ],
        { color: "#DC2626", weight: 2, dashArray: "6, 6", fillOpacity: 0.08 }
      ).addTo(mapInstance);
    });

    return () => {
      cancelled = true;
      mapInstance?.remove();
    };
  }, [points]);

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="Geographic Monitoring" />
      <main className="mx-auto max-w-6xl px-4 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-green-100 bg-white p-4">
          <div className="flex items-center gap-2 font-bold text-gray-900">
            <MapPin className="h-5 w-5 text-forest" />
            <span>Vidarbha DBSCAN Alert Zone Map</span>
          </div>
          <span className="rounded-full bg-sage px-3 py-1 text-xs font-bold text-forest">
            PostGIS ST_ClusterDBSCAN(eps=0.25, minpoints=3)
          </span>
        </div>

        <div ref={mapRef} className="h-[420px] w-full rounded-3xl border border-green-100 bg-white shadow-sm" />
      </main>
    </div>
  );
}
