"use client";

import { useState, useEffect, useCallback } from "react";
import { mockAuthService, MockUser } from "@/lib/mockAuthService";

export type AuthUser = MockUser;

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Synchronize on mount and whenever local storage changes
  const refreshUser = useCallback(() => {
    try {
      const current = mockAuthService.getCurrentUser();
      setUser(current);
    } catch (err) {
      console.warn("[useAuth] Failed to load mock user:", err);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();

    // Listen for storage events (e.g. multi-tab or local updates) and same-tab auth changes
    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === "harvestnet_mock_session" ||
        e.key === "harvestnet_logged_out" ||
        e.key === "harvestnet_mock_accounts"
      ) {
        refreshUser();
      }
    };

    const handleAuthChange = () => {
      refreshUser();
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("harvestnet_auth_change", handleAuthChange);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("harvestnet_auth_change", handleAuthChange);
    };
  }, [refreshUser]);

  const login = useCallback((data: { phoneOrEmail: string; password?: string; name?: string; country?: string }) => {
    const loggedIn = mockAuthService.signIn({
      phoneOrEmail: data.phoneOrEmail,
      password: data.password || "Demo1234",
    });
    setUser(loggedIn);
    setIsLoading(false);
    return loggedIn;
  }, []);

  const signup = useCallback(async (data: { name: string; phoneOrEmail: string; password?: string; country?: string; region?: string }) => {
    const created = mockAuthService.signUp({
      name: data.name,
      phoneOrEmail: data.phoneOrEmail,
      password: data.password || "Demo1234",
      country: data.country || "India",
      region: data.region || "Meerut District",
    });
    setUser(created);
    setIsLoading(false);
    return created;
  }, []);

  const setHasLand = useCallback((status: boolean) => {
    const updated = mockAuthService.updateCurrentUser({ hasRegisteredLand: status });
    if (updated) setUser(updated);
  }, []);

  const completeOnboarding = useCallback(() => {
    const updated = mockAuthService.markOnboardingCompleted();
    if (updated) setUser(updated);
    return updated;
  }, []);

  const skipOnboarding = useCallback(() => {
    const updated = mockAuthService.skipOnboarding();
    if (updated) setUser(updated);
    return updated;
  }, []);

  const logout = useCallback(() => {
    mockAuthService.signOut();
    setUser(null);
    setIsLoading(false);
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    signup,
    setHasLand,
    completeOnboarding,
    skipOnboarding,
    logout,
    refreshUser,
  };
}
