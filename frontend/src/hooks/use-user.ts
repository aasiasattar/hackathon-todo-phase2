"use client";

import { useAuth } from "@/components/providers/auth-provider";

/**
 * Hook to access current user
 */
export function useUser() {
  const { user, isLoading, isAuthenticated } = useAuth();

  return {
    user,
    isLoading,
    isAuthenticated,
  };
}
