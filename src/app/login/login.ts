import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  loginKey: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;
  showPassword: boolean = false;
  accessGranted: boolean = false;

  constructor(private router: Router, private authService: AuthService) {}
  login(): void {
    if (!this.loginKey.trim()) {
      this.errorMessage = 'Please enter your access key.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.loginKey).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/main']); // ← change to your protected route
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Invalid key. Please try again.';
      }
    });
  }
  // login() {
  //   if (!this.loginKey.trim()) {
  //     this.errorMessage = 'Please enter your access key.';
  //     return;
  //   }

  //   this.isLoading = true;
  //   this.errorMessage = '';

  //   setTimeout(() => {
  //     this.isLoading = false;

  //     if (this.loginKey.trim() === this.validKey) {
  //       this.accessGranted = true;
  //       setTimeout(() => this.router.navigate(['/main']), 800);
  //     } else {
  //       this.errorMessage = 'Invalid key. Please try again.';
  //       this.loginKey = '';
  //     }
  //   }, 1000);
  // }

  toggleVisibility() {
    this.showPassword = !this.showPassword;
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') this.login();
    this.errorMessage = '';
  }
}