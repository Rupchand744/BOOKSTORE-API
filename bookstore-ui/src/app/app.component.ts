import { Component, effect, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { CartService } from './core/cart.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="nav">
      <a class="brand" routerLink="/books">Bookstore</a>
      <nav>
        <a routerLink="/books" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Books</a>
        <a routerLink="/books/new" routerLinkActive="active">Add book</a>
        @if (auth.isLoggedIn()) {
          <a routerLink="/cart" routerLinkActive="active">Cart ({{ cart.count() }})</a>
        }
      </nav>
      <div class="spacer"></div>
      @if (auth.user(); as u) {
        <span class="muted">{{ u.fullName }} · {{ u.role }}</span>
        <button class="btn small" (click)="logout()">Sign out</button>
      } @else if (!auth.isLoggedIn()) {
        <a class="btn small" routerLink="/login">Sign in</a>
        <a class="btn small primary" routerLink="/register">Register</a>
      }
    </header>
    <main class="container">
      <router-outlet />
    </main>
  `,
})
export class AppComponent {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);

  constructor() {
    // Keep the header cart badge in sync once a session exists.
    effect(() => {
      if (this.auth.isLoggedIn()) {
        this.cart.load().subscribe({ error: () => undefined });
      }
    });
  }

  logout(): void {
    this.cart.reset();
    this.auth.logout();
  }
}
