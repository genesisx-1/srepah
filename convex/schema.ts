import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  organizations: defineTable({
    clerkOrgId: v.string(),
    name: v.string(),
    createdAt: v.number(),
  }).index("by_clerk_org", ["clerkOrgId"]),

  users: defineTable({
    orgId: v.string(),
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    role: v.union(
      v.literal("owner"),
      v.literal("admin"),
      v.literal("supervisor"),
      v.literal("guard")
    ),
    createdAt: v.number(),
  })
    .index("by_org", ["orgId"])
    .index("by_clerk_id", ["clerkId"])
    .index("by_org_and_clerk", ["orgId", "clerkId"]),

  sites: defineTable({
    orgId: v.string(),
    name: v.string(),
    address: v.string(),
    lat: v.number(),
    lng: v.number(),
    radiusMeters: v.number(),
    createdAt: v.number(),
  }).index("by_org", ["orgId"]),

  shifts: defineTable({
    orgId: v.string(),
    siteId: v.id("sites"),
    guardId: v.id("users"),
    startTime: v.number(),
    endTime: v.number(),
    status: v.union(
      v.literal("scheduled"),
      v.literal("active"),
      v.literal("completed"),
      v.literal("missed")
    ),
    // For recurring shifts: reference to the parent recurring config
    recurringId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_org", ["orgId"])
    .index("by_org_and_guard", ["orgId", "guardId"])
    .index("by_org_and_site", ["orgId", "siteId"])
    .index("by_org_and_status", ["orgId", "status"]),

  punches: defineTable({
    orgId: v.string(),
    shiftId: v.id("shifts"),
    guardId: v.id("users"),
    type: v.union(v.literal("in"), v.literal("out")),
    timestamp: v.number(),
    lat: v.number(),
    lng: v.number(),
  })
    .index("by_org", ["orgId"])
    .index("by_shift", ["shiftId"])
    .index("by_org_and_guard", ["orgId", "guardId"]),

  // Latest known position for each guard — one doc per guard, upserted on location update
  locations: defineTable({
    orgId: v.string(),
    guardId: v.id("users"),
    lat: v.number(),
    lng: v.number(),
    timestamp: v.number(),
    // Derived status for the dispatch map
    status: v.union(
      v.literal("on_site"),
      v.literal("en_route"),
      v.literal("no_checkin")
    ),
  })
    .index("by_org", ["orgId"])
    .index("by_guard", ["guardId"]),
});
