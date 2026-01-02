/**
 * =============================================================================
 * LOGIN PAGE - OAuth Sign In
 * =============================================================================
 *
 * WHY: Users need a dedicated page to sign in to the application. While
 *      NextAuth provides default pages, custom pages allow us to match
 *      our brand and add features like social proof or marketing copy.
 *
 * WHAT: A centered login card with OAuth provider buttons (GitHub, Google).
 *       Clicking a button initiates the OAuth flow with that provider.
 *
 * FUTURE:
 *   - Add email/password sign in option
 *   - Add magic link (passwordless) option
 *   - Add "Remember me" checkbox
 *   - Add social proof (testimonials, user count)
 *   - Add loading states during OAuth redirect
 *
 * =============================================================================
 */

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "./login-form";

/**
 * Login Page Metadata
 * -------------------
 * WHY: Custom title for the login page for better SEO and browser tabs.
 */
export const metadata = {
  title: "Sign In",
  description: "Sign in to your account",
};

/**
 * Login Page Component
 * --------------------
 * WHY: Server Component that checks if user is already authenticated.
 *      If so, redirects to home page instead of showing login form.
 *
 * WHAT: Renders the login form wrapped in a centered container.
 *
 * PATTERN: The auth check happens server-side before any HTML is sent,
 *          so already-authenticated users never see the login page flash.
 */
export default async function LoginPage() {
  // Check if user is already authenticated
  const session = await auth();

  // If already logged in, redirect to home
  if (session?.user) {
    redirect("/");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      {/**
       * Centered Container
       * ------------------
       * WHY: Centers the login card both horizontally and vertically.
       *      min-h-screen ensures full viewport height for centering.
       */}
      <LoginForm />
    </main>
  );
}
