import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoginRequest, LoginResponse, UserSession } from '../models/auth.model';

@Injectable({
  providedIn: 'root'   // one shared instance across the whole app
})
export class AuthService {

  // ── API endpoint ────────────────────────────────────────────────────────
  // private apiUrl = 'https://corebrainwm.com/infor.Haleon.api/api/Auth/login'; // ← your URL
  private apiUrl = 'https://localhost:7269/api/Auth/login';

  // ── Reactive state (BehaviorSubject keeps the LAST value and replays it) ─
  private loggedIn      = new BehaviorSubject<boolean>(this.hasValidSession());

  constructor(private http: HttpClient) {}

  // ────────────────────────────────────────────────────────────────────────
  // LOGIN  – call the API, save the session, flip the flag
  // ────────────────────────────────────────────────────────────────────────
  login(key: string): Observable<LoginResponse> {
    const body: LoginRequest = { key };
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post<LoginResponse>(this.apiUrl, body, { headers }).pipe(
      tap((response: LoginResponse) => {

        if(response.message !== "Success") {
          return response;
        }
        // Convert "seconds until expiry" into an absolute timestamp
        const expiresAt = Date.now() + response.expiresIn * 1000;

        const session: UserSession = {
          accessToken: response.accessToken,
          expiresAt
        };

        // Persist so the session survives a page refresh
        localStorage.setItem('userSession', JSON.stringify(session));

        // Tell the rest of the app the user is now logged in
        this.loggedIn.next(true);
        return response;
      })
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // LOGOUT  – wipe storage, flip the flag → interceptor + guard react
  // ────────────────────────────────────────────────────────────────────────
  logout(): void {
    localStorage.removeItem('userSession');
    this.loggedIn.next(false);
  }

  // ── Observable for components that want to REACT to login/logout events ─
  isLoggedIn(): Observable<boolean> {
    return this.loggedIn.asObservable();
  }

  // ── Synchronous snapshot – used by AuthGuard for instant route decisions ─
  isLoggedInValue(): boolean {
    return this.loggedIn.value;
  }

  // ── Read the stored token (used by the interceptor) ──────────────────────
  getAccessToken(): string | null {
    const session = this.getSession();
    return session?.accessToken ?? null;
  }

  // ────────────────────────────────────────────────────────────────────────
  // PRIVATE HELPERS
  // ────────────────────────────────────────────────────────────────────────

  private getSession(): UserSession | null {
    try {
      const raw = localStorage.getItem('userSession');
      return raw ? (JSON.parse(raw) as UserSession) : null;
    } catch {
      return null;
    }
  }

  private hasValidSession(): boolean {
    const session = this.getSession();
    if (!session) return false;

    // If token already expired at app start, clean up immediately
    if (Date.now() >= session.expiresAt) {
      localStorage.removeItem('userSession');
      return false;
    }
    return true;
  }
}