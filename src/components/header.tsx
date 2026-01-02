/**
 * =============================================================================
 * HEADER COMPONENT - Navigation and User Menu
 * =============================================================================
 *
 * WHY: A consistent header across pages provides navigation and shows auth
 *      status. Users should always know if they're logged in and have quick
 *      access to sign in/out.
 *
 * WHAT: A responsive header with:
 *       - Logo/brand link
 *       - User avatar and name (when logged in)
 *       - Sign in/out button
 *
 * FUTURE:
 *   - Add navigation links
 *   - Add dropdown menu for user actions
 *   - Add notification bell
 *   - Make responsive with mobile menu
 *   - Add dark mode toggle
 *
 * =============================================================================
 */

"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

/**
 * Header Component
 * ----------------
 * WHY: Provides consistent navigation and auth status across all pages.
 *
 * WHAT: Renders a header with logo and auth-aware actions.
 *
 * NOTE: This is a Client Component because it uses useSession() hook.
 *       For server-side session access, use the auth() function instead.
 */
export function Header() {
  /**
   * Session Hook
   * ------------
   * WHY: useSession() provides real-time session state. It automatically
   *      updates when the user signs in or out.
   *
   * WHAT: Returns { data: session, status } where status is
   *       "loading" | "authenticated" | "unauthenticated"
   */
  const { data: session, status } = useSession();

  return (
    <header className="border-b bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/**
         * Logo/Brand
         * ----------
         * WHY: Users should always be able to get back to the home page.
         *
         * WHAT: Text logo that links to home. Replace with actual logo.
         */}
        <Link href="/" className="text-xl font-bold">
          Next.js Starter
        </Link>

        {/**
         * Auth Actions
         * ------------
         * WHY: Show different UI based on authentication status.
         *
         * WHAT: Loading state, user info + sign out, or sign in button.
         */}
        <div className="flex items-center gap-4">
          {status === "loading" ? (
            /**
             * Loading State
             * -------------
             * WHY: While checking session, show a placeholder to prevent
             *      layout shift when the actual content loads.
             */
            <div className="h-8 w-24 animate-pulse rounded bg-muted" />
          ) : session?.user ? (
            /**
             * Authenticated State
             * -------------------
             * WHY: Show user info and sign out option when logged in.
             *
             * WHAT: User avatar, name, and sign out button.
             */
            <div className="flex items-center gap-4">
              {/**
               * User Avatar
               * -----------
               * WHY: Visual confirmation of which account is logged in.
               *
               * WHAT: Uses image from OAuth provider (GitHub, Google).
               *       Falls back to initials if no image.
               */}
              {session.user.image ? (
                <img
                  src={session.user.image}
                  alt={session.user.name ?? "User avatar"}
                  className="h-8 w-8 rounded-full"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
                  {session.user.name?.[0]?.toUpperCase() ?? "U"}
                </div>
              )}

              {/**
               * User Name
               * ---------
               * WHY: Shows who is logged in. Hidden on small screens.
               */}
              <span className="hidden text-sm font-medium sm:inline">
                {session.user.name}
              </span>

              {/**
               * Sign Out Button
               * ---------------
               * WHY: Users should always be able to sign out.
               *
               * WHAT: Calls NextAuth signOut() which clears session.
               */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                Sign out
              </Button>
            </div>
          ) : (
            /**
             * Unauthenticated State
             * ---------------------
             * WHY: Prompt users to sign in.
             *
             * WHAT: Link to login page.
             */
            <Button asChild size="sm">
              <Link href="/login">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
