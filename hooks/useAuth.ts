"use client";

import { useClerk, useUser } from "@clerk/nextjs";

export interface AuthUserSummary {
  id: string;
  email: string;
  fullName: string;
  imageUrl?: string;
}

export function useAuth() {
  const { user, isLoaded } = useUser();
  const { signOut: clerkSignOut } = useClerk();

  const mappedUser: AuthUserSummary | null = user
    ? {
        id: user.id,
        email: user.primaryEmailAddress?.emailAddress ?? "",
        fullName:
          user.fullName ||
          user.firstName ||
          user.primaryEmailAddress?.emailAddress?.split("@")[0] ||
          "Cloud User",
        imageUrl: user.imageUrl,
      }
    : null;

  const signOut = async () => {
    await clerkSignOut({ redirectUrl: "/login" });
  };

  return {
    user: mappedUser,
    loading: !isLoaded,
    signOut,
  };
}
