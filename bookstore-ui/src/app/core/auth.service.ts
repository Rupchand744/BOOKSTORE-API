import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, of, switchMap, tap } from 'rxjs';
import { LoginRequest, RegisterRequest, TokenResponse, User } from './models';

const TOKEN_KEY = 'bookstore.token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(this.loadToken());
  private readonly _user = signal<User | null>(null);

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._token() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');

  /**
   * Restores the user profile after a page reload (token kept in sessionStorage).
   * Returned to the app initializer so route guards run only once the role is known.
   */
  init(): Observable<unknown> {
    if (!this._token()) {
      return of(null);
    }
    return this.loadProfile().pipe(
      catchError(() => {
        this.clear();
        return of(null);
      }),
    );
  }

  register(req: RegisterRequest): Observable<User> {
    return this.http.post<User>('/api/auth/register', req);
  }

  login(req: LoginRequest): Observable<User> {
    return this.http.post<TokenResponse>('/api/auth/login', req).pipe(
      tap((res) => {
        sessionStorage.setItem(TOKEN_KEY, res.accessToken);
        this._token.set(res.accessToken);
      }),
      switchMap(() => this.loadProfile()),
    );
  }

  logout(): void {
    this.clear();
    this.router.navigate(['/login']);
  }

  /** Drops credentials locally (e.g. on 401). */
  clear(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    this._token.set(null);
    this._user.set(null);
  }

  private loadProfile(): Observable<User> {
    return this.http.get<User>('/api/auth/me').pipe(tap((u) => this._user.set(u)));
  }

  private loadToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }
}
