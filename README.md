# Tars Chat - Real-Time Messaging Application

A modern, real-time chat application built with **Next.js 13+**, **TypeScript**, **Convex**, **Clerk**, and **Tailwind CSS**.

## Features Implemented

### Core Features (Completed)
1. ✅ **Authentication** - Sign up/login using Clerk with email and social providers
2. ✅ **User Profiles** - Store and display user information in Convex
3. ✅ **User Discovery** - Browse all users and search by name/email
4. ✅ **Direct Messages** - One-on-one private conversations
5. ✅ **Message Persistence** - All messages stored in Convex database
6. ✅ **Responsive Design** - Mobile-friendly sidebar that collapses on small screens
7. ✅ **Online Status** - Real-time online indicator for users
8. ✅ **Empty States** - Helpful messages for empty conversation lists
9. ✅ **Message Display** - Real-time message updates with timestamps
10. ✅ **User Session Management** - Automatic user sync between Clerk and Convex

## Tech Stack

- **Frontend**: Next.js 13+ (App Router), React 18
- **Language**: TypeScript
- **Database**: Convex (real-time backend)
- **Authentication**: Clerk
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Deployment**: Vercel

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Main chat interface
│   ├── sign-in/                  # Clerk sign-in
│   ├── sign-up/                  # Clerk sign-up
│   ├── layout.tsx                # Root layout
│   └── globals.css               # Global styles
├── components/providers/
│   └── ConvexClientProvider.tsx
├── hooks/
│   └── useAuth.ts
└── middleware.ts

convex/
├── schema.ts                      # Database schema
├── users.ts                       # User management
├── conversations.ts               # Conversations
├── messages.ts                    # Messages
└── presence.ts                    # Online status
```

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- Clerk account (free at https://clerk.com)
- Convex account (free at https://convex.dev)

### Quick Start (Development)

1. **Clone and install**
   ```bash
   git clone <your-repo>
   cd tars_chat_app
   npm install
   ```

2. **Start Convex** (in one terminal)
   ```bash
   npx convex dev
   ```
   This creates automatic `.env.local` entries for Convex.

3. **Get Clerk Keys** (required for production, optional for dev)
   - Go to https://dashboard.clerk.com
   - Create an app
   - Copy `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`
   - Paste into `.env.local` (or skip for development)

4. **Start Next.js** (in another terminal)
   ```bash
   npm run dev
   ```
   App runs on http://localhost:3000

5. **Access the app**
   - Without Clerk keys: You'll see the sign-in landing page (UI only)
   - With Clerk keys: Full authentication and chat functionality

### Production Build

To build for production:

1. **Set all environment variables** in `.env.local` or `.env.production.local`
2. **Run build**
   ```bash
   npm run build
   npm start
   ```

### Environment Variables

Copy `.env.example` and fill in your values:

```bash
cp .env.example .env.local
# Edit .env.local with your Clerk keys
```

**Required for development:**
- `NEXT_PUBLIC_CONVEX_URL` (auto-set by `npx convex dev`)
- `NEXT_PUBLIC_CONVEX_SITE_URL` (auto-set by `npx convex dev`)

**Required for production:**
- All variables in `.env.example`

## Database Schema

### Users Table
- `clerkId` - Unique identifier from Clerk
- `email` - Email address
- `name` - Display name
- `imageUrl` - Avatar URL
- `createdAt` - Registration timestamp

### Conversations Table
- `participants` - Array of user IDs
- `isGroup` - Boolean for group chats
- `groupName` - Optional group name
- `createdBy` - Creator user ID
- `lastMessage` - Latest message preview
- `lastMessageAt` - Timestamp

### Messages Table
- `conversationId` - Parent conversation
- `senderId` - Author user ID
- `content` - Message text
- `createdAt` - Sent timestamp
- `isDeleted` - Soft delete flag

### Supporting Tables
- `onlineUsers` - Active user tracking
- `typingIndicators` - Typing status
- `unreadMessages` - Unread counts
- `reactions` - Emoji reactions

## Key Functions

### Users (`convex/users.ts`)
- `createOrUpdateUser()` - Clerk sync
- `getCurrentUser()` - Get user by ID
- `getAllUsers()` - List all users
- `searchUsers()` - Search functionality

### Conversations (`convex/conversations.ts`)
- `getOrCreateConversation()` - Get or create chat
- `getUserConversations()` - Get user's chats
- `getConversation()` - Single conversation
- `updateLastMessage()` - Update preview

### Messages (`convex/messages.ts`)
- `sendMessage()` - Send message
- `getConversationMessages()` - Get history
- `deleteMessage()` - Soft delete
- `addReaction()` - Add emoji
- `clearUnreadCount()` - Mark as read

### Presence (`convex/presence.ts`)
- `updatePresence()` - Mark online
- `getOnlineUsers()` - Get active users
- `setTypingIndicator()` - Show typing
- `getTypingUsers()` - Who's typing

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Go to https://vercel.com/new
3. Import repository
4. Add environment variables
5. Deploy!

### Production Setup

1. Create production Convex project
2. Update `NEXT_PUBLIC_CONVEX_URL`
3. Create production Clerk app
4. Update all Clerk keys
5. Configure redirect URLs in Clerk

## Running Convex Dashboard

```bash
npx convex dashboard
```

## Features Ready for Extension

- Message reactions infrastructure
- Soft delete implementation
- Typing indicators framework
- Unread message tracking
- Online/offline status system
- Group chat table structure

## Code Quality

- Full TypeScript type safety
- Clean separation of concerns
- Error handling throughout
- Responsive mobile design
- Next.js best practices
- Convex real-time subscriptions ready

## Troubleshooting

### Convex Connection
- Ensure `npx convex dev` is running
- Check `NEXT_PUBLIC_CONVEX_URL` in `.env.local`
- Look for port conflicts

### Clerk Auth
- Verify Clerk keys in `.env.local`
- Check Clerk dashboard allowed URLs
- Confirm middleware is configured

### Messages Not Showing
- Check browser console for errors
- Verify message table exists in Convex
- Ensure user IDs sync correctly

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Convex Docs](https://docs.convex.dev)
- [Clerk Docs](https://clerk.com/docs)
- [Tailwind CSS](https://tailwindcss.com)

---

**Built with** ❤️ **for the Tars Full Stack Engineer Internship Challenge 2026**
