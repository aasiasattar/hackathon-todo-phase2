"use client";

import { useAuth } from "@/components/providers/auth-provider";

/**
 * Hook to access session state
 */
export function useSession() {
  const { user, isLoading, isAuthenticated, refreshSession } = useAuth();

  return {
    session: user ? { user, isAuthenticated: true as const } : null,
    isLoading,
    isAuthenticated,
    refresh: refreshSession,
  };
}
