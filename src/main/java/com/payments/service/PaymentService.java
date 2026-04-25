package com.payments.service;
import com.payments.dto.*;
import com.payments.exception.*;
import com.payments.model.Transaction;
import com.payments.model.Transaction.TransactionStatus;
import com.payments.model.User;
import com.payments.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;
@Service @RequiredArgsConstructor @Slf4j
public class PaymentService {
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public TransactionResponse transfer(TransferRequest request) {
        Optional<Transaction> existing = transactionRepository.findByIdempotencyKey(request.getIdempotencyKey());
        if (existing.isPresent()) return toResponse(existing.get());
        if (request.getSenderId().equals(request.getReceiverId()))
            throw new IllegalArgumentException("Sender and receiver cannot be the same");
        User sender = userRepository.findById(request.getSenderId())
            .orElseThrow(() -> new ResourceNotFoundException("Sender not found: " + request.getSenderId()));
        User receiver = userRepository.findById(request.getReceiverId())
            .orElseThrow(() -> new ResourceNotFoundException("Receiver not found: " + request.getReceiverId()));
        Transaction transaction = Transaction.builder().sender(sender).receiver(receiver)
            .amount(request.getAmount()).status(TransactionStatus.PENDING)
            .idempotencyKey(request.getIdempotencyKey()).description(request.getDescription()).build();
        transactionRepository.save(transaction);
        if (request.isSimulateFailure()) {
            transaction.setStatus(TransactionStatus.FAILED);
            transaction.setFailureReason("Simulated payment failure - rollback triggered");
            transactionRepository.save(transaction);
            throw new PaymentFailureException("Payment failed: simulated. All changes rolled back.");
        }
        if (sender.getBalance().compareTo(request.getAmount()) < 0) {
            transaction.setStatus(TransactionStatus.FAILED);
            transaction.setFailureReason("Insufficient balance. Available: " + sender.getBalance());
            transactionRepository.save(transaction);
            throw new InsufficientBalanceException("Insufficient balance. Available: " + sender.getBalance());
        }
        sender.setBalance(sender.getBalance().subtract(request.getAmount()));
        receiver.setBalance(receiver.getBalance().add(request.getAmount()));
        userRepository.save(sender); userRepository.save(receiver);
        transaction.setStatus(TransactionStatus.SUCCESS);
        transactionRepository.save(transaction);
        log.info("Transaction {} completed. {} -^> {}, amount: {}", transaction.getId(), sender.getId(), receiver.getId(), request.getAmount());
        return toResponse(transaction);
    }
    @Transactional(readOnly = true)
    public Page<TransactionResponse> getTransactionHistory(Long userId, String status, int page, int size) {
        userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Transaction> transactions = (status status.isBlank())
            ? transactionRepository.findByUserIdAndStatus(userId, TransactionStatus.valueOf(status.toUpperCase()), pageable)
            : transactionRepository.findAllByUserId(userId, pageable);
        return transactions.map(this::toResponse);
    }
    @Transactional(readOnly = true)
    public TransactionResponse getTransactionStatus(Long id) {
        return toResponse(transactionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + id)));
    }
    private TransactionResponse toResponse(Transaction t) {
        return TransactionResponse.builder().id(t.getId()).senderId(t.getSender().getId())
            .senderName(t.getSender().getName()).receiverId(t.getReceiver().getId())
            .receiverName(t.getReceiver().getName()).amount(t.getAmount()).status(t.getStatus())
            .idempotencyKey(t.getIdempotencyKey()).description(t.getDescription())
            .failureReason(t.getFailureReason()).createdAt(t.getCreatedAt()).build();
    }
}
