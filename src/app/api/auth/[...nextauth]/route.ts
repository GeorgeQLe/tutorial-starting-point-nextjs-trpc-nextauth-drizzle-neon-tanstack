/**
 * =============================================================================
 * NEXTAUTH API ROUTE HANDLER
 * =============================================================================
 *
 * WHY: NextAuth needs HTTP endpoints to handle authentication flows:
 *      - /api/auth/signin → Initiate sign in
 *      - /api/auth/signout → Sign out user
 *      - /api/auth/callback/[provider] → OAuth callback handling
 *      - /api/auth/session → Get current session
 *      - /api/auth/csrf → Get CSRF token
 *      - /api/auth/providers → List available providers
 *
 * WHAT: This catch-all route [...nextauth] handles all auth-related
 *       API requests. The handlers object from our auth config provides
 *       the GET and POST handlers that NextAuth needs.
 *
 * FUTURE:
 *   - Add rate limiting to prevent brute force attacks
 *   - Implement audit logging for auth events
 *   - Add custom error handling with monitoring integration
 *
 * =============================================================================
 */

import { handlers } from "@/lib/auth";

/**
 * Export HTTP Method Handlers
 * ---------------------------
 * WHY: Next.js App Router expects named exports for each HTTP method.
 *      NextAuth's handlers object provides pre-configured handlers.
 *
 * WHAT: Destructure and re-export GET and POST handlers.
 *       - GET: Used for OAuth callbacks, CSRF token, session fetching
 *       - POST: Used for sign in, sign out, and credential validation
 */
export const { GET, POST } = handlers;
