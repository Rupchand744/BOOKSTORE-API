package com.example.bookstore.auth;

import com.example.bookstore.user.Role;
import com.example.bookstore.user.User;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Email @Size(max = 254) String email,
            // 72 = BCrypt's maximum input length in bytes
            @NotBlank @Size(min = 10, max = 72) String password,
            @NotBlank @Size(max = 100) String fullName) {
    }

    public record LoginRequest(
            @NotBlank @Size(max = 254) String email,
            @NotBlank @Size(max = 72) String password) {
    }

    public record TokenResponse(String accessToken, String tokenType, long expiresInSeconds) {
    }

    public record UserResponse(Long id, String email, String fullName, Role role) {
        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getEmail(), u.getFullName(), u.getRole());
        }
    }
}
