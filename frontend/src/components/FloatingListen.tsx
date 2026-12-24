"use client";
import { Volume2 } from "lucide-react";
import { speakGuide, useLanguage } from "@/lib/i18n";

export default function FloatingListen() {
  const { lang, t } = useLanguage();

  return (
    <button
      onClick={() => speakGuide(t.voiceWelcome, lang)}
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-forest px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-green-800 active:scale-95 transition"
      aria-label="Listen Voice Guide"
    >
      <Volume2 className="h-5 w-5" />
      <span>{t.voiceGuide}</span>
    </button>
  );
}
