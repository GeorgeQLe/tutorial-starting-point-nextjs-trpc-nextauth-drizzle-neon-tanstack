/**
 * =============================================================================
 * TANSTACK QUERY CLIENT FACTORY
 * =============================================================================
 *
 * WHY: TanStack Query needs a QueryClient instance to manage cache and
 *      coordinate data fetching. In Next.js with Server Components, we need
 *      careful client creation to avoid sharing state between requests.
 *
 * WHAT: Factory function that creates a properly configured QueryClient.
 *       Used by both client-side providers and server-side callers.
 *
 * FUTURE:
 *   - Add persistent cache with localStorage/IndexedDB
 *   - Configure devtools integration
 *   - Add global error handling/retry logic
 *   - Consider per-route cache invalidation strategies
 *
 * =============================================================================
 */

import {
  defaultShouldDehydrateQuery,
  QueryClient,
} from "@tanstack/react-query";
import superjson from "superjson";

/**
 * Create Query Client
 * -------------------
 * WHY: Each server request needs its own QueryClient to prevent data leaking
 *      between users. On the client, we reuse the same instance.
 *
 * WHAT: Returns a configured QueryClient with sensible defaults for a
 *       tRPC + Next.js application.
 */
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        /**
         * Stale Time
         * ----------
         * WHY: Controls how long data is considered "fresh". During this
         *      window, cached data is returned without refetching.
         *
         * WHAT: 30 seconds prevents excessive refetches while keeping
         *       data reasonably fresh. Adjust based on your data's
         *       update frequency.
         */
        staleTime: 30 * 1000,

        /**
         * Refetch on Window Focus
         * -----------------------
         * WHY: By default, TanStack Query refetches when the user returns
         *      to the tab. This can cause unexpected loading states.
         *
         * WHAT: Disabled to prevent refetch flashes. Enable if your app
         *       needs real-time updates when users return.
         */
        refetchOnWindowFocus: false,
      },
      dehydrate: {
        /**
         * Serializer
         * ----------
         * WHY: When transferring cache from server to client, we need to
         *      serialize complex types. Superjson handles Dates, etc.
         *
         * WHAT: Uses superjson to serialize the dehydrated state.
         */
        serializeData: superjson.serialize,

        /**
         * Dehydration Filter
         * ------------------
         * WHY: By default, only successful queries are dehydrated. We also
         *      want to include pending queries so the client knows what's
         *      being fetched.
         *
         * WHAT: Includes both successful and pending queries in the
         *       dehydrated state.
         */
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === "pending",
      },
      hydrate: {
        /**
         * Deserializer
         * ------------
         * WHY: The client needs to deserialize the state that was
         *      serialized with superjson on the server.
         *
         * WHAT: Uses superjson to deserialize the hydrated state.
         */
        deserializeData: superjson.deserialize,
      },
    },
  });
}
