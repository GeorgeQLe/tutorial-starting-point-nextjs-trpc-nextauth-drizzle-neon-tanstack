/**
 * =============================================================================
 * HOME CONTENT - Client-Side Interactive Content
 * =============================================================================
 *
 * WHY: Some features require client-side interactivity (hooks, event handlers).
 *      By separating this from the Server Component page, we get the best of
 *      both worlds: server-rendered content and client interactivity.
 *
 * WHAT: Demonstrates tRPC client-side hooks:
 *       - useQuery for fetching user data
 *       - Loading and error states
 *       - Conditional rendering based on auth
 *
 * FUTURE:
 *   - Add mutation examples
 *   - Add optimistic updates demo
 *   - Add real-time data with refetch intervals
 *   - Add error boundary for error handling
 *
 * =============================================================================
 */

"use client";

import { useSession } from "next-auth/react";
import { api } from "@/trpc/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Home Content Component
 * ----------------------
 * WHY: Client Component that uses tRPC hooks for data fetching.
 *
 * WHAT: Shows user data fetched via tRPC and demonstrates
 *       the useQuery pattern with loading states.
 */
export function HomeContent() {
  /**
   * Session Hook
   * ------------
   * WHY: Determine if we should show authenticated content.
   *
   * NOTE: This is separate from the server-side session check.
   *       Both approaches work; choose based on your use case.
   */
  const { data: session } = useSession();

  /**
   * tRPC Query - Get Current User
   * -----------------------------
   * WHY: Demonstrates the useQuery pattern for data fetching.
   *      The data is typed based on the procedure definition.
   *
   * WHAT: Fetches the current user via tRPC. Only runs when
   *       the user is authenticated (enabled option).
   *
   * PATTERN: The enabled option prevents unnecessary requests
   *          and potential errors when not authenticated.
   */
  const {
    data: user,
    isLoading,
    error,
  } = api.user.getMe.useQuery(undefined, {
    // Only fetch when we have a session
    enabled: !!session?.user,
  });

  /**
   * Render Nothing for Unauthenticated Users
   * -----------------------------------------
   * WHY: This section is only relevant for logged-in users.
   */
  if (!session?.user) {
    return (
      <section className="rounded-lg border bg-card p-6">
        <h2 className="mb-4 text-xl font-semibold">Client-Side tRPC Demo</h2>
        <p className="text-muted-foreground">
          Sign in to see client-side tRPC queries in action.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/**
       * Section Header
       * --------------
       */}
      <div>
        <h2 className="text-xl font-semibold">Client-Side tRPC Demo</h2>
        <p className="text-muted-foreground">
          This data is fetched on the client using tRPC hooks.
        </p>
      </div>

      {/**
       * User Data Card
       * --------------
       * WHY: Show the user data fetched via tRPC.
       *
       * WHAT: Displays loading, error, or success states.
       */}
      <Card>
        <CardHeader>
          <CardTitle>Your Profile (via tRPC)</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            /**
             * Loading State
             * -------------
             * WHY: Provide feedback while data is being fetched.
             *
             * WHAT: Simple loading indicator. Could be a skeleton.
             */
            <div className="space-y-2">
              <div className="h-4 w-32 animate-pulse rounded bg-muted" />
              <div className="h-4 w-48 animate-pulse rounded bg-muted" />
            </div>
          ) : error ? (
            /**
             * Error State
             * -----------
             * WHY: Show errors so users know something went wrong.
             *
             * WHAT: Display the error message with styling.
             */
            <p className="text-destructive">Error: {error.message}</p>
          ) : user ? (
            /**
             * Success State
             * -------------
             * WHY: Display the fetched user data.
             *
             * WHAT: Shows user info in a formatted way.
             */
            <dl className="space-y-2">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  User ID
                </dt>
                <dd className="font-mono text-sm">{user.id}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Name
                </dt>
                <dd>{user.name ?? "Not set"}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Email
                </dt>
                <dd>{user.email ?? "Not set"}</dd>
              </div>
              {user.emailVerified && (
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Email Verified
                  </dt>
                  <dd>{user.emailVerified.toLocaleString()}</dd>
                </div>
              )}
            </dl>
          ) : (
            /**
             * No Data State
             * -------------
             * WHY: Handle case where query succeeds but returns null.
             */
            <p className="text-muted-foreground">No user data found.</p>
          )}
        </CardContent>
      </Card>

      {/**
       * Tech Stack Info
       * ---------------
       * WHY: Help users understand what technologies are used.
       */}
      <Card>
        <CardHeader>
          <CardTitle>Tech Stack</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 sm:grid-cols-2">
            {[
              { name: "Next.js 15", desc: "React framework with App Router" },
              { name: "tRPC", desc: "End-to-end type-safe APIs" },
              { name: "NextAuth v5", desc: "Authentication" },
              { name: "Drizzle ORM", desc: "Type-safe database access" },
              { name: "Neon", desc: "Serverless Postgres" },
              { name: "TanStack Query", desc: "Data fetching and caching" },
              { name: "Tailwind CSS", desc: "Utility-first styling" },
              { name: "shadcn/ui", desc: "UI components" },
            ].map((tech) => (
              <li key={tech.name} className="flex items-start gap-2">
                <span className="font-medium">{tech.name}</span>
                <span className="text-muted-foreground">- {tech.desc}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </section>
  );
}
