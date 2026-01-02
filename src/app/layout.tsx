/**
 * =============================================================================
 * ROOT LAYOUT - Application Shell
 * =============================================================================
 *
 * WHY: The root layout wraps all pages in the application. It's the ideal
 *      place to add global providers, fonts, metadata, and persistent UI
 *      elements like headers or footers.
 *
 * WHAT: Sets up the HTML structure with:
 *       - Geist font family (sans and mono variants)
 *       - Global CSS imports
 *       - Context providers (auth, data fetching)
 *       - Metadata for SEO
 *
 * FUTURE:
 *   - Add persistent navigation header
 *   - Implement dark mode with theme provider
 *   - Add toast/notification container
 *   - Consider adding analytics script
 *
 * =============================================================================
 */

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

/**
 * Font Configuration
 * ------------------
 * WHY: Custom fonts improve brand identity and readability. Next.js font
 *      optimization automatically hosts fonts and eliminates layout shift.
 *
 * WHAT: Loads Geist font family from Google Fonts with CSS variables
 *       for use in Tailwind (font-sans, font-mono).
 */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * Metadata Configuration
 * ----------------------
 * WHY: Metadata affects SEO and how the site appears in search results
 *      and social media shares.
 *
 * WHAT: Default metadata applied to all pages. Individual pages can
 *       override with their own metadata export.
 *
 * FUTURE:
 *   - Add Open Graph metadata for social sharing
 *   - Add Twitter card metadata
 *   - Configure favicons and app icons
 *   - Add robots and canonical URL
 */
export const metadata: Metadata = {
  title: {
    default: "Next.js + tRPC + NextAuth Starter",
    template: "%s | Next.js Starter",
  },
  description:
    "A modern full-stack starter with Next.js, tRPC, NextAuth, Drizzle, and TanStack Query",
};

/**
 * Root Layout Component
 * ---------------------
 * WHY: Every Next.js app needs a root layout. It defines the <html> and
 *      <body> tags and wraps all pages.
 *
 * WHAT: Renders the HTML structure with fonts, providers, and children.
 *
 * NOTE: This is a Server Component. Client-side providers are wrapped
 *       in the Providers component which has "use client" directive.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {/**
         * Providers Wrapper
         * -----------------
         * WHY: Centralizes all context providers in one component.
         *
         * WHAT: Includes SessionProvider (auth) and TRPCProvider (data).
         *       All pages and components within have access to these contexts.
         */}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
