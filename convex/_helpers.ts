import { QueryCtx, MutationCtx } from "./_generated/server";

/**
 * Extracts the Clerk org ID from the authenticated identity.
 * Must be called at the top of every query/mutation — this is how
 * multi-tenancy is enforced. Throws if the caller has no active org.
 */
export async function getOrgId(ctx: QueryCtx | MutationCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthenticated");
  }
  // Clerk sets org_id in the JWT when the user has an active organization
  const orgId = (identity as any).org_id as string | undefined;
  if (!orgId) {
    throw new Error("No active organization — select an org before calling this.");
  }
  return orgId;
}

/**
 * Returns the authenticated user's Convex user record for the current org.
 * Throws if not found (i.e. user hasn't been provisioned in this org yet).
 */
export async function getUser(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthenticated");

  const orgId = await getOrgId(ctx);
  const user = await ctx.db
    .query("users")
    .withIndex("by_org_and_clerk", (q) =>
      q.eq("orgId", orgId).eq("clerkId", identity.subject)
    )
    .unique();

  if (!user) throw new Error("User not found in this organization");
  return user;
}
