import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { MobileNav } from "@/components/layout/MobileNav";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { TradingBackground } from "@/components/ui/TradingBackground";

export const metadata: Metadata = {
  title: "TradeSphere | Professional Trading Journal",
  description: "A premium trading journal for Forex & Crypto traders.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans min-h-screen bg-background text-foreground flex antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <TradingBackground />
          {/* Desktop Sidebar */}
          <Sidebar />
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden relative">
          <TopNav />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
            {children}
          </main>
        </div>

        {/* Mobile Navigation */}
        <MobileNav />
        </ThemeProvider>
      </body>
    </html>
  );
}
