import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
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

  constructor(private router: Router, private authService: AuthService,private cdr: ChangeDetectorRef) {}
  ngOnInit(): void {
    //forcus on the input field when the component loads
    const inputElement = document.getElementById('loginKeyInput') as HTMLInputElement;
    if (inputElement) {
      inputElement.focus();
    }
  }

  login(): void {
    if (!this.loginKey.trim()) {
      this.errorMessage = 'Please enter your access key.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.loginKey).subscribe({
      next: (data) => {
        this.isLoading = false;
        if(data.message === "Success") {
          this.router.navigate(['/main']);
          this.accessGranted = true;
        }
        else {
          this.errorMessage = data.message || 'Invalid key. Please try again.';
          this.loginKey = '';
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Invalid key. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }
  toggleVisibility() {
    this.showPassword = !this.showPassword;
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') this.login();
    this.errorMessage = '';
  }
}