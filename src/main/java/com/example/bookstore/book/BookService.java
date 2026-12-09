package com.example.bookstore.book;

import java.util.Locale;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bookstore.common.ApiException;

@Service
@Transactional
public class BookService {

    private final BookRepository books;

    public BookService(BookRepository books) {
        this.books = books;
    }

    @Transactional(readOnly = true)
    public Page<BookDtos.BookResponse> search(String q, String category, Pageable pageable) {
        return books.search(normalise(q), normalise(category), pageable).map(BookDtos.BookResponse::from);
    }

    @Transactional(readOnly = true)
    public BookDtos.BookResponse get(Long id) {
        return BookDtos.BookResponse.from(find(id));
    }

    public BookDtos.BookResponse create(BookDtos.BookRequest r) {
        String isbn = r.isbn().trim();
        if (books.existsByIsbn(isbn)) {
            throw ApiException.conflict("A book with this ISBN already exists");
        }
        Book saved = books.save(new Book(isbn, r.title().trim(), r.author().trim(), r.category().trim(),
                r.description(), r.price(), r.stockQuantity()));
        return BookDtos.BookResponse.from(saved);
    }

    public BookDtos.BookResponse update(Long id, BookDtos.BookRequest r) {
        Book book = find(id);
        String isbn = r.isbn().trim();
        if (!isbn.equals(book.getIsbn()) && books.existsByIsbn(isbn)) {
            throw ApiException.conflict("A book with this ISBN already exists");
        }
        book.update(isbn, r.title().trim(), r.author().trim(), r.category().trim(), r.description(), r.price(),
                r.stockQuantity());
        return BookDtos.BookResponse.from(books.save(book));
    }

    public void delete(Long id) {
        books.delete(find(id));
    }

    private Book find(Long id) {
        return books.findById(id).orElseThrow(() -> ApiException.notFound("Book not found"));
    }

    private static String normalise(String s) {
        return (s == null || s.isBlank()) ? "" : s.trim().toLowerCase(Locale.ROOT);
    }
}
