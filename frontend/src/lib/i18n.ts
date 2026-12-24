export type Lang = "mr" | "hi" | "en";

export const TRANSLATIONS: Record<Lang, Record<string, string>> = {
  mr: {
    tagline: "बियाणे तपासा. पीक वाचवा.",
    getStarted: "सुरू करा आणि QR स्कॅन करा",
    voiceGuide: "आवाज मदत",
    offlineBadge: "ऑफलाइन चालते • शेतकऱ्यांसाठी मोफत",
    roleLogin: "रोल लॉगिन",
    voiceWelcome: "कृषी व्हेरिफाय मध्ये स्वागत आहे. बियाणे तपासण्यासाठी QR स्कॅन बटण दाबा.",
  },
  hi: {
    tagline: "बीज जांचें. फसल बचाएं.",
    getStarted: "शुरू करें और QR स्कैन करें",
    voiceGuide: "आवाज़ सहायता",
    offlineBadge: "ऑफ़लाइन चलता है • किसानों के लिए मुफ़्त",
    roleLogin: "रोल लॉगिन",
    voiceWelcome: "कृषि वेरिफाई में आपका स्वागत है। बीज जांचने के लिए QR स्कैन बटन दबाएं।",
  },
  en: {
    tagline: "Verify Seeds. Protect Harvest.",
    getStarted: "Get Started & Scan QR",
    voiceGuide: "Voice Guide",
    offlineBadge: "Works Offline • Free for Farmers",
    roleLogin: "Role Login",
    voiceWelcome: "Welcome to Krishi Verify. Tap Get Started and Scan QR to verify your seed batch.",
  },
};

export function speakGuide(text: string, lang: Lang) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === "mr" ? "mr-IN" : lang === "hi" ? "hi-IN" : "en-IN";
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
}
