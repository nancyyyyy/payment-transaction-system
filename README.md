# Payment & Transaction Processing System

A production-ready REST API for payment processing built with **Java 17**, **Spring Boot 3**, and **PostgreSQL**.

## Features
- Create users and manage balances
- Secure fund transfers with ACID-compliant transactions
- Idempotency keys to prevent duplicate payments
- Failure simulation and automatic rollback
- Full transaction history with filtering

## Tech Stack
Java 17, Spring Boot 3.2, Spring Data JPA, PostgreSQL, Lombok, Maven

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users` | Create a new user |
| GET | `/api/users/{id}` | Get user + balance |
| POST | `/api/users/{id}/deposit` | Add funds |
| POST | `/api/payments/transfer` | Transfer funds |
| GET | `/api/payments/transactions/{userId}` | Transaction history |
| GET | `/api/payments/transactions/{id}/status` | Transaction status |
| POST | `/api/payments/simulate-failure` | Simulate payment failure |

## Running Locally
```bash
createdb payments_db
./mvnw spring-boot:run
```

## Deploy to Railway
1. Push this repo to GitHub
2. Go to railway.app, New Project from GitHub repo
3. Add PostgreSQL plugin
4. Deploy

## Sample Requests

### Create User
```bash
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","initialBalance":1000}'
```

### Transfer Funds
```bash
curl -X POST http://localhost:8080/api/payments/transfer \
  -H "Content-Type: application/json" \
  -d '{"senderId":1,"receiverId":2,"amount":200,"idempotencyKey":"unique-key-abc123","description":"Rent payment"}'
```

### Simulate Failure (Rollback)
```bash
curl -X POST http://localhost:8080/api/payments/simulate-failure \
  -H "Content-Type: application/json" \
  -d '{"senderId":1,"receiverId":2,"amount":100,"idempotencyKey":"fail-test-001"}'
```
