/**
 * =============================================================================
 * NEXTAUTH CONFIGURATION - Authentication Setup
 * =============================================================================
 *
 * WHY: Authentication is fundamental to most applications. NextAuth.js (now
 *      Auth.js) provides a complete solution for handling OAuth, sessions,
 *      and user management. Using the Drizzle adapter ensures our auth data
 *      is stored in our own database, giving us full control.
 *
 * WHAT: This file configures NextAuth v5 with:
 *       - OAuth providers (GitHub, Google)
 *       - Drizzle adapter for database persistence
 *       - Session and JWT callbacks for customization
 *       - Exported auth helpers for use throughout the app
 *
 * FUTURE:
 *   - Add more OAuth providers (Discord, Twitter, etc.)
 *   - Implement email/password authentication
 *   - Add magic link (passwordless) authentication
 *   - Configure role-based access control (RBAC)
 *   - Add account linking for multiple providers per user
 *
 * =============================================================================
 */

import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";

/**
 * NextAuth Configuration & Exports
 * ---------------------------------
 * WHY: NextAuth v5 uses a single configuration object that exports
 *      multiple helpers. This pattern keeps all auth logic centralized
 *      while providing typed helpers for different use cases.
 *
 * WHAT: Destructured exports for different contexts:
 *       - handlers: GET/POST for API route
 *       - auth: Get session in Server Components
 *       - signIn: Trigger sign in programmatically
 *       - signOut: Trigger sign out programmatically
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  /**
   * Drizzle Adapter
   * ---------------
   * WHY: The adapter tells NextAuth how to persist data. Using Drizzle
   *      means user accounts, sessions, and tokens are stored in our
   *      Neon Postgres database using our schema.
   *
   * WHAT: Connects NextAuth to our database via Drizzle ORM.
   *       Automatically handles CRUD for auth-related tables.
   */
  adapter: DrizzleAdapter(db),

  /**
   * OAuth Providers
   * ---------------
   * WHY: OAuth allows users to sign in with existing accounts, improving
   *      UX (no new password to remember) and security (passwords are
   *      handled by trusted providers).
   *
   * WHAT: Configure each provider with Client ID and Secret from their
   *       developer console. NextAuth handles the OAuth flow automatically.
   *
   * NOTE: Environment variables are validated at runtime. Make sure
   *       GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, etc. are set.
   */
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  /**
   * Session Configuration
   * ---------------------
   * WHY: Sessions track authenticated users across requests. The "database"
   *      strategy stores sessions in our database (sessions table), enabling
   *      features like "sign out everywhere" and session management.
   *
   * WHAT: Using database strategy means:
   *       - Sessions are stored in the sessions table
   *       - Session token is stored in a cookie
   *       - Each request validates the token against the database
   *
   * ALTERNATIVE: Use "jwt" strategy for stateless sessions (faster but
   *              can't be invalidated server-side without a blocklist)
   */
  session: {
    strategy: "database",
  },

  /**
   * Callback Functions
   * ------------------
   * WHY: Callbacks let us customize the auth flow. The session callback
   *      is particularly important for adding the user ID to the session,
   *      which isn't included by default.
   *
   * WHAT: Modify the session object to include data we need client-side.
   */
  callbacks: {
    /**
     * Session Callback
     * ----------------
     * WHY: By default, the session object only includes name, email, and
     *      image. We often need the user ID for database queries.
     *
     * WHAT: Adds user.id to the session so it's available in:
     *       - useSession() hook (client)
     *       - auth() function (server)
     */
    session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },

  /**
   * Custom Pages
   * ------------
   * WHY: Default NextAuth pages are functional but basic. Custom pages
   *      let us match our app's design and add features like social proof.
   *
   * WHAT: Override default pages with our custom implementations.
   *       If not specified, NextAuth uses built-in pages.
   */
  pages: {
    signIn: "/login",
    // error: "/auth/error",    // Custom error page
    // signOut: "/auth/signout", // Custom sign out page
  },
});

/**
 * =============================================================================
 * TYPE AUGMENTATION
 * =============================================================================
 *
 * WHY: TypeScript doesn't know we added user.id to the session. Module
 *      augmentation tells TypeScript about our customizations.
 *
 * WHAT: Extends the default Session type to include user.id, enabling
 *       type-safe access: session.user.id (no TypeScript errors)
 *
 * =============================================================================
 */
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}
