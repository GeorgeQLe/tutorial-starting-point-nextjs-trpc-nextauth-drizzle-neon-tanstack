/**
 * =============================================================================
 * tRPC SERVER-SIDE CALLER
 * =============================================================================
 *
 * WHY: Server Components can't use React hooks, so we need a different way
 *      to call tRPC procedures. The server caller provides a type-safe way
 *      to invoke procedures directly from Server Components and Server Actions.
 *
 * WHAT: Creates a callable wrapper around the app router that:
 *       - Automatically creates context with current session
 *       - Integrates with TanStack Query for caching
 *       - Supports prefetching for client hydration
 *
 * FUTURE:
 *   - Add request caching with Next.js cache()
 *   - Implement error boundary integration
 *   - Add performance monitoring/tracing
 *
 * =============================================================================
 */

import "server-only";

import { createHydrationHelpers } from "@trpc/react-query/rsc";
import { cache } from "react";
import { createTRPCContext } from "./init";
import { makeQueryClient } from "./query-client";
import { appRouter } from "./routers/_app";
import { createCallerFactory } from "@trpc/server";

/**
 * Cached Query Client
 * -------------------
 * WHY: Each server request should have its own QueryClient to prevent
 *      data leaking between users. React's cache() ensures we create
 *      exactly one per request.
 *
 * WHAT: Memoizes the QueryClient creation per request.
 */
const getQueryClient = cache(makeQueryClient);

/**
 * Caller Factory
 * --------------
 * WHY: tRPC's createCallerFactory creates a function that can invoke
 *      procedures as if they were regular functions (no HTTP needed).
 *
 * WHAT: Factory function that takes context and returns a callable router.
 */
const createCaller = createCallerFactory(appRouter);

/**
 * Cached Caller
 * -------------
 * WHY: We want to create the context once per request and reuse it.
 *      React's cache() ensures createTRPCContext runs once per request.
 *
 * WHAT: Creates a caller with fresh context for each request.
 */
const caller = cache(async () => {
  const context = await createTRPCContext();
  return createCaller(context);
});

/**
 * Server Caller Export
 * --------------------
 * WHY: Server Components need a way to call procedures. This provides
 *      a simple interface: const data = await api.users.getAll();
 *
 * WHAT: Async function that returns the callable router.
 *
 * USAGE (Server Component):
 *   import { api } from "@/trpc/server";
 *
 *   export default async function Page() {
 *     const users = await (await api()).users.getAll();
 *     return <div>{users.length} users</div>;
 *   }
 */
export const api = caller;

/**
 * Hydration Helpers
 * -----------------
 * WHY: For the best UX, we can prefetch data on the server and "hydrate"
 *      it on the client. This means no loading state for initial data.
 *
 * WHAT: HydrateClient wraps children and provides prefetched data.
 *       prefetch() pre-populates the cache for specific queries.
 *
 * USAGE:
 *   // In a Server Component
 *   import { api, HydrateClient, prefetch } from "@/trpc/server";
 *
 *   export default async function Page() {
 *     await prefetch(api.users.getAll.prefetch());
 *
 *     return (
 *       <HydrateClient>
 *         <ClientComponent /> {/* Has instant access to users data *\/}
 *       </HydrateClient>
 *     );
 *   }
 */
export const { HydrateClient, prefetch } = createHydrationHelpers(
  caller,
  getQueryClient
);
