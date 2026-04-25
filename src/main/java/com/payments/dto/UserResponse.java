package com.payments.dto;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Data @Builder
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private BigDecimal balance;
    private LocalDateTime createdAt;
}
