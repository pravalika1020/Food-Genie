import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingCraveAI } from "@/components/ai/FloatingCraveAI";
import { TasteProfileModal } from "@/components/ai/TasteProfileModal";
import { StickyCartBar } from "@/components/cart/StickyCartBar";

export const metadata: Metadata = {
  title: "CraveCraft — Good Food. Great Prices. Zero Hassle.",
  description:
    "AI-powered Pan-India food ordering and delivery platform. Free delivery at ₹99+, instant checkout, and smart CraveAI recommendations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#172554]">
        <AppProvider>
          <Navbar />
          <main className="flex-1 pb-20 md:pb-16">{children}</main>
          <Footer />
          <StickyCartBar />
          <FloatingCraveAI />
          <TasteProfileModal />
        </AppProvider>
      </body>
    </html>
  );
}
