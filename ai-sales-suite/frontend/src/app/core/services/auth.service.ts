import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'sales' | 'manager';
  expertise: string[];
}

const TOKEN_KEY = 'aiss_token';
const USER_KEY  = 'aiss_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<AuthUser | null>(this.loadUser());
  user = this._user.asReadonly();
  isAuthenticated = computed(() => !!this._user() && !!this.token);

  constructor(private http: HttpClient) {}

  get token(): string | null { return localStorage.getItem(TOKEN_KEY); }

  private loadUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  login(email: string, password: string): Observable<{ token: string; user: AuthUser }> {
    return this.http.post<{ token: string; user: AuthUser }>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap(res => this.persist(res.token, res.user)));
  }

  register(payload: { name: string; email: string; password: string; expertise?: string[] }): Observable<{ token: string; user: AuthUser }> {
    return this.http.post<{ token: string; user: AuthUser }>(`${environment.apiUrl}/auth/register`, payload)
      .pipe(tap(res => this.persist(res.token, res.user)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._user.set(null);
  }

  private persist(token: string, user: AuthUser): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this._user.set(user);
  }
}
