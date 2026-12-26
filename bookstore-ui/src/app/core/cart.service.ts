import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Cart } from './models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/cart';

  private readonly _cart = signal<Cart>({ items: [], total: 0 });
  readonly cart = this._cart.asReadonly();
  readonly count = computed(() => this._cart().items.reduce((n, i) => n + i.quantity, 0));

  load(): Observable<Cart> {
    return this.http.get<Cart>(this.url).pipe(tap((c) => this._cart.set(c)));
  }

  add(bookId: number, quantity: number): Observable<Cart> {
    return this.http.post<Cart>(`${this.url}/items`, { bookId, quantity }).pipe(tap((c) => this._cart.set(c)));
  }

  setQuantity(bookId: number, quantity: number): Observable<Cart> {
    return this.http.put<Cart>(`${this.url}/items/${bookId}`, { quantity }).pipe(tap((c) => this._cart.set(c)));
  }

  remove(bookId: number): Observable<Cart> {
    return this.http.delete<Cart>(`${this.url}/items/${bookId}`).pipe(tap((c) => this._cart.set(c)));
  }

  reset(): void {
    this._cart.set({ items: [], total: 0 });
  }
}
