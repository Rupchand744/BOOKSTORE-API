package com.example.bookstore.cart;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bookstore.book.Book;
import com.example.bookstore.book.BookRepository;
import com.example.bookstore.common.ApiException;
import com.example.bookstore.user.UserRepository;

@Service
@Transactional
public class CartService {

    private static final int MAX_PER_LINE = 100;

    private final CartItemRepository items;
    private final BookRepository books;
    private final UserRepository users;

    public CartService(CartItemRepository items, BookRepository books, UserRepository users) {
        this.items = items;
        this.books = books;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public CartDtos.CartResponse get(Long userId) {
        return toResponse(items.findAllByUserId(userId));
    }

    public CartDtos.CartResponse add(Long userId, CartDtos.AddItemRequest req) {
        Book book = books.findById(req.bookId()).orElseThrow(() -> ApiException.notFound("Book not found"));
        CartItem item = items.findByUserIdAndBookId(userId, book.getId()).orElse(null);
        int newQty = req.quantity() + (item == null ? 0 : item.getQuantity());
        if (newQty > MAX_PER_LINE) {
            throw ApiException.badRequest("Maximum quantity per book is " + MAX_PER_LINE);
        }
        if (newQty > book.getStockQuantity()) {
            throw ApiException.conflict("Insufficient stock");
        }
        if (item == null) {
            items.save(new CartItem(users.getReferenceById(userId), book, newQty));
        } else {
            item.setQuantity(newQty);
        }
        items.flush();
        return get(userId);
    }

    public CartDtos.CartResponse setQuantity(Long userId, Long bookId, CartDtos.UpdateItemRequest req) {
        CartItem item = items.findByUserIdAndBookId(userId, bookId)
                .orElseThrow(() -> ApiException.notFound("Item not in cart"));
        if (req.quantity() > item.getBook().getStockQuantity()) {
            throw ApiException.conflict("Insufficient stock");
        }
        item.setQuantity(req.quantity());
        items.flush();
        return get(userId);
    }

    public CartDtos.CartResponse remove(Long userId, Long bookId) {
        items.findByUserIdAndBookId(userId, bookId).ifPresent(items::delete);
        items.flush();
        return get(userId);
    }

    private static CartDtos.CartResponse toResponse(List<CartItem> list) {
        List<CartDtos.CartItemResponse> lines = list.stream().map(i -> {
            BigDecimal line = i.getBook().getPrice().multiply(BigDecimal.valueOf(i.getQuantity()));
            return new CartDtos.CartItemResponse(i.getBook().getId(), i.getBook().getTitle(),
                    i.getBook().getPrice(), i.getQuantity(), line);
        }).toList();
        BigDecimal total = lines.stream().map(CartDtos.CartItemResponse::lineTotal).reduce(BigDecimal.ZERO,
                BigDecimal::add);
        return new CartDtos.CartResponse(lines, total);
    }
}
