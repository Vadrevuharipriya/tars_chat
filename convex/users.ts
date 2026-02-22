import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createOrUpdateUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        email: args.email,
        name: args.name,
        imageUrl: args.imageUrl,
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      imageUrl: args.imageUrl,
      createdAt: Date.now(),
    });
  },
});

export const getCurrentUser = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    return user || null;
  },
});

export const getUserById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

export const getAllUsers = query({
  args: { currentUserId: v.optional(v.id("users")) },
  handler: async (ctx, args) => {
    const allUsers = await ctx.db.query("users").collect();
    if (args.currentUserId) {
      return allUsers.filter((u) => u._id !== args.currentUserId);
    }
    return allUsers;
  },
});

export const searchUsers = query({
  args: { query: v.string(), currentUserId: v.optional(v.id("users")) },
  handler: async (ctx, args) => {
    const allUsers = await ctx.db.query("users").collect();
    const searchQuery = args.query.toLowerCase();

    return allUsers.filter(
      (u) =>
        (!args.currentUserId || u._id !== args.currentUserId) &&
        (u.name.toLowerCase().includes(searchQuery) ||
          u.email.toLowerCase().includes(searchQuery))
    );
  },
});

