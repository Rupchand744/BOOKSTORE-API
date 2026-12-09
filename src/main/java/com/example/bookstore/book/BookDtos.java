package com.example.bookstore.book;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class BookDtos {

    private BookDtos() {
    }

    public record BookRequest(
            @NotBlank @Pattern(regexp = "^[0-9X-]{10,17}$", message = "must be a valid ISBN") String isbn,
            @NotBlank @Size(max = 255) String title,
            @NotBlank @Size(max = 255) String author,
            @NotBlank @Size(max = 100) String category,
            @Size(max = 2000) String description,
            @NotNull @DecimalMin("0.01") @DecimalMax("100000.00") BigDecimal price,
            @Min(0) @Max(1_000_000) int stockQuantity) {
    }

    public record BookResponse(Long id, String isbn, String title, String author, String category,
            String description, BigDecimal price, int stockQuantity) {
        public static BookResponse from(Book b) {
            return new BookResponse(b.getId(), b.getIsbn(), b.getTitle(), b.getAuthor(), b.getCategory(),
                    b.getDescription(), b.getPrice(), b.getStockQuantity());
        }
    }
}
