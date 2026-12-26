package com.example.bookstore.common;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.bookstore.book.Book;
import com.example.bookstore.book.BookRepository;
import com.example.bookstore.user.Role;
import com.example.bookstore.user.User;
import com.example.bookstore.user.UserRepository;

/**
 * Honours the {@code app.admin.*} and {@code app.seed-sample-data} properties: creates a bootstrap admin
 * (only when both email and password are supplied) and loads sample books when the catalogue is empty.
 */
@Component
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository users;
    private final BookRepository books;
    private final PasswordEncoder encoder;
    private final String adminEmail;
    private final String adminPassword;
    private final boolean seedSamples;

    public DataInitializer(UserRepository users, BookRepository books, PasswordEncoder encoder,
            @Value("${app.admin.email:}") String adminEmail,
            @Value("${app.admin.password:}") String adminPassword,
            @Value("${app.seed-sample-data:false}") boolean seedSamples) {
        this.users = users;
        this.books = books;
        this.encoder = encoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.seedSamples = seedSamples;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!adminEmail.isBlank() && !adminPassword.isBlank()) {
            String email = adminEmail.trim().toLowerCase(Locale.ROOT);
            if (!users.existsByEmail(email)) {
                users.save(new User(email, encoder.encode(adminPassword), "Administrator", Role.ADMIN));
                log.info("Bootstrap admin account created");
            }
        }
        if (seedSamples && books.count() == 0) {
            books.saveAll(List.of(
                    new Book("978-0-13-468599-1", "Effective Java", "Joshua Bloch", "Programming",
                            "Best practices for the Java platform.", new BigDecimal("45.00"), 25),
                    new Book("978-0-13-235088-4", "Clean Code", "Robert C. Martin", "Programming",
                            "A handbook of agile software craftsmanship.", new BigDecimal("38.50"), 40),
                    new Book("978-0-441-17271-9", "Dune", "Frank Herbert", "Science Fiction",
                            "Epic science fiction saga on the desert planet Arrakis.", new BigDecimal("12.99"), 60)));
            log.info("Sample books loaded");
        }
    }
}
