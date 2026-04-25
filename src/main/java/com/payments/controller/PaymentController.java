package com.payments.controller;
import com.payments.dto.*;
import com.payments.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {
    private final PaymentService paymentService;
    @PostMapping("/transfer")
    public ResponseEntity<ApiResponse<TransactionResponse>> transfer(@Valid @RequestBody TransferRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Transfer completed", paymentService.transfer(request)));
    }
    @GetMapping("/transactions/{userId}")
    public ResponseEntity<ApiResponse<Page<TransactionResponse>>> getHistory(
            @PathVariable Long userId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getTransactionHistory(userId, status, page, size)));
    }
    @GetMapping("/transactions/{id}/status")
    public ResponseEntity<ApiResponse<TransactionResponse>> getStatus(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getTransactionStatus(id)));
    }
    @PostMapping("/simulate-failure")
    public ResponseEntity<ApiResponse<TransactionResponse>> simulateFailure(@Valid @RequestBody TransferRequest request) {
        request.setSimulateFailure(true);
        return ResponseEntity.ok(ApiResponse.success(paymentService.transfer(request)));
    }
}
