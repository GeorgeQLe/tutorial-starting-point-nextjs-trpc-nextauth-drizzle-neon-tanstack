/**
 * =============================================================================
 * USER ROUTER - tRPC Procedures for User Management
 * =============================================================================
 *
 * WHY: User-related operations are common in most applications. This router
 *      demonstrates tRPC patterns: public vs protected procedures, input
 *      validation with Zod, and database queries with Drizzle.
 *
 * WHAT: Provides procedures for:
 *       - Getting the current authenticated user
 *       - Fetching user by ID (for profiles, etc.)
 *       - Updating user profile information
 *
 * FUTURE:
 *   - Add user search functionality
 *   - Implement user deletion (soft delete)
 *   - Add avatar upload integration
 *   - Implement user preferences/settings
 *
 * =============================================================================
 */

import { z } from "zod";
import { eq } from "drizzle-orm";
import {
  createTRPCRouter,
  publicProcedure,
  protectedProcedure,
} from "../init";
import { users } from "@/lib/db/schema";

/**
 * User Router
 * -----------
 * WHY: Groups all user-related procedures together. This makes the API
 *      organized and discoverable: api.user.getMe(), api.user.update(), etc.
 *
 * WHAT: Router containing user CRUD operations.
 */
export const userRouter = createTRPCRouter({
  /**
   * Get Current User
   * ----------------
   * WHY: Many UI components need to know who's logged in. This procedure
   *      returns the full user record with session info.
   *
   * WHAT: Returns the authenticated user or null if not logged in.
   *       Uses the session from context, no input needed.
   *
   * USAGE:
   *   const { data: user } = api.user.getMe.useQuery();
   *   if (user) { console.log(user.name); }
   */
  getMe: publicProcedure.query(async ({ ctx }) => {
    // If not authenticated, return null
    if (!ctx.session?.user?.id) {
      return null;
    }

    // Fetch full user record from database
    const user = await ctx.db.query.users.findFirst({
      where: eq(users.id, ctx.session.user.id),
    });

    return user ?? null;
  }),

  /**
   * Get User by ID
   * --------------
   * WHY: Needed for viewing other users' profiles. Public because profile
   *      pages are typically accessible without authentication.
   *
   * WHAT: Takes a user ID and returns the user record (without sensitive data).
   *
   * USAGE:
   *   const { data: user } = api.user.getById.useQuery({ id: "user-123" });
   */
  getById: publicProcedure
    .input(
      z.object({
        id: z.string().min(1, "User ID is required"),
      })
    )
    .query(async ({ ctx, input }) => {
      const user = await ctx.db.query.users.findFirst({
        where: eq(users.id, input.id),
      });

      if (!user) {
        return null;
      }

      // Return public user info (exclude any sensitive fields if added later)
      return {
        id: user.id,
        name: user.name,
        image: user.image,
        // Don't expose email to other users
      };
    }),

  /**
   * Update User Profile
   * -------------------
   * WHY: Users need to be able to update their own profile information.
   *      Protected because only authenticated users can modify their data.
   *
   * WHAT: Updates the current user's name field. Returns the updated user.
   *
   * SECURITY: Only allows updating the authenticated user's own record.
   *           The user ID comes from the session, not from input.
   *
   * USAGE:
   *   const mutation = api.user.update.useMutation();
   *   mutation.mutate({ name: "New Name" });
   *
   * FUTURE:
   *   - Add more updateable fields (bio, website, etc.)
   *   - Implement optimistic updates on the client
   *   - Add validation for name format/length
   */
  update: protectedProcedure
    .input(
      z.object({
        name: z
          .string()
          .min(1, "Name cannot be empty")
          .max(100, "Name is too long")
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Build update object with only provided fields
      const updateData: Partial<typeof users.$inferInsert> = {};

      if (input.name !== undefined) {
        updateData.name = input.name;
      }

      // Only update if there's something to change
      if (Object.keys(updateData).length === 0) {
        // Return current user if no changes
        return ctx.db.query.users.findFirst({
          where: eq(users.id, ctx.session.user.id),
        });
      }

      // Update and return the user
      const [updatedUser] = await ctx.db
        .update(users)
        .set(updateData)
        .where(eq(users.id, ctx.session.user.id))
        .returning();

      return updatedUser;
    }),
});
