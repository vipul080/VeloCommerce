package com.vipul.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;


@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CartItemResponse {

    private Long productId;
    private String productName;
    private BigDecimal price;
    private Integer quantity;
    private BigDecimal subtotal;
    private String imageUrl;

    public CartItemResponse(Long productId, String productName, BigDecimal price,
                            Integer quantity, BigDecimal subtotal) {
        this(productId, productName, price, quantity, subtotal, null);
    }
}
