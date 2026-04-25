package com.payments.dto;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
@Data
public class TransferRequest {
    @NotNull private Long senderId;
    @NotNull private Long receiverId;
    @NotNull @DecimalMin(value = "0.01") private BigDecimal amount;
    @NotBlank @Size(max = 100) private String idempotencyKey;
    private String description;
    private boolean simulateFailure = false;
}
