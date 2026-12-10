import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { serif, sans } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "WedPlan",
  description: "Discover and book trusted wedding services in Bangladesh.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}