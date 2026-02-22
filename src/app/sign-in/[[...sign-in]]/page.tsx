"use client";

import { SignIn } from "@clerk/nextjs";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-purple-600">
      <SignIn appearance={{
        elements: {
          rootBox: "mx-auto",
          card: "shadow-xl rounded-2xl"
        }
      }} />
    </div>
  );
}
