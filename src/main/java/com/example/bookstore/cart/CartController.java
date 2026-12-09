package com.example.bookstore.cart;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService service;

    public CartController(CartService service) {
        this.service = service;
    }

    @GetMapping
    public CartDtos.CartResponse get(@AuthenticationPrincipal Jwt jwt) {
        return service.get(userId(jwt));
    }

    @PostMapping("/items")
    public CartDtos.CartResponse add(@AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CartDtos.AddItemRequest request) {
        return service.add(userId(jwt), request);
    }

    @PutMapping("/items/{bookId}")
    public CartDtos.CartResponse update(@AuthenticationPrincipal Jwt jwt, @PathVariable Long bookId,
            @Valid @RequestBody CartDtos.UpdateItemRequest request) {
        return service.setQuantity(userId(jwt), bookId, request);
    }

    @DeleteMapping("/items/{bookId}")
    public CartDtos.CartResponse remove(@AuthenticationPrincipal Jwt jwt, @PathVariable Long bookId) {
        return service.remove(userId(jwt), bookId);
    }

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}
