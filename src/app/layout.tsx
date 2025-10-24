import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "SENIT - Smart Invoicing for Freelancers",
  description: "Simple. Secure. Sophisticated. Generate professional invoices with SENIT's smart invoicing platform.",
  keywords: ["invoicing", "freelancers", "PDF", "banking", "fintech"],
  authors: [{ name: "SENIT BANK" }],
  creator: "SENIT BANK",
  publisher: "SENIT BANK",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://senitbank.com",
    title: "SENIT - Smart Invoicing for Freelancers",
    description: "Simple. Secure. Sophisticated. Generate professional invoices with SENIT's smart invoicing platform.",
    siteName: "SENIT",
  },
  twitter: {
    card: "summary_large_image",
    title: "SENIT - Smart Invoicing for Freelancers",
    description: "Simple. Secure. Sophisticated. Generate professional invoices with SENIT's smart invoicing platform.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-white text-gray-900">
        <div className="min-h-screen flex flex-col">
          {children}
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0C2340',
              color: '#fff',
            },
            success: {
              style: {
                background: '#10B981',
              },
            },
            error: {
              style: {
                background: '#EF4444',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
