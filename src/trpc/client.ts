/**
 * =============================================================================
 * tRPC CLIENT-SIDE HOOKS AND PROVIDER
 * =============================================================================
 *
 * WHY: Client Components need React hooks to fetch data. This file creates
 *      typed hooks that integrate tRPC with TanStack Query, providing
 *      automatic caching, refetching, and loading states.
 *
 * WHAT: Sets up the client-side tRPC integration:
 *       - Creates typed hooks (useQuery, useMutation, etc.)
 *       - Configures the tRPC client with HTTP link
 *       - Provides the TRPCProvider component for app wrapping
 *
 * FUTURE:
 *   - Add WebSocket link for subscriptions
 *   - Implement request batching for performance
 *   - Add offline support with persistence
 *   - Configure retry logic for failed requests
 *
 * =============================================================================
 */

"use client";

import type { AppRouter } from "./routers/_app";
import { createTRPCReact } from "@trpc/react-query";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import { makeQueryClient } from "./query-client";

/**
 * =============================================================================
 * TYPED tRPC HOOKS
 * =============================================================================
 *
 * WHY: createTRPCReact generates hooks typed to your specific router.
 *      This means full autocomplete and type checking for all procedures.
 *
 * WHAT: Creates the api object with hooks for each procedure.
 *
 * USAGE:
 *   const { data, isLoading } = api.users.getAll.useQuery();
 *   const mutation = api.users.create.useMutation();
 *
 * =============================================================================
 */
export const api = createTRPCReact<AppRouter>();

/**
 * =============================================================================
 * TYPE INFERENCE HELPERS
 * =============================================================================
 *
 * WHY: Sometimes you need the input/output types of procedures without
 *      calling them. These helpers infer types from the router definition.
 *
 * WHAT: Type utilities for extracting procedure types.
 *
 * USAGE:
 *   type CreateUserInput = RouterInputs["users"]["create"];
 *   type User = RouterOutputs["users"]["getById"];
 *
 * =============================================================================
 */
export type RouterInputs = inferRouterInputs<AppRouter>;
export type RouterOutputs = inferRouterOutputs<AppRouter>;

/**
 * =============================================================================
 * BROWSER QUERY CLIENT
 * =============================================================================
 *
 * WHY: On the client, we want to reuse the same QueryClient instance
 *      to maintain cache across navigations. This variable stores it.
 *
 * WHAT: Singleton QueryClient for browser environment.
 *
 * =============================================================================
 */
let clientQueryClient: QueryClient | undefined = undefined;

/**
 * Get Query Client
 * ----------------
 * WHY: We need different behavior for server vs client. Server needs
 *      a fresh client per request; client reuses the same instance.
 *
 * WHAT: Returns existing client (browser) or creates new one (server).
 */
function getQueryClient() {
  if (typeof window === "undefined") {
    // Server: always create a new client
    return makeQueryClient();
  }
  // Browser: reuse existing client or create new one
  if (!clientQueryClient) {
    clientQueryClient = makeQueryClient();
  }
  return clientQueryClient;
}

/**
 * Get Base URL
 * ------------
 * WHY: tRPC needs to know where to send requests. The URL differs
 *      between server (needs full URL) and client (can use relative).
 *
 * WHAT: Returns the appropriate base URL for the current environment.
 */
function getBaseUrl() {
  if (typeof window !== "undefined") {
    // Browser: use relative URL
    return "";
  }
  // Server: use environment variable or default
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  // Fallback for development
  return `http://localhost:${process.env.PORT ?? 3000}`;
}

/**
 * =============================================================================
 * tRPC PROVIDER COMPONENT
 * =============================================================================
 *
 * WHY: React Query and tRPC need context providers to work. This component
 *      sets up both providers with the correct configuration.
 *
 * WHAT: Wraps children with QueryClientProvider and tRPC provider.
 *       Must be used in the root layout to enable hooks throughout the app.
 *
 * USAGE (in layout.tsx):
 *   import { TRPCProvider } from "@/trpc/client";
 *
 *   export default function Layout({ children }) {
 *     return <TRPCProvider>{children}</TRPCProvider>;
 *   }
 *
 * =============================================================================
 */
export function TRPCProvider({ children }: { children: React.ReactNode }) {
  /**
   * Query Client State
   * ------------------
   * WHY: useState with initializer ensures the QueryClient is created once
   *      and persists across re-renders.
   */
  const queryClient = getQueryClient();

  /**
   * tRPC Client State
   * -----------------
   * WHY: Similarly, we create the tRPC client once and reuse it.
   *      The httpBatchLink batches multiple requests into one HTTP call.
   */
  const [trpcClient] = useState(() =>
    api.createClient({
      links: [
        httpBatchLink({
          /**
           * Transformer
           * -----------
           * WHY: Must match server transformer for proper serialization.
           */
          transformer: superjson,

          /**
           * URL
           * ---
           * WHY: Points to our tRPC API route handler.
           */
          url: `${getBaseUrl()}/api/trpc`,

          /**
           * Headers
           * -------
           * WHY: Can add auth tokens or other headers here.
           *      Currently uses default headers.
           *
           * FUTURE: Add custom headers for monitoring, tracing, etc.
           */
          headers: () => {
            const headers = new Headers();
            headers.set("x-trpc-source", "nextjs-react");
            return headers;
          },
        }),
      ],
    })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <api.Provider client={trpcClient} queryClient={queryClient}>
        {children}
      </api.Provider>
    </QueryClientProvider>
  );
}
