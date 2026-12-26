import { Component, OnInit, inject, input, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { BookService } from '../core/book.service';
import { CartService } from '../core/cart.service';
import { errorMessage } from '../core/errors';
import { Book } from '../core/models';

@Component({
  selector: 'app-book-detail',
  imports: [RouterLink, CurrencyPipe],
  template: `
    <a routerLink="/books">← Back to books</a>
    @if (error()) { <div class="alert error">{{ error() }}</div> }
    @if (message()) { <div class="alert success">{{ message() }}</div> }

    @if (book(); as b) {
      <div class="card">
        <h1>{{ b.title }}</h1>
        <p class="muted">by {{ b.author }} · {{ b.category }} · ISBN {{ b.isbn }}</p>
        <p>{{ b.description || 'No description.' }}</p>
        <p><strong>{{ b.price | currency }}</strong> · {{ b.stockQuantity }} in stock</p>
        <div class="actions">
          @if (auth.isLoggedIn()) {
            <button class="btn primary" (click)="addToCart(b)" [disabled]="b.stockQuantity === 0">Add to cart</button>
          }
          @if (auth.isAdmin()) {
            <a class="btn" [routerLink]="['/books', b.id, 'edit']">Edit</a>
            <button class="btn danger" (click)="remove(b)">Delete</button>
          }
        </div>
      </div>
    }
  `,
})
export class BookDetailComponent implements OnInit {
  /** Bound from the :id route param (withComponentInputBinding). */
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  private readonly books = inject(BookService);
  private readonly cart = inject(CartService);
  private readonly router = inject(Router);

  readonly book = signal<Book | null>(null);
  readonly error = signal<string | null>(null);
  readonly message = signal<string | null>(null);

  ngOnInit(): void {
    this.books.get(Number(this.id())).subscribe({
      next: (b) => this.book.set(b),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  addToCart(b: Book): void {
    this.error.set(null);
    this.cart.add(b.id, 1).subscribe({
      next: () => this.message.set('Added to cart.'),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  remove(b: Book): void {
    if (!confirm(`Delete "${b.title}"?`)) return;
    this.books.delete(b.id).subscribe({
      next: () => this.router.navigate(['/books']),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
}
