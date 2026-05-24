import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * authInterceptor – automatically attaches the JWT to every outgoing HTTP request.
 *
 * Angular calls this function for EVERY HttpClient request in the app.
 * You do NOT need to manually add "Authorization" headers anywhere else.
 *
 * Register in app.config.ts:
 *   provideHttpClient(withInterceptors([authInterceptor]))
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router      = inject(Router);

  const token = authService.getAccessToken();

  // ── 1. No token at all → let the request pass through unchanged ──────────
  //       (e.g. the /login call itself doesn't need a token)
  if (!token) {
    return next(req);
  }

  // ── 2. Token exists but is expired → log out and abort the request ───────
  //       (AuthService.getAccessToken already checks expiry via the session)
  if (!authService.isLoggedInValue()) {
    authService.logout();
    router.navigate(['/login']);
    return throwError(() => new Error('Session expired'));
  }

  // ── 3. Valid token → clone the request and add the Authorization header ───
  //       We clone because HttpRequest objects are immutable
  const authReq = req.clone({
    headers: req.headers.set('Authorization', `Bearer ${token}`)
  });

  // ── 4. Forward the cloned request; handle 401 responses ──────────────────
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {

      if (error.status === 401) {
        // Server rejected the token (revoked, tampered, etc.)
        authService.logout();
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};