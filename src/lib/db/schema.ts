/**
 * =============================================================================
 * DATABASE SCHEMA - Drizzle ORM Table Definitions
 * =============================================================================
 *
 * WHY: The schema defines the structure of our database tables. Using Drizzle
 *      ORM gives us type-safe database operations - TypeScript knows exactly
 *      what columns exist and their types, catching errors at compile time
 *      rather than runtime.
 *
 * WHAT: This file defines all database tables for our application:
 *       - NextAuth required tables (users, accounts, sessions, verificationTokens)
 *       - Application-specific tables can be added below the auth tables
 *
 * FUTURE:
 *   - Add application-specific tables (posts, comments, etc.)
 *   - Implement soft deletes with deletedAt columns
 *   - Add audit columns (createdBy, updatedBy)
 *   - Consider using Drizzle's relations API for type-safe joins
 *
 * =============================================================================
 */

import {
  pgTable,
  text,
  timestamp,
  primaryKey,
  integer,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

// =============================================================================
// NEXTAUTH REQUIRED TABLES
// =============================================================================
//
// These tables are required by NextAuth.js for storing user authentication data.
// The schema follows the NextAuth Drizzle adapter specification.
// See: https://authjs.dev/getting-started/adapters/drizzle
//

/**
 * Users Table
 * -----------
 * WHY: Stores core user identity information. This is the central table that
 *      other auth tables reference. Each user has one record here regardless
 *      of how many OAuth providers they've connected.
 *
 * WHAT: Contains user profile data like name, email, and avatar. The email
 *       is optional because some OAuth providers don't share it.
 *
 * FUTURE:
 *   - Add role column for authorization (admin, user, etc.)
 *   - Add preferences JSON column for user settings
 *   - Add onboarding status tracking
 */
export const users = pgTable("user", {
  // Primary identifier - using text for compatibility with OAuth provider IDs
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  // User's display name from OAuth or manual entry
  name: text("name"),

  // Email address - nullable because some providers don't share it
  email: text("email").unique(),

  // Timestamp when user verified their email (null if unverified)
  emailVerified: timestamp("emailVerified", { mode: "date" }),

  // URL to user's profile picture from OAuth provider
  image: text("image"),
});

/**
 * Accounts Table
 * --------------
 * WHY: Links OAuth provider accounts to users. A single user can have multiple
 *      accounts (Google + GitHub), enabling "Login with..." flexibility.
 *
 * WHAT: Stores OAuth tokens and provider-specific data. The compound primary
 *       key (provider + providerAccountId) ensures uniqueness per provider.
 *
 * FUTURE:
 *   - Implement token refresh logic for expired access tokens
 *   - Add scopes column to track granted permissions
 *   - Consider encrypting sensitive tokens at rest
 */
export const accounts = pgTable(
  "account",
  {
    // Reference to the user who owns this account
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    // OAuth account type (oauth, oidc, email, credentials)
    type: text("type").$type<AdapterAccountType>().notNull(),

    // Provider identifier (google, github, etc.)
    provider: text("provider").notNull(),

    // User's ID within the provider's system
    providerAccountId: text("providerAccountId").notNull(),

    // OAuth tokens - stored for API access to provider services
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    // Compound primary key ensures one account per provider per user
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

/**
 * Sessions Table
 * --------------
 * WHY: Tracks active user sessions when using database session strategy.
 *      This enables features like "sign out everywhere" and session management.
 *
 * WHAT: Each row represents an active session with an expiry time.
 *       The sessionToken is stored in the user's browser cookie.
 *
 * FUTURE:
 *   - Add device/browser info for session management UI
 *   - Add IP address for security monitoring
 *   - Implement session activity tracking (lastActive timestamp)
 */
export const sessions = pgTable("session", {
  // Unique token stored in browser cookie
  sessionToken: text("sessionToken").primaryKey(),

  // Reference to the authenticated user
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),

  // When this session expires and becomes invalid
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

/**
 * Verification Tokens Table
 * -------------------------
 * WHY: Stores temporary tokens for email verification and password reset.
 *      These are single-use and expire after a set time for security.
 *
 * WHAT: Links a token to an identifier (usually email) with an expiry.
 *       Used by magic link / email sign-in flows.
 *
 * FUTURE:
 *   - Add rate limiting columns to prevent abuse
 *   - Track verification attempts for security monitoring
 */
export const verificationTokens = pgTable(
  "verificationToken",
  {
    // The identifier (usually email address)
    identifier: text("identifier").notNull(),

    // The actual token sent to user
    token: text("token").notNull(),

    // Expiry timestamp for security
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (verificationToken) => [
    // Compound primary key - one token per identifier
    primaryKey({
      columns: [verificationToken.identifier, verificationToken.token],
    }),
  ]
);

// =============================================================================
// APPLICATION TABLES
// =============================================================================
//
// Add your application-specific tables below. These tables extend beyond
// authentication to store your app's business data.
//
// Example:
//
// export const posts = pgTable("post", {
//   id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
//   title: text("title").notNull(),
//   content: text("content"),
//   authorId: text("authorId").references(() => users.id),
//   createdAt: timestamp("createdAt").defaultNow(),
//   updatedAt: timestamp("updatedAt").defaultNow(),
// });
//
