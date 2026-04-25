package com.payments.dto;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
@Data
public class DepositRequest {
    @NotNull @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    private BigDecimal amount;
}
