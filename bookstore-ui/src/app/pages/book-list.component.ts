import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { BookService } from '../core/book.service';
import { CartService } from '../core/cart.service';
import { errorMessage } from '../core/errors';
import { Book } from '../core/models';

@Component({
  selector: 'app-book-list',
  imports: [FormsModule, RouterLink, CurrencyPipe],
  template: `
    <div class="toolbar">
      <h1>Books</h1>
      @if (auth.isAdmin()) {
        <a class="btn primary" routerLink="/books/new">+ New book</a>
      }
    </div>

    @if (message()) { <div class="alert success">{{ message() }}</div> }
    @if (error()) { <div class="alert error">{{ error() }}</div> }

    <form class="filters" (ngSubmit)="applyFilters()">
      <input name="q" [(ngModel)]="q" placeholder="Search title / author" maxlength="100">
      <input name="category" [(ngModel)]="category" placeholder="Category" maxlength="100">
      <select name="sort" [(ngModel)]="sort" (ngModelChange)="applyFilters()">
        <option value="title,asc">Title A–Z</option>
        <option value="title,desc">Title Z–A</option>
        <option value="author,asc">Author A–Z</option>
        <option value="price,asc">Price low–high</option>
        <option value="price,desc">Price high–low</option>
        <option value="category,asc">Category A–Z</option>
      </select>
      <button class="btn" type="submit">Search</button>
    </form>

    <table class="table">
      <thead>
        <tr>
          <th>Title</th><th>Author</th><th>Category</th>
          <th class="num">Price</th><th class="num">Stock</th><th></th>
        </tr>
      </thead>
      <tbody>
        @for (b of books(); track b.id) {
          <tr>
            <td><a [routerLink]="['/books', b.id]">{{ b.title }}</a></td>
            <td>{{ b.author }}</td>
            <td>{{ b.category }}</td>
            <td class="num">{{ b.price | currency }}</td>
            <td class="num">{{ b.stockQuantity }}</td>
            <td class="actions">
              @if (auth.isLoggedIn()) {
                <button class="btn small" (click)="addToCart(b)" [disabled]="b.stockQuantity === 0">Add to cart</button>
              }
              @if (auth.isAdmin()) {
                <a class="btn small" [routerLink]="['/books', b.id, 'edit']">Edit</a>
                <button class="btn small danger" (click)="remove(b)">Delete</button>
              }
            </td>
          </tr>
        } @empty {
          <tr><td colspan="6" class="muted center">{{ loading() ? 'Loading…' : 'No books found.' }}</td></tr>
        }
      </tbody>
    </table>

    <div class="pager">
      <button class="btn small" (click)="go(page() - 1)" [disabled]="page() === 0">Prev</button>
      <span>Page {{ page() + 1 }} of {{ totalPages() || 1 }} · {{ total() }} books</span>
      <button class="btn small" (click)="go(page() + 1)" [disabled]="page() + 1 >= totalPages()">Next</button>
    </div>
  `,
})
export class BookListComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly bookService = inject(BookService);
  private readonly cart = inject(CartService);

  readonly books = signal<Book[]>([]);
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly total = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly message = signal<string | null>(null);

  q = '';
  category = '';
  sort = 'title,asc';
  private readonly size = 10;

  ngOnInit(): void {
    this.load();
  }

  applyFilters(): void {
    this.page.set(0);
    this.load();
  }

  go(p: number): void {
    this.page.set(p);
    this.load();
  }

  addToCart(b: Book): void {
    this.reset();
    this.cart.add(b.id, 1).subscribe({
      next: () => this.message.set(`Added "${b.title}" to cart.`),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  remove(b: Book): void {
    if (!confirm(`Delete "${b.title}"?`)) return;
    this.reset();
    this.bookService.delete(b.id).subscribe({
      next: () => {
        this.message.set(`Deleted "${b.title}".`);
        this.load();
      },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  private load(): void {
    this.loading.set(true);
    this.bookService
      .search({ q: this.q.trim(), category: this.category.trim(), page: this.page(), size: this.size, sort: this.sort })
      .subscribe({
        next: (res) => {
          this.books.set(res.content);
          this.totalPages.set(res.totalPages);
          this.total.set(res.totalElements);
          this.loading.set(false);
        },
        error: (e) => {
          this.loading.set(false);
          this.error.set(errorMessage(e));
        },
      });
  }

  private reset(): void {
    this.error.set(null);
    this.message.set(null);
  }
}
