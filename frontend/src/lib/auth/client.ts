import type {
  User,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  AuthError,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

// Token storage keys
const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

/**
 * Token management utilities
 */
export const tokenStorage = {
  getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  setTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    console.log("[TokenStorage] Tokens stored in localStorage");
  },

  clearTokens(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    console.log("[TokenStorage] Tokens cleared from localStorage");
  },

  hasTokens(): boolean {
    return !!this.getAccessToken();
  },
};

/**
 * Get authorization headers for authenticated requests
 */
function getAuthHeaders(): HeadersInit {
  const token = tokenStorage.getAccessToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Parse error response from backend
 */
function parseError(error: unknown): string {
  if (!error || typeof error !== "object") {
    return "An error occurred";
  }

  const authError = error as AuthError;

  if (typeof authError.detail === "string") {
    return authError.detail;
  }

  if (authError.detail && typeof authError.detail === "object" && "message" in authError.detail) {
    return authError.detail.message;
  }

  if ("message" in authError && typeof authError.message === "string") {
    return authError.message;
  }

  return "An error occurred";
}

/**
 * Auth client for communicating with the backend auth API
 */
export const authClient = {
  /**
   * Register a new user
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    let response: Response;

    try {
      response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (networkError) {
      console.error("[AuthClient] Network error during registration:", networkError);
      throw new Error("Unable to connect to server. Please check your connection.");
    }

    if (!response.ok) {
      let errorMessage = "Registration failed";
      try {
        const errorBody = await response.json();
        errorMessage = parseError(errorBody);
      } catch {
        errorMessage = response.statusText || `Registration failed (${response.status})`;
      }
      throw new Error(errorMessage);
    }

    try {
      const authResponse = await response.json() as AuthResponse;

      // Store tokens in localStorage
      if (authResponse.access_token && authResponse.refresh_token) {
        tokenStorage.setTokens(authResponse.access_token, authResponse.refresh_token);
      }

      return authResponse;
    } catch {
      console.error("[AuthClient] Failed to parse registration response");
      throw new Error("Invalid response from server");
    }
  },

  /**
   * Login with email and password
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    console.log("[AuthClient] Starting login request to:", `${API_URL}/auth/login`);
    console.log("[AuthClient] Request payload:", { email: data.email, password: "***" });

    let response: Response;

    try {
      response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      console.log("[AuthClient] Fetch completed");
    } catch (networkError) {
      console.error("[AuthClient] Network error during login:", networkError);
      throw new Error("Unable to connect to server. Please check your connection.");
    }

    console.log("[AuthClient] Response status:", response.status);
    console.log("[AuthClient] Response ok:", response.ok);

    if (!response.ok) {
      console.log("[AuthClient] Response not OK, parsing error...");
      let errorMessage = "Login failed";
      try {
        const errorBody = await response.json();
        console.log("[AuthClient] Error body:", errorBody);
        errorMessage = parseError(errorBody);
      } catch (parseErr) {
        console.error("[AuthClient] Failed to parse error response:", parseErr);
        errorMessage = response.statusText || `Login failed (${response.status})`;
      }
      throw new Error(errorMessage);
    }

    console.log("[AuthClient] Response OK, parsing JSON body...");

    try {
      const authResponse = await response.json() as AuthResponse;
      console.log("[AuthClient] Parsed JSON:", authResponse);
      console.log("[AuthClient] User in response:", authResponse.user);

      if (!authResponse.user) {
        console.error("[AuthClient] No user in response");
        throw new Error("Invalid response: missing user data");
      }

      // Store tokens in localStorage
      if (authResponse.access_token && authResponse.refresh_token) {
        tokenStorage.setTokens(authResponse.access_token, authResponse.refresh_token);
        console.log("[AuthClient] Tokens stored successfully");
      } else {
        console.warn("[AuthClient] No tokens in response");
      }

      console.log("[AuthClient] Login successful, returning response");
      return authResponse;
    } catch (parseErr) {
      console.error("[AuthClient] Failed to parse login response:", parseErr);
      throw new Error("Invalid response from server");
    }
  },

  /**
   * Logout and clear tokens
   */
  async logout(): Promise<void> {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
    } catch {
      // Ignore network errors on logout
    }

    // Always clear tokens locally
    tokenStorage.clearTokens();
  },

  /**
   * Get current authenticated user
   */
  async getMe(): Promise<User | null> {
    console.log("[AuthClient] getMe: Fetching current user from:", `${API_URL}/auth/me`);

    const token = tokenStorage.getAccessToken();
    console.log("[AuthClient] getMe: Has access token:", !!token);

    if (!token) {
      console.log("[AuthClient] getMe: No token, returning null");
      return null;
    }

    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      console.log("[AuthClient] getMe: Response status:", response.status);

      if (!response.ok) {
        console.log("[AuthClient] getMe: Not authenticated (status not ok)");
        // If unauthorized, try to refresh
        if (response.status === 401) {
          const refreshed = await this.refresh();
          if (refreshed) {
            // Retry with new token
            const retryResponse = await fetch(`${API_URL}/auth/me`, {
              method: "GET",
              headers: getAuthHeaders(),
            });
            if (retryResponse.ok) {
              return await retryResponse.json();
            }
          }
          // Clear tokens if refresh failed
          tokenStorage.clearTokens();
        }
        return null;
      }

      const user = await response.json();
      console.log("[AuthClient] getMe: User data:", user);
      return user;
    } catch (err) {
      console.error("[AuthClient] getMe: Error:", err);
      return null;
    }
  },

  /**
   * Refresh access token using refresh token
   */
  async refresh(): Promise<AuthResponse | null> {
    const refreshToken = tokenStorage.getRefreshToken();

    if (!refreshToken) {
      console.log("[AuthClient] refresh: No refresh token available");
      return null;
    }

    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!response.ok) {
        console.log("[AuthClient] refresh: Failed to refresh token");
        tokenStorage.clearTokens();
        return null;
      }

      const authResponse = await response.json() as AuthResponse;

      // Store new tokens
      if (authResponse.access_token && authResponse.refresh_token) {
        tokenStorage.setTokens(authResponse.access_token, authResponse.refresh_token);
        console.log("[AuthClient] refresh: New tokens stored");
      }

      return authResponse;
    } catch {
      console.error("[AuthClient] refresh: Network error");
      return null;
    }
  },
};
