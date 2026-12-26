import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/errors';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="card narrow">
      <h1>Sign in</h1>
      @if (error()) { <div class="alert error">{{ error() }}</div> }
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Email
          <input type="email" formControlName="email" autocomplete="username" maxlength="254">
        </label>
        <label>Password
          <input type="password" formControlName="password" autocomplete="current-password" maxlength="72">
        </label>
        <button class="btn primary" type="submit" [disabled]="form.invalid || busy()">Sign in</button>
      </form>
      <p class="muted">No account? <a routerLink="/register">Register</a></p>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.maxLength(72)]],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set(null);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl()),
      error: (e) => {
        this.busy.set(false);
        this.error.set(e.status === 401 ? 'Invalid credentials' : errorMessage(e));
      },
    });
  }

  /** Only same-app absolute paths are honoured, to avoid open redirects. */
  private returnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    return url && url.startsWith('/') && !url.startsWith('//') ? url : '/books';
  }
}
