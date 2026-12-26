import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/errors';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="card narrow">
      <h1>Create account</h1>
      @if (error()) { <div class="alert error">{{ error() }}</div> }
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Full name
          <input type="text" formControlName="fullName" maxlength="100">
        </label>
        <label>Email
          <input type="email" formControlName="email" autocomplete="username" maxlength="254">
        </label>
        <label>Password (min 10 characters)
          <input type="password" formControlName="password" autocomplete="new-password" maxlength="72">
        </label>
        @if (form.controls.password.touched && form.controls.password.errors?.['minlength']) {
          <div class="field-error">Password must be at least 10 characters.</div>
        }
        <button class="btn primary" type="submit" [disabled]="form.invalid || busy()">Register</button>
      </form>
      <p class="muted">Already registered? <a routerLink="/login">Sign in</a></p>
    </div>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(72)]],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set(null);
    const { email, password } = this.form.getRawValue();
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () =>
        // Log the new user straight in.
        this.auth.login({ email, password }).subscribe({
          next: () => this.router.navigate(['/books']),
          error: () => this.router.navigate(['/login']),
        }),
      error: (e) => {
        this.busy.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }
}
