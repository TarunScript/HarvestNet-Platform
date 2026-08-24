/**
 * Frontend-Only Mock Authentication Store & Service
 * 
 * CRITICAL: This is strictly a frontend prototype development layer.
 * Zero backend APIs, database schemas, or server endpoints are altered.
 * When real backend authentication is plugged in, this service can be cleanly replaced.
 */

import { MOCK_FARMER_PROFILE } from "./mock-data";

export interface MockUser {
  id: string;
  name: string;
  phoneOrEmail: string;
  password?: string;
  country: string;
  region: string;
  hasRegisteredLand: boolean;
  hasCompletedOnboarding: boolean;
  hasCreatedFirstField: boolean;
  preferredLanguage: string;
  createdAt: number;
}

const STORAGE_ACCOUNTS_KEY = "harvestnet_mock_accounts";
const STORAGE_SESSION_KEY = "harvestnet_mock_session";
const STORAGE_LOGGED_OUT_KEY = "harvestnet_logged_out";

// ── Default Seeded Demo Account ──
export const DEMO_MOCK_USER: MockUser = {
  id: MOCK_FARMER_PROFILE.farmer_id,
  name: MOCK_FARMER_PROFILE.display_name,
  phoneOrEmail: "demo@farm.app",
  password: "Demo1234",
  country: "India",
  region: "Meerut, Uttar Pradesh",
  hasRegisteredLand: true,
  hasCompletedOnboarding: true,
  hasCreatedFirstField: true,
  preferredLanguage: "en",
  createdAt: 1700000000000,
};

function normalizeKey(str: string): string {
  return str.trim().toLowerCase();
}

