/**
 * Root Layout
 * -----------
 * Application shell with dark theme, Google Fonts (Inter, Space Grotesk),
 * metadata, and Toaster provider for notifications.
 */

import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

// =============================================================================
// Fonts
// =============================================================================

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

// =============================================================================
// Metadata
// =============================================================================

export const metadata: Metadata = {
  title: "DecodeToken | ERC-20 Token Wallet & Transfer DApp",
  description:
    "A production-grade decentralized application for managing DCT tokens. Transfer tokens, estimate gas, and track transaction history with a modern fintech dashboard.",
  keywords: [
    "ERC-20",
    "Token Wallet",
    "Ethereum",
    "DApp",
    "DecodeToken",
    "DCT",
    "Web3",
    "MetaMask",
  ],
  authors: [{ name: "DecodeToken Team" }],
};

// =============================================================================
// Layout
// =============================================================================

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-dark-950 text-dark-100 antialiased">
        {/* Background mesh gradient */}
        <div className="fixed inset-0 bg-mesh pointer-events-none" />

        {/* App content */}
        <div className="relative z-10 min-h-screen">{children}</div>

        {/* Toast Notifications */}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "rgba(30, 41, 59, 0.95)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(51, 65, 85, 0.5)",
              color: "#e2e8f0",
              borderRadius: "12px",
              fontSize: "14px",
            },
            success: {
              iconTheme: {
                primary: "#22c55e",
                secondary: "#020617",
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444",
                secondary: "#020617",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
