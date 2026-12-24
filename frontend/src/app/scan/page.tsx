"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, Flashlight, Search } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function ScanPage() {
  const router = useRouter();
  const [batchInput, setBatchInput] = useState("SB2027-001");
  const [scanning, setScanning] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  async function startCamera() {
    try {
      const html5Qr = new Html5Qrcode("qr-reader");
      scannerRef.current = html5Qr;
      setScanning(true);
      await html5Qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          html5Qr.stop().catch(() => {});
          router.push(`/verify/${encodeURIComponent(decodedText.trim())}`);
        },
        () => {}
      );
    } catch {
      setScanning(false);
    }
  }

  async function toggleTorch() {
    setTorchOn(!torchOn);
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!batchInput.trim()) return;
    router.push(`/verify/${encodeURIComponent(batchInput.trim())}`);
  }

  return (
    <div className="min-h-screen bg-sage">
      <Navbar title="Scan Seed QR" />
      <main className="mx-auto max-w-md px-4 py-6">
        <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm">
          <h1 className="text-xl font-extrabold text-gray-900">Scan Bag QR Code</h1>
          <p className="mt-1 text-xs text-gray-600">Point camera at the Ed25519 QR label on the seed bag.</p>

          <div id="qr-reader" className="mt-4 overflow-hidden rounded-2xl bg-gray-900 min-h-[220px] flex items-center justify-center text-white text-xs">
            {!scanning && "Camera viewfinder ready"}
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={startCamera}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-forest py-3 text-sm font-bold text-white"
            >
              <Camera className="h-4 w-4" />
              {scanning ? "Scanning..." : "Start Camera"}
            </button>
            <button
              onClick={toggleTorch}
              className={`rounded-xl border px-4 py-3 text-sm font-bold ${
                torchOn ? "bg-amberWatch text-white border-amberWatch" : "border-green-200 bg-sage text-forest"
              }`}
              aria-label="Toggle Flashlight"
            >
              <Flashlight className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleManualSubmit} className="mt-6 border-t border-gray-100 pt-5">
            <label className="block text-xs font-bold text-gray-700">Manual Batch Lookup</label>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value)}
                placeholder="e.g. SB2027-001"
                className="flex-1 rounded-xl border border-gray-300 px-3 py-2.5 text-sm font-semibold focus:border-forest focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white"
              >
                <Search className="h-4 w-4" />
                Verify
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
