package com.payments.dto;
import com.payments.model.Transaction.TransactionStatus;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Data @Builder
public class TransactionResponse {
    private Long id;
    private Long senderId;
    private String senderName;
    private Long receiverId;
    private String receiverName;
    private BigDecimal amount;
    private TransactionStatus status;
    private String idempotencyKey;
    private String description;
    private String failureReason;
    private LocalDateTime createdAt;
}
