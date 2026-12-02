package com.vipul.ecommerce.dto;

import com.vipul.ecommerce.entity.Product;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {

    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private String category;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String imageUrl;

    public ProductResponse(Long id, String name, String description, BigDecimal price,
                           Integer stock, String category,
                           LocalDateTime createdAt, LocalDateTime updatedAt) {
        this(id, name, description, price, stock, category, createdAt, updatedAt, null);
    }
}