/**
 * =============================================================================
 * tRPC INITIALIZATION - Core Setup and Procedures
 * =============================================================================
 *
 * WHY: tRPC enables end-to-end type safety between client and server. When
 *      you change a procedure's input or output, TypeScript immediately shows
 *      errors in calling code. This eliminates an entire class of runtime
 *      errors and makes refactoring safe.
 *
 * WHAT: This file sets up the tRPC infrastructure:
 *       - Creates the context (available data in every procedure)
 *       - Initializes tRPC with superjson transformer
 *       - Defines reusable procedure builders (public, protected)
 *
 * FUTURE:
 *   - Add rate limiting middleware
 *   - Implement request logging/tracing
 *   - Add input validation error formatting
 *   - Consider OpenTelemetry integration
 *
 * =============================================================================
 */

import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

/**
 * =============================================================================
 * CONTEXT CREATION
 * =============================================================================
 *
 * WHY: Context provides shared data to all procedures. By including the
 *      session and database client, every procedure has access to the
 *      authenticated user and can make database queries.
 *
 * WHAT: Creates an object available as `ctx` in every procedure:
 *       - session: Current user's session (null if not authenticated)
 *       - db: Drizzle database client for queries
 *
 * =============================================================================
 */

/**
 * Create Context
 * --------------
 * WHY: Each tRPC request needs fresh context. We fetch the session here
 *      so procedures can check authentication status.
 *
 * WHAT: Async function that returns the context object.
 *       Called for every incoming tRPC request.
 */
export const createTRPCContext = async () => {
  const session = await auth();

  return {
    session,
    db,
  };
};

/**
 * Context Type Export
 * -------------------
 * WHY: Other files need to know the shape of context for type checking.
 *      Exporting the type enables proper typing in routers and middleware.
 */
export type Context = Awaited<ReturnType<typeof createTRPCContext>>;

/**
 * =============================================================================
 * tRPC INITIALIZATION
 * =============================================================================
 *
 * WHY: This creates the core tRPC instance that everything else builds upon.
 *      The transformer option enables serialization of complex types.
 *
 * WHAT: Initialize tRPC with our context type and superjson transformer.
 *       Superjson allows sending Dates, Maps, Sets, etc. over the wire.
 *
 * =============================================================================
 */
const t = initTRPC.context<Context>().create({
  /**
   * Transformer
   * -----------
   * WHY: JSON can't serialize Dates, Maps, Sets, undefined, etc.
   *      Superjson handles these automatically, preserving types.
   *
   * WHAT: Serializes complex types on server, deserializes on client.
   *       Your procedure can return a Date and the client receives a Date.
   */
  transformer: superjson,
});

/**
 * =============================================================================
 * PROCEDURE BUILDERS
 * =============================================================================
 *
 * WHY: Different procedures need different access levels. Public procedures
 *      are accessible to anyone, while protected procedures require auth.
 *      Building these once avoids repetition across routers.
 *
 * WHAT: Pre-configured procedure builders to use in routers.
 *
 * =============================================================================
 */

/**
 * Router Creator
 * --------------
 * WHY: Routers group related procedures together (like controllers in MVC).
 *      Each feature area gets its own router.
 *
 * WHAT: Factory function to create typed routers.
 */
export const createTRPCRouter = t.router;

/**
 * Public Procedure
 * ----------------
 * WHY: Some operations don't require authentication (fetching public data,
 *      health checks, etc.). Public procedures skip auth checks.
 *
 * WHAT: Base procedure with no authentication requirement.
 *       Context still includes session (may be null).
 *
 * USAGE:
 *   export const myRouter = createTRPCRouter({
 *     publicEndpoint: publicProcedure.query(() => "Hello!"),
 *   });
 */
export const publicProcedure = t.procedure;

/**
 * Protected Procedure
 * -------------------
 * WHY: Most data-modifying operations require authentication. The middleware
 *      ensures only logged-in users can access these procedures.
 *
 * WHAT: Procedure that throws UNAUTHORIZED if session is missing.
 *       Context is narrowed to guarantee session.user exists.
 *
 * USAGE:
 *   export const myRouter = createTRPCRouter({
 *     protectedEndpoint: protectedProcedure.query(({ ctx }) => {
 *       // ctx.session.user is guaranteed to exist
 *       return ctx.session.user;
 *     }),
 *   });
 */
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "You must be logged in to access this resource",
    });
  }

  return next({
    ctx: {
      ...ctx,
      // Narrow the session type - guaranteed to have user
      session: ctx.session,
    },
  });
});
