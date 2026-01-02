/**
 * =============================================================================
 * tRPC API ROUTE HANDLER
 * =============================================================================
 *
 * WHY: tRPC needs an HTTP endpoint to receive client requests. This catch-all
 *      route handles all tRPC procedure calls, routing them to the appropriate
 *      procedure based on the URL path.
 *
 * WHAT: Creates GET and POST handlers for tRPC using the fetch adapter.
 *       All procedure calls are routed through this single endpoint:
 *       - /api/trpc/health → calls health procedure
 *       - /api/trpc/users.getAll → calls users.getAll procedure
 *
 * FUTURE:
 *   - Add request logging/monitoring
 *   - Implement rate limiting at the route level
 *   - Add CORS configuration for external clients
 *   - Consider edge runtime for lower latency
 *
 * =============================================================================
 */

import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "@/trpc/routers/_app";
import { createTRPCContext } from "@/trpc/init";

/**
 * Request Handler
 * ---------------
 * WHY: Centralizes the tRPC request handling logic. Both GET and POST
 *      use the same handler since tRPC uses the URL path, not method,
 *      to determine which procedure to call.
 *
 * WHAT: Wraps the fetchRequestHandler with our router and context.
 */
const handler = (req: Request) =>
  fetchRequestHandler({
    /**
     * Endpoint
     * --------
     * WHY: tRPC needs to know its base path to correctly parse procedure
     *      names from the URL.
     *
     * WHAT: The route prefix before procedure names.
     */
    endpoint: "/api/trpc",

    /**
     * Request
     * -------
     * WHY: The incoming HTTP request to process.
     */
    req,

    /**
     * Router
     * ------
     * WHY: The router that defines all available procedures.
     */
    router: appRouter,

    /**
     * Context Creator
     * ---------------
     * WHY: Creates fresh context for each request with session and db.
     */
    createContext: createTRPCContext,

    /**
     * Error Handler (Optional)
     * ------------------------
     * WHY: Customize how errors are logged or reported.
     *
     * WHAT: Log errors in development, report to monitoring in production.
     *
     * FUTURE: Add Sentry/LogRocket error reporting here.
     */
    onError:
      process.env.NODE_ENV === "development"
        ? ({ path, error }) => {
            console.error(
              `❌ tRPC failed on ${path ?? "<no-path>"}: ${error.message}`
            );
          }
        : undefined,
  });

/**
 * Export HTTP Method Handlers
 * ---------------------------
 * WHY: Next.js App Router expects named exports for each HTTP method.
 *
 * WHAT: Both GET and POST use the same handler. tRPC uses:
 *       - GET for queries (data fetching)
 *       - POST for mutations (data modification) and batched requests
 */
export { handler as GET, handler as POST };
