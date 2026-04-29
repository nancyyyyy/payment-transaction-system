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

---

## Frontend (React)

A full-featured React UI located in the `/frontend` directory.

### Tech Stack
React 18, Vite, React Router v6, Axios, Lucide React

### Pages
| Route | Description |
|-------|-------------|
| `/` | Dashboard with user lookup and system overview |
| `/users` | Create users and deposit funds |
| `/transfer` | Send transfers and simulate failures |
| `/transactions` | Full transaction history with filters |

### Run Locally
```bash
cd frontend
npm install

# Point at your running Spring Boot backend
echo "VITE_API_BASE_URL=" > .env.local   # blank = proxied to localhost:8080

npm run dev
```

### Deploy to Vercel
1. In the Vercel dashboard, set **Root Directory** to `frontend`
2. Add environment variable: `VITE_API_BASE_URL=https://your-backend.railway.app`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Deploy

The `vercel.json` inside `/frontend` handles SPA routing automatically.
