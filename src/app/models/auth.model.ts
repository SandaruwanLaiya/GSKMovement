// ─── REQUEST sent TO the API ────────────────────────────────────────────────
export interface LoginRequest {
  key: string; // your API only needs a "key" field
}

// ─── RESPONSE received FROM the API ─────────────────────────────────────────
export interface LoginResponse {
  accessToken: string; // the JWT string
  expiresIn: number;   // seconds until the token expires (e.g. 3599)
  message?: string;   // optional message from the server (e.g. error details)
}

// ─── WHAT we store in localStorage ──────────────────────────────────────────
export interface UserSession {
  accessToken: string;
  expiresAt: number; // Unix timestamp in ms: Date.now() + expiresIn * 1000
}