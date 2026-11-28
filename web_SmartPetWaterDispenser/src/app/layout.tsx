import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Pet Water Dispenser | Smart Device Dashboard",
  description: "Real-time Telemetry, Water Reservoir Monitoring & Dual Pump Control for Smart Pet Care",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="bg-slate-100/70 text-slate-800 min-h-screen antialiased selection:bg-emerald-100 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}
