import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { SkyCanvas } from "@/components/SkyCanvas";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "QrCodeQu — Generator QR Code Statis & Dinamis",
  description:
    "Buat QR Code kustom gratis untuk URL, Wi-Fi, vCard, WhatsApp, Email, dan Social Media dengan fitur Dynamic QR Analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-theme="dark" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body>
        <AppProvider>
          <SkyCanvas />
          <div className="app-layer flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