function loadAccounts(): MockUser[] {
  if (typeof window === "undefined") return [DEMO_MOCK_USER];
  try {
    const raw = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
    if (!raw) {
      const initial = [DEMO_MOCK_USER];
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed: MockUser[] = JSON.parse(raw);
    // Ensure demo account always exists in store
    const hasDemo = parsed.some(
      (u) =>
        normalizeKey(u.phoneOrEmail) === normalizeKey(DEMO_MOCK_USER.phoneOrEmail) ||
        normalizeKey(u.phoneOrEmail) === "+91 98765 43210"
    );
    if (!hasDemo) {
      parsed.unshift(DEMO_MOCK_USER);
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch (e) {
    console.warn("[mockAuthService] loadAccounts error:", e);
    return [DEMO_MOCK_USER];
  }
}

function saveAccounts(accounts: MockUser[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.warn("[mockAuthService] saveAccounts error:", e);
  }
}

export const mockAuthService = {
  /**
   * Get the currently active mock session user (if any)
   */
  getCurrentUser(): MockUser | null {
    if (typeof window === "undefined") return null;
    try {
      const isLoggedOut = localStorage.getItem(STORAGE_LOGGED_OUT_KEY) === "true";
      const sessionUserId = localStorage.getItem(STORAGE_SESSION_KEY);
      const accounts = loadAccounts();

      if (sessionUserId) {
        const found = accounts.find((u) => u.id === sessionUserId);
        if (found) return found;
      }

      // If user hasn't explicitly logged out and no specific session set, default to demo account for prototype preview
      if (!isLoggedOut) {
        localStorage.setItem(STORAGE_SESSION_KEY, DEMO_MOCK_USER.id);
        return DEMO_MOCK_USER;
      }

      return null;
    } catch (e) {
      return null;
    }
  },

  /**
   * Sign In against local mock accounts
   */
  signIn(credentials: { phoneOrEmail: string; password?: string }): MockUser {
    const rawInput = (credentials.phoneOrEmail || "").trim();
    const rawPass = (credentials.password || "").trim();

    if (!rawInput) {
      const err = new Error("Enter your email or phone number");
      (err as any).code = "EMPTY_IDENTIFIER";
      throw err;
    }

    if (!rawPass) {
      const err = new Error("Enter your password");
      (err as any).code = "EMPTY_PASSWORD";
      throw err;
    }

    const normInput = normalizeKey(rawInput);
    const accounts = loadAccounts();

    // Look up by email or phone (also match demo aliases)
    const user = accounts.find((u) => {
      const uKey = normalizeKey(u.phoneOrEmail);
      if (uKey === normInput) return true;
      if (normInput === "demo@farm.app" && uKey === "+91 98765 43210") return true;
      if (normInput === "+91 98765 43210" && uKey === "demo@farm.app") return true;
      return false;
    });

    if (!user) {
      const err = new Error("Account not found");
      (err as any).code = "ACCOUNT_NOT_FOUND";
      throw err;
    }

    // Check password if configured on mock user
    if (user.password && user.password !== rawPass) {
      // Allow Demo1234 for demo account
      if (!(user.id === DEMO_MOCK_USER.id && rawPass === "Demo1234")) {
        const err = new Error("Incorrect password");
        (err as any).code = "INCORRECT_PASSWORD";
        throw err;
      }
    }

    // Login successful: update session
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_LOGGED_OUT_KEY);
      localStorage.setItem(STORAGE_SESSION_KEY, user.id);
      window.dispatchEvent(new Event("harvestnet_auth_change"));
    }

    return user;
  },

  /**
   * Sign Up: create a new mock user in local storage
   */
  signUp(data: {
    name: string;
    phoneOrEmail: string;
    password?: string;
    country?: string;
    region?: string;
  }): MockUser {
    const name = (data.name || "").trim();
    const rawInput = (data.phoneOrEmail || "").trim();
    const rawPass = (data.password || "").trim();

    if (!name) {
      const err = new Error("Enter your name");
      (err as any).code = "EMPTY_NAME";
      throw err;
    }

    if (!rawInput) {
      const err = new Error("Enter your email or phone number");
      (err as any).code = "EMPTY_IDENTIFIER";
      throw err;
    }

    if (!rawPass) {
      const err = new Error("Enter your password");
      (err as any).code = "EMPTY_PASSWORD";
      throw err;
    }

    if (rawPass.length < 6) {
      const err = new Error("Password must be at least 6 characters");
      (err as any).code = "PASSWORD_TOO_SHORT";
      throw err;
    }

    const normInput = normalizeKey(rawInput);
    const accounts = loadAccounts();

    // Check duplicate
    const exists = accounts.some(
      (u) => normalizeKey(u.phoneOrEmail) === normInput
    );
    if (exists) {
      const err = new Error("Account already exists");
      (err as any).code = "ACCOUNT_EXISTS";
      throw err;
    }

    const newUser: MockUser = {
      id: `farmer-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name,
      phoneOrEmail: rawInput,
      password: rawPass,
      country: data.country || "India",
      region: data.region || "Meerut District",
      hasRegisteredLand: false,
      hasCompletedOnboarding: false, // New users start with onboarding
      hasCreatedFirstField: false,
      preferredLanguage: "en",
      createdAt: Date.now(),
    };

    accounts.push(newUser);
    saveAccounts(accounts);

    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_LOGGED_OUT_KEY);
      localStorage.setItem(STORAGE_SESSION_KEY, newUser.id);
      window.dispatchEvent(new Event("harvestnet_auth_change"));
    }

    return newUser;
  },

  /**
   * Sign Out: clear session
   */
  signOut(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_SESSION_KEY);
    localStorage.setItem(STORAGE_LOGGED_OUT_KEY, "true");
    window.dispatchEvent(new Event("harvestnet_auth_change"));
  },

  /**
   * Update active mock user record
   */
  updateCurrentUser(updates: Partial<MockUser>): MockUser | null {
    const current = this.getCurrentUser();
    if (!current) return null;

    const accounts = loadAccounts();
    const updated = { ...current, ...updates };

    const idx = accounts.findIndex((u) => u.id === current.id);
    if (idx !== -1) {
      accounts[idx] = updated;
    } else {
      accounts.push(updated);
    }

    saveAccounts(accounts);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_SESSION_KEY, updated.id);
      localStorage.removeItem(STORAGE_LOGGED_OUT_KEY);
      window.dispatchEvent(new Event("harvestnet_auth_change"));
    }
    return updated;
  },

  /**
   * Mark onboarding completed or skipped for active mock user
   */
  markOnboardingCompleted(): MockUser | null {
    return this.updateCurrentUser({
      hasCompletedOnboarding: true,
      hasCreatedFirstField: true,
      hasRegisteredLand: true,
    });
  },

  /**
   * Skip onboarding for active mock user
   */
  skipOnboarding(): MockUser | null {
    return this.updateCurrentUser({
      hasCompletedOnboarding: true,
    });
  },
};
