import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getOrCreateConversation = mutation({
  args: {
    currentUserId: v.id("users"),
    participantId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const participants = [args.currentUserId, args.participantId].sort(
      (a, b) => a.localeCompare(b)
    );

    let conversation = await ctx.db
      .query("conversations")
      .filter((q) =>
        q.and(
          q.eq(q.field("participants"), participants),
          q.eq(q.field("isGroup"), false)
        )
      )
      .first();

    if (!conversation) {
      const conversationId = await ctx.db.insert("conversations", {
        participants,
        isGroup: false,
        createdBy: args.currentUserId,
        createdAt: Date.now(),
        lastMessageAt: Date.now(),
      });
      conversation = (await ctx.db.get(conversationId))!;
    }

    return conversation;
  },
});

export const getUserConversations = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const conversations = await ctx.db.query("conversations").collect();

    const userConversations = conversations.filter((c) =>
      c.participants.includes(args.userId)
    );

    const sorted = userConversations.sort(
      (a, b) => (b.lastMessageAt || 0) - (a.lastMessageAt || 0)
    );

    return await Promise.all(
      sorted.map(async (conv) => {
        const otherUserId = conv.participants.find((id) => id !== args.userId);
        const otherUser =
          otherUserId && !conv.isGroup
            ? await ctx.db.get(otherUserId)
            : null;

        return {
          ...conv,
          otherUser,
        };
      })
    );
  },
});

export const getConversation = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.conversationId);
  },
});

export const updateLastMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    lastMessage: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.conversationId, {
      lastMessage: args.lastMessage,
      lastMessageAt: Date.now(),
    });
  },
});
