import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware(
  async (auth, request) => {
    // Just authenticate, no need for explicit protect
    // Protected routes will be handled by redirecting unauthenticated users
  }
);

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|gif|svg|ttf|woff2?|ico|cur|heic|heif|mp4)(?:\\?.*)?$)[^?]*(?:\\?.*)?$)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
