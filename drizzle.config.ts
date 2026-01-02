/**
 * =============================================================================
 * DRIZZLE KIT CONFIGURATION
 * =============================================================================
 *
 * WHY: Drizzle Kit is the CLI companion to Drizzle ORM. It handles database
 *      migrations, schema introspection, and provides a visual studio for
 *      browsing your data. This config tells it where to find your schema
 *      and how to connect to your database.
 *
 * WHAT: Configuration for drizzle-kit commands:
 *       - npm run db:push    → Push schema changes directly (dev)
 *       - npm run db:generate → Generate SQL migration files
 *       - npm run db:migrate  → Run pending migrations
 *       - npm run db:studio   → Open visual database browser
 *
 * FUTURE:
 *   - Add multiple database configs for different environments
 *   - Configure migration file naming conventions
 *   - Add introspection settings for working with existing databases
 *
 * =============================================================================
 */

import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  /**
   * Schema Location
   * ---------------
   * WHY: Tells Drizzle Kit where to find your table definitions.
   *      It will scan this file to understand your database structure.
   *
   * WHAT: Path to the schema file(s). Can be a glob pattern for
   *       multiple files: "./src/lib/db/schema/*.ts"
   */
  schema: "./src/lib/db/schema.ts",

  /**
   * Output Directory
   * ----------------
   * WHY: When generating migrations, the SQL files need somewhere to go.
   *      Keeping them in a dedicated folder makes them easy to find and
   *      version control.
   *
   * WHAT: Directory where migration files will be created.
   */
  out: "./drizzle",

  /**
   * Database Dialect
   * ----------------
   * WHY: Different databases have different SQL syntax. This tells
   *      Drizzle Kit to generate Postgres-compatible SQL.
   *
   * WHAT: The database type. Options: postgresql, mysql, sqlite
   */
  dialect: "postgresql",

  /**
   * Database Connection
   * -------------------
   * WHY: Drizzle Kit needs to connect to your actual database to
   *      push changes or run migrations. This uses the same URL
   *      as your application.
   *
   * WHAT: Database connection configuration. The URL is loaded from
   *       environment variables via dotenv.
   *
   * SECURITY: Never commit actual database URLs. Use environment
   *           variables and .env files (which should be gitignored).
   */
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },

  /**
   * Additional Options
   * ------------------
   * verbose: Log all SQL statements being executed
   * strict: Fail on warnings (recommended for CI/CD)
   */
  verbose: true,
  strict: true,
});
