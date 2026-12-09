package com.example.bookstore.book;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookRepository extends JpaRepository<Book, Long> {

    boolean existsByIsbn(String isbn);

    @Query("""
            select b from Book b
            where (:q = '' or lower(b.title) like concat('%', :q, '%')
                              or lower(b.author) like concat('%', :q, '%'))
              and (:category = '' or lower(b.category) = :category)
            """)
    Page<Book> search(@Param("q") String q, @Param("category") String category, Pageable pageable);

    /** Atomically takes stock; returns 0 rows when insufficient, which prevents overselling. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Book b set b.stockQuantity = b.stockQuantity - :qty where b.id = :id and b.stockQuantity >= :qty")
    int decrementStock(@Param("id") Long id, @Param("qty") int qty);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Book b set b.stockQuantity = b.stockQuantity + :qty where b.id = :id")
    int incrementStock(@Param("id") Long id, @Param("qty") int qty);
}
