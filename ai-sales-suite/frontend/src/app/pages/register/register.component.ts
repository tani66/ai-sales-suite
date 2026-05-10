import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center px-6" data-testid="register-page">
      <div class="w-full max-w-md glass rounded-3xl p-8 shadow-glow">
        <h1 class="font-display text-3xl font-semibold tracking-tight">Create account</h1>
        <p class="text-slate-400 mt-1 mb-6">Start your 14-day free workspace</p>

        <form (ngSubmit)="submit()" class="space-y-4">
          <div>
            <label class="label">Full name</label>
            <input class="input" name="name" [(ngModel)]="name" required data-testid="register-name-input" />
          </div>
          <div>
            <label class="label">Email</label>
            <input type="email" class="input" name="email" [(ngModel)]="email" required data-testid="register-email-input" />
          </div>
          <div>
            <label class="label">Password</label>
            <input type="password" class="input" name="password" [(ngModel)]="password" required minlength="6"
                   data-testid="register-password-input" />
          </div>
          <div>
            <label class="label">Expertise (comma-separated)</label>
            <input class="input" name="expertise" [(ngModel)]="expertise"
                   placeholder="e.g. Web App, Mobile App, Analytics, API"
                   data-testid="register-expertise-input" />
          </div>

          <p *ngIf="error" class="text-sm text-red-400" data-testid="register-error">{{ error }}</p>

          <button type="submit" class="btn-primary w-full" [disabled]="loading" data-testid="register-submit-btn">
            {{ loading ? 'Creating…' : 'Create account' }}
          </button>
        </form>

        <div class="mt-6 text-center text-sm text-slate-400">
          Already have an account?
          <a routerLink="/login" class="text-brand-400 hover:text-brand-300 font-medium" data-testid="register-go-login">Sign in</a>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  name = '';
  email = '';
  password = '';
  expertise = 'Web App, Mobile App, Dashboard, API, Analytics';
  loading = false;
  error = '';

  submit() {
    this.error = '';
    this.loading = true;
    const exp = this.expertise.split(',').map(s => s.trim()).filter(Boolean);
    this.auth.register({ name: this.name, email: this.email, password: this.password, expertise: exp }).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/home']); },
      error: (e) => { this.loading = false; this.error = e?.error?.message || 'Registration failed'; }
    });
  }
}
