import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center px-6" data-testid="login-page">
      <div class="w-full max-w-md glass rounded-3xl p-8 shadow-glow">
        <div class="mb-8">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs bg-brand-500/15 text-brand-300 border border-brand-500/30 mb-4">
            <span class="w-1.5 h-1.5 rounded-full bg-brand-400"></span>
            AI-Sales Intelligence
          </div>
          <h1 class="font-display text-3xl font-semibold tracking-tight">Welcome back</h1>
          <p class="text-slate-400 mt-1">Sign in to your workspace</p>
        </div>

        <form (ngSubmit)="submit()" class="space-y-4">
          <div>
            <label class="label">Email</label>
            <input type="email" class="input" name="email" [(ngModel)]="email" required
                   placeholder="you@company.com" data-testid="login-email-input" />
          </div>
          <div>
            <label class="label">Password</label>
            <input type="password" class="input" name="password" [(ngModel)]="password" required
                   placeholder="••••••••" data-testid="login-password-input" />
          </div>

          <p *ngIf="error" class="text-sm text-red-400" data-testid="login-error">{{ error }}</p>

          <button type="submit" class="btn-primary w-full" [disabled]="loading"
                  data-testid="login-submit-btn">
            {{ loading ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>

        <div class="mt-6 text-center text-sm text-slate-400">
          New here?
          <a routerLink="/register" class="text-brand-400 hover:text-brand-300 font-medium" data-testid="login-go-register">Create an account</a>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = false;
  error = '';

  submit() {
    this.error = '';
    if (!this.email || !this.password) { this.error = 'Email & password are required'; return; }
    this.loading = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/home']); },
      error: (e) => { this.loading = false; this.error = e?.error?.message || 'Login failed'; }
    });
  }
}
