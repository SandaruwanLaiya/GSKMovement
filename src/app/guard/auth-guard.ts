import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * AuthGuard – protects routes that require a logged-in user.
 *
 * Angular calls canActivate() BEFORE rendering the target route.
 * If the user is not logged in they are sent to /login instead.
 *
 * Usage in your routes:
 *
 *   { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] }
 */
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    // isLoggedInValue() is synchronous → the router gets an instant answer
    if (this.authService.isLoggedInValue()) {
      return true;          // ✅ allow navigation
    }

    // Not logged in → redirect to login page
    this.router.navigate(['/login']);
    return false;           // 🚫 block navigation
  }
}