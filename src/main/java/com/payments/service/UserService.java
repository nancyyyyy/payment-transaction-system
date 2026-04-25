package com.payments.service;
import com.payments.dto.*;
import com.payments.exception.ResourceNotFoundException;
import com.payments.model.User;
import com.payments.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
@Service @RequiredArgsConstructor @Slf4j
public class UserService {
    private final UserRepository userRepository;
    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new IllegalArgumentException("Email already registered: " + request.getEmail());
        User user = User.builder().name(request.getName()).email(request.getEmail())
            .balance(request.getInitialBalance()  BigDecimal.ZERO).build();
        User saved = userRepository.save(user);
        log.info("Created user {} with email {}", saved.getId(), saved.getEmail());
        return toResponse(saved);
    }
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        return toResponse(user);
    }
    @Transactional
    public UserResponse deposit(Long userId, BigDecimal amount) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        user.setBalance(user.getBalance().add(amount));
        return toResponse(userRepository.save(user));
    }
    private UserResponse toResponse(User user) {
        return UserResponse.builder().id(user.getId()).name(user.getName()).email(user.getEmail())
            .balance(user.getBalance()).createdAt(user.getCreatedAt()).build();
    }
}
