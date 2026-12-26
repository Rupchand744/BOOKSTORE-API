import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book, BookRequest, Page } from './models';

export interface BookQuery {
  q?: string;
  category?: string;
  page: number;
  size: number;
  sort: string; // e.g. "title,asc"
}

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/books';

  search(query: BookQuery): Observable<Page<Book>> {
    let params = new HttpParams()
      .set('page', query.page)
      .set('size', query.size)
      .set('sort', query.sort);
    if (query.q) params = params.set('q', query.q);
    if (query.category) params = params.set('category', query.category);
    return this.http.get<Page<Book>>(this.url, { params });
  }

  get(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.url}/${id}`);
  }

  create(book: BookRequest): Observable<Book> {
    return this.http.post<Book>(this.url, book);
  }

  update(id: number, book: BookRequest): Observable<Book> {
    return this.http.put<Book>(`${this.url}/${id}`, book);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
