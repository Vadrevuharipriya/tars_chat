"use client";

import { SignUp } from "@clerk/nextjs";

export const dynamic = "force-dynamic";

export default function SignUpPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-purple-600">
      <SignUp appearance={{
        elements: {
          rootBox: "mx-auto",
          card: "shadow-xl rounded-2xl"
        }
      }} />
    </div>
  );
}
