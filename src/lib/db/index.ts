/**
 * =============================================================================
 * DATABASE CONNECTION - Drizzle ORM with Neon Postgres
 * =============================================================================
 *
 * WHY: We need a centralized database connection that can be reused across
 *      the application. This prevents connection pooling issues and ensures
 *      consistent database access. Using Neon's serverless driver is optimal
 *      for serverless environments like Vercel where traditional connection
 *      pools don't work well.
 *
 * WHAT: Creates a singleton Drizzle ORM instance connected to Neon Postgres.
 *       Uses the @neondatabase/serverless driver which:
 *       - Works over HTTP (no persistent connections needed)
 *       - Supports edge runtimes (Vercel Edge, Cloudflare Workers)
 *       - Auto-scales with serverless functions
 *
 * FUTURE:
 *   - Add connection retry logic for resilience
 *   - Implement query logging for development debugging
 *   - Consider read replicas for scaling read-heavy workloads
 *   - Add connection health checks
 *
 * =============================================================================
 */

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Create Neon SQL client
 * ----------------------
 * WHY: The neon() function creates an HTTP-based SQL executor. Unlike
 *      traditional Postgres clients that maintain persistent connections,
 *      this works by sending queries over HTTP - perfect for serverless.
 *
 * WHAT: Reads DATABASE_URL from environment and creates the SQL client.
 *       The URL contains host, credentials, and database name.
 *
 * NOTE: In serverless environments, each function invocation may create
 *       a new client. Neon handles connection pooling on their end.
 */
const sql = neon(process.env.DATABASE_URL!);

/**
 * Drizzle ORM Instance
 * --------------------
 * WHY: Drizzle provides type-safe database operations. By passing our schema,
 *      we get full TypeScript IntelliSense for table names, column names,
 *      and relationships.
 *
 * WHAT: Creates the main database client used throughout the application.
 *       The { schema } option enables relational queries with db.query.*.
 *
 * USAGE:
 *   import { db } from "@/lib/db";
 *
 *   // Type-safe queries
 *   const users = await db.select().from(schema.users);
 *
 *   // With the query API (requires schema option)
 *   const user = await db.query.users.findFirst({
 *     where: eq(schema.users.id, "123")
 *   });
 */
export const db = drizzle(sql, { schema });

/**
 * Re-export schema for convenience
 * --------------------------------
 * WHY: Allows importing both db and schema from the same location,
 *      reducing import statements in consuming files.
 *
 * USAGE:
 *   import { db, schema } from "@/lib/db";
 *   // or
 *   import { db, users, accounts } from "@/lib/db";
 */
export * from "./schema";
