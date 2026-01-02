/**
 * =============================================================================
 * ROOT APP ROUTER - tRPC Router Composition
 * =============================================================================
 *
 * WHY: Large applications have many procedures organized into feature routers.
 *      The app router combines them into a single typed router. This is the
 *      entry point that the API handler and clients use.
 *
 * WHAT: Merges all feature routers into one exportable router.
 *       Also exports the router type for client-side type inference.
 *
 * FUTURE:
 *   - Add more feature routers (posts, comments, etc.)
 *   - Consider router middleware for cross-cutting concerns
 *   - Implement router-level error handling
 *
 * =============================================================================
 */

import { createTRPCRouter, publicProcedure } from "../init";
import { userRouter } from "./user";

/**
 * App Router
 * ----------
 * WHY: This is the root router that combines all sub-routers. It defines
 *      the complete API surface of your application.
 *
 * WHAT: Creates the main router with all feature routers attached.
 *       Add new routers here as your application grows.
 *
 * STRUCTURE:
 *   appRouter
 *   ├── health (public health check)
 *   └── ... (add more routers here)
 *
 * USAGE:
 *   // Client: api.health.useQuery()
 *   // Server: (await api()).health()
 */
export const appRouter = createTRPCRouter({
  /**
   * Health Check
   * ------------
   * WHY: Useful for monitoring, load balancers, and debugging.
   *      A simple endpoint that confirms the API is responding.
   *
   * WHAT: Returns a success message. No authentication required.
   */
  health: publicProcedure.query(() => {
    return { status: "ok", timestamp: new Date() };
  }),

  /**
   * User Router
   * -----------
   * WHY: User-related operations like fetching current user, updating profile.
   *
   * WHAT: Attached at api.user.*
   */
  user: userRouter,

  /**
   * Add more routers here as your application grows:
   *
   * posts: postsRouter,
   * comments: commentsRouter,
   *
   * This keeps the API organized by feature/domain.
   */
});

/**
 * Router Type Export
 * ------------------
 * WHY: The client needs to know the shape of the router to generate
 *      typed hooks. This type is imported by the client setup.
 *
 * WHAT: TypeScript type representing the complete API.
 */
export type AppRouter = typeof appRouter;
