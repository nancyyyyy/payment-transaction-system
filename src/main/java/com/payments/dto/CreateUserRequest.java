package com.payments.dto;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
@Data
public class CreateUserRequest {
    @NotBlank(message = "Name is required") private String name;
    @NotBlank @Email(message = "Invalid email") private String email;
    @DecimalMin(value = "0.0") private BigDecimal initialBalance = BigDecimal.ZERO;
}
