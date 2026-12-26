import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { BookService } from '../core/book.service';
import { errorMessage } from '../core/errors';
import { BookRequest } from '../core/models';

@Component({
  selector: 'app-book-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <a routerLink="/books">← Back to books</a>
    <div class="card">
      <h1>{{ isEdit() ? 'Edit book' : 'Add new book' }}</h1>
      @if (!auth.isAdmin()) {
        <div class="alert error">
          Only administrators can add or change books. You are signed in as a regular user.
        </div>
      }
      @if (error()) { <div class="alert error">{{ error() }}</div> }
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>ISBN
          <input formControlName="isbn" maxlength="17" placeholder="978-0-13-468599-1">
        </label>
        @if (form.controls.isbn.touched && form.controls.isbn.errors?.['pattern']) {
          <div class="field-error">Use 10–17 characters: digits, X or "-".</div>
        }
        <label>Title <input formControlName="title" maxlength="255"></label>
        <label>Author <input formControlName="author" maxlength="255"></label>
        <label>Category <input formControlName="category" maxlength="100"></label>
        <label>Description
          <textarea formControlName="description" rows="4" maxlength="2000"></textarea>
        </label>
        <div class="row">
          <label>Price
            <input type="number" step="0.01" min="0.01" max="100000" formControlName="price">
          </label>
          <label>Stock quantity
            <input type="number" step="1" min="0" max="1000000" formControlName="stockQuantity">
          </label>
        </div>
        <div class="actions">
          <button class="btn primary" type="submit" [disabled]="form.invalid || busy() || !auth.isAdmin()">Save</button>
          <a class="btn" routerLink="/books">Cancel</a>
        </div>
      </form>
    </div>
  `,
})
export class BookFormComponent implements OnInit {
  /** Present only on the edit route (/books/:id/edit). */
  readonly id = input<string>();

  protected readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly books = inject(BookService);
  private readonly router = inject(Router);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly isEdit = () => this.id() !== undefined;

  readonly form = this.fb.group({
    isbn: ['', [Validators.required, Validators.pattern(/^[0-9X-]{10,17}$/)]],
    title: ['', [Validators.required, Validators.maxLength(255)]],
    author: ['', [Validators.required, Validators.maxLength(255)]],
    category: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(2000)]],
    price: [null as number | null, [Validators.required, Validators.min(0.01), Validators.max(100000)]],
    stockQuantity: [0, [Validators.required, Validators.min(0), Validators.max(1_000_000)]],
  });

  ngOnInit(): void {
    const id = this.id();
    if (id !== undefined) {
      this.books.get(Number(id)).subscribe({
        next: (b) => this.form.patchValue({ ...b, description: b.description ?? '' }),
        error: (e) => this.error.set(errorMessage(e)),
      });
    }
  }

  submit(): void {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set(null);
    const v = this.form.getRawValue();
    const body: BookRequest = {
      isbn: v.isbn!.trim(),
      title: v.title!.trim(),
      author: v.author!.trim(),
      category: v.category!.trim(),
      description: v.description?.trim() || null,
      price: Number(v.price),
      stockQuantity: Number(v.stockQuantity),
    };
    const id = this.id();
    const call = id !== undefined ? this.books.update(Number(id), body) : this.books.create(body);
    call.subscribe({
      next: (saved) => this.router.navigate(['/books', saved.id]),
      error: (e) => {
        this.busy.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }
}
