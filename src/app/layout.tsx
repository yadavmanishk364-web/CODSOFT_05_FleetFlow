import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "FleetFlow | Logistics & Fleet Management Platform",
  description:
    "Real-time logistics management platform for shipments, drivers, vehicles, routes, warehouses, and deliveries.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 py-6 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">FleetFlow</span>
              <span>• Real-Time Logistics &amp; Fleet Operations</span>
            </div>
            <div>CodSoft Full-Stack Internship — Task 5</div>
          </div>
        </footer>
      </body>
    </html>
  );
}
