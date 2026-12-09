package com.example.bookstore.cart;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public final class CartDtos {

    private CartDtos() {
    }

    public record AddItemRequest(@NotNull Long bookId, @Min(1) @Max(100) int quantity) {
    }

    public record UpdateItemRequest(@Min(1) @Max(100) int quantity) {
    }

    public record CartItemResponse(Long bookId, String title, BigDecimal unitPrice, int quantity,
            BigDecimal lineTotal) {
    }

    public record CartResponse(List<CartItemResponse> items, BigDecimal total) {
    }
}
