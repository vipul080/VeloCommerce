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
public class OrderItemResponse {

    private Long productId;
    private String productName;
    private Integer quantity;
    private BigDecimal price;
    private BigDecimal subtotal;
    private String imageUrl;

    public OrderItemResponse(Long productId, String productName, Integer quantity,
                             BigDecimal price, BigDecimal subtotal) {
        this(productId, productName, quantity, price, subtotal, null);
    }
}
