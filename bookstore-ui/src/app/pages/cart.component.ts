import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { errorMessage } from '../core/errors';

@Component({
  selector: 'app-cart',
  imports: [FormsModule, RouterLink, CurrencyPipe],
  template: `
    <h1>Your cart</h1>
    @if (error()) { <div class="alert error">{{ error() }}</div> }

    <table class="table">
      <thead>
        <tr><th>Title</th><th class="num">Unit price</th><th class="num">Qty</th><th class="num">Total</th><th></th></tr>
      </thead>
      <tbody>
        @for (i of cart.cart().items; track i.bookId) {
          <tr>
            <td><a [routerLink]="['/books', i.bookId]">{{ i.title }}</a></td>
            <td class="num">{{ i.unitPrice | currency }}</td>
            <td class="num">
              <input class="qty" type="number" min="1" max="100" [ngModel]="i.quantity"
                     (change)="changeQty(i.bookId, $any($event.target).value)">
            </td>
            <td class="num">{{ i.lineTotal | currency }}</td>
            <td class="actions"><button class="btn small danger" (click)="remove(i.bookId)">Remove</button></td>
          </tr>
        } @empty {
          <tr><td colspan="5" class="muted center">Your cart is empty.</td></tr>
        }
      </tbody>
      <tfoot>
        <tr><td colspan="3" class="num"><strong>Total</strong></td>
            <td class="num"><strong>{{ cart.cart().total | currency }}</strong></td><td></td></tr>
      </tfoot>
    </table>
  `,
})
export class CartComponent implements OnInit {
  protected readonly cart = inject(CartService);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.cart.load().subscribe({ error: (e) => this.error.set(errorMessage(e)) });
  }

  changeQty(bookId: number, value: string): void {
    const qty = Number(value);
    if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
      this.error.set('Quantity must be between 1 and 100.');
      this.cart.load().subscribe();
      return;
    }
    this.error.set(null);
    this.cart.setQuantity(bookId, qty).subscribe({ error: (e) => this.error.set(errorMessage(e)) });
  }

  remove(bookId: number): void {
    this.error.set(null);
    this.cart.remove(bookId).subscribe({ error: (e) => this.error.set(errorMessage(e)) });
  }
}
