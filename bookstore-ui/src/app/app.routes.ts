import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards';
import { BookListComponent } from './pages/book-list.component';
import { BookDetailComponent } from './pages/book-detail.component';
import { BookFormComponent } from './pages/book-form.component';
import { CartComponent } from './pages/cart.component';
import { LoginComponent } from './pages/login.component';
import { RegisterComponent } from './pages/register.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'books' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'books', component: BookListComponent },
  // 'new' must be declared before ':id' so it is not parsed as an id.
  // Reachable by any signed-in user so non-admins get a clear "admin only" message instead of a silent redirect.
  { path: 'books/new', component: BookFormComponent, canActivate: [authGuard] },
  { path: 'books/:id/edit', component: BookFormComponent, canActivate: [adminGuard] },
  { path: 'books/:id', component: BookDetailComponent },
  { path: 'cart', component: CartComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'books' },
];
