/**
 * =============================================================================
 * HOME PAGE - Landing and Dashboard
 * =============================================================================
 *
 * WHY: The home page serves as both a landing page for visitors and a
 *      dashboard for authenticated users. It demonstrates the key features
 *      of this starter: auth state, tRPC queries, and server components.
 *
 * WHAT: A page that shows:
 *       - Header with auth status
 *       - Welcome message based on auth state
 *       - tRPC health check demo
 *       - User info via tRPC (when authenticated)
 *
 * FUTURE:
 *   - Add dashboard widgets for authenticated users
 *   - Add marketing content for visitors
 *   - Add quick actions panel
 *   - Implement feature announcements
 *
 * =============================================================================
 */

import { auth } from "@/lib/auth";
import { Header } from "@/components/header";
import { api, HydrateClient } from "@/trpc/server";
import { HomeContent } from "./home-content";

/**
 * Home Page Component (Server Component)
 * --------------------------------------
 * WHY: Server Components can fetch data before rendering, eliminating
 *      loading states for initial page load. This improves UX and SEO.
 *
 * WHAT: Fetches session and prefetches tRPC data, then renders the page.
 *
 * NOTE: This is a Server Component. Interactive parts are in HomeContent.
 */
export default async function HomePage() {
  /**
   * Server-side Session
   * -------------------
   * WHY: We need session data to customize the page content.
   *      Using auth() on the server is faster than client-side fetch.
   *
   * WHAT: Gets the current session or null if not authenticated.
   */
  const session = await auth();

  /**
   * Server-side tRPC Calls
   * ----------------------
   * WHY: Demonstrate calling tRPC procedures from Server Components.
   *      Data is fetched before rendering, no loading state needed.
   *
   * WHAT: Calls the health check procedure via server caller.
   */
  const serverCaller = await api();
  const healthCheck = await serverCaller.health();

  return (
    <div className="min-h-screen bg-background">
      {/**
       * Header
       * ------
       * WHY: Consistent navigation across pages.
       */}
      <Header />

      {/**
       * Main Content
       * ------------
       * WHY: HydrateClient transfers server-fetched data to client cache.
       *      This means client components can use the data immediately.
       */}
      <HydrateClient>
        <main className="container mx-auto px-4 py-8">
          {/**
           * Welcome Section
           * ---------------
           * WHY: Personalize the experience based on auth state.
           */}
          <section className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight">
              {session?.user
                ? `Welcome back, ${session.user.name?.split(" ")[0] ?? "User"}!`
                : "Welcome to Next.js Starter"}
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              {session?.user
                ? "Here's what's happening with your account."
                : "A modern full-stack starter with authentication and type-safe APIs."}
            </p>
          </section>

          {/**
           * Server Data Demo
           * ----------------
           * WHY: Show that server-fetched data is available immediately.
           *
           * WHAT: Displays the health check result from tRPC.
           */}
          <section className="mb-8 rounded-lg border bg-card p-6">
            <h2 className="mb-4 text-xl font-semibold">
              Server-Side tRPC Demo
            </h2>
            <p className="text-muted-foreground">
              This data was fetched on the server before the page rendered:
            </p>
            <pre className="mt-4 overflow-x-auto rounded bg-muted p-4 text-sm">
              {JSON.stringify(healthCheck, null, 2)}
            </pre>
          </section>

          {/**
           * Client Interactive Content
           * --------------------------
           * WHY: Some features require client-side interactivity.
           *
           * WHAT: HomeContent is a Client Component with tRPC hooks.
           */}
          <HomeContent />
        </main>
      </HydrateClient>
    </div>
  );
}
