import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ── Users ──────────────────────────────────────────────
export const createUser = (data) =>
  api.post('/api/users', data).then((r) => r.data)

export const getUser = (id) =>
  api.get(`/api/users/${id}`).then((r) => r.data)

// ── Balances ───────────────────────────────────────────
export const deposit = (id, data) =>
  api.post(`/api/users/${id}/deposit`, data).then((r) => r.data)

// ── Payments ───────────────────────────────────────────
export const transfer = (data) =>
  api.post('/api/payments/transfer', data).then((r) => r.data)

export const getTransactions = (userId, params) =>
  api.get(`/api/payments/transactions/${userId}`, { params }).then((r) => r.data)

export const getTransactionStatus = (id) =>
  api.get(`/api/payments/transactions/${id}/status`).then((r) => r.data)

export const simulateFailure = (data) =>
  api.post('/api/payments/simulate-failure', data).then((r) => r.data)
