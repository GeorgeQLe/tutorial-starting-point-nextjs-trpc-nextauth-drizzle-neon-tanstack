/**
 * =============================================================================
 * APPLICATION PROVIDERS - Context Providers Composition
 * =============================================================================
 *
 * WHY: React applications often need multiple context providers (auth, data
 *      fetching, theming, etc.). Combining them in a single component keeps
 *      the layout clean and makes provider management centralized.
 *
 * WHAT: Wraps children with all necessary providers:
 *       - SessionProvider: NextAuth session context for useSession()
 *       - TRPCProvider: tRPC + TanStack Query for data fetching
 *
 * FUTURE:
 *   - Add ThemeProvider for dark mode support
 *   - Add ToastProvider for notifications
 *   - Consider adding error boundary wrapper
 *   - Add analytics/monitoring providers
 *
 * =============================================================================
 */

"use client";

import { SessionProvider } from "next-auth/react";
import { TRPCProvider } from "@/trpc/client";

/**
 * Provider Props
 * --------------
 * WHY: TypeScript interface for component props.
 *      Currently just children, but can extend for provider-specific config.
 */
interface ProvidersProps {
  children: React.ReactNode;
}

/**
 * Providers Component
 * -------------------
 * WHY: Single component that applies all context providers. This prevents
 *      deeply nested JSX in the layout and centralizes provider configuration.
 *
 * WHAT: Wraps children with SessionProvider and TRPCProvider.
 *
 * ORDER MATTERS:
 *   SessionProvider should wrap TRPCProvider because tRPC context creation
 *   uses the auth() function which depends on NextAuth being available.
 *
 * USAGE (in layout.tsx):
 *   import { Providers } from "@/components/providers";
 *
 *   export default function RootLayout({ children }) {
 *     return (
 *       <html>
 *         <body>
 *           <Providers>{children}</Providers>
 *         </body>
 *       </html>
 *     );
 *   }
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      {/**
       * SessionProvider
       * ---------------
       * WHY: Provides the useSession() hook throughout the app. Components
       *      can access session data without prop drilling.
       *
       * WHAT: React context that holds the current session state.
       *       Automatically refetches session on window focus.
       *
       * NOTE: refetchInterval can be set for polling session updates.
       *       refetchOnWindowFocus is true by default.
       */}
      <TRPCProvider>
        {/**
         * TRPCProvider
         * ------------
         * WHY: Provides tRPC client and QueryClient to all components.
         *      Enables the api.*.useQuery() and api.*.useMutation() hooks.
         *
         * WHAT: Sets up tRPC client with httpBatchLink and TanStack Query.
         */}
        {children}
      </TRPCProvider>
    </SessionProvider>
  );
}
