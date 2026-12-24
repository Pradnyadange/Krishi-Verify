import type { Metadata } from "next";
import "./globals.css";
import FloatingListen from "@/components/FloatingListen";
import { LanguageProvider } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Krishi Verify — Verify Seeds. Protect Harvest.",
  description: "Offline-first agricultural seed verification & quality monitoring for Vidarbha",
  manifest: "/manifest.json",
  themeColor: "#2E7D32",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
      </head>
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        <LanguageProvider>
          {children}
          <FloatingListen />
        </LanguageProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(() => {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
