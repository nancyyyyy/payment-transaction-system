import { useState } from 'react'
import { Search, ChevronRight, RefreshCw } from 'lucide-react'
import Card from '../components/Card'
import Btn from '../components/Btn'
import Input from '../components/Input'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import ToastContainer, { useToast } from '../components/Toast'
import { getTransactions, getTransactionStatus } from '../api'

const fmt = (n) =>
  n == null ? '—' : `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })}`

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '—'

const STATUSES = ['ALL', 'SUCCESS', 'FAILED', 'PENDING', 'ROLLED_BACK']

export default function Transactions() {
  const { toasts, show } = useToast()

  const [userId, setUserId]       = useState('')
  const [txns, setTxns]           = useState([])
  const [loading, setLoading]     = useState(false)
  const [fetched, setFetched]     = useState(false)
  const [filter, setFilter]       = useState('ALL')
  const [selected, setSelected]   = useState(null)

  // Status check
  const [txnId, setTxnId]         = useState('')
  const [statusResult, setStatusResult] = useState(null)
  const [checkingStatus, setCheckingStatus] = useState(false)

  const fetchTxns = async () => {
    if (!userId.trim()) return show('Enter a user ID', 'error')
    setLoading(true); setFetched(false); setTxns([]); setSelected(null)
    try {
      const res = await getTransactions(userId)
      const data = Array.isArray(res.data || res) ? (res.data || res) : []
      setTxns(data)
      setFetched(true)
      if (data.length === 0) show('No transactions found for this user')
    } catch (e) {
      show(e.response?.data?.message || 'Failed to fetch transactions', 'error')
    } finally {
      setLoading(false)
    }
  }

  const checkStatus = async () => {
    if (!txnId.trim()) return show('Enter a transaction ID', 'error')
    setCheckingStatus(true); setStatusResult(null)
    try {
      const res = await getTransactionStatus(txnId)
      setStatusResult(res.data || res)
    } catch (e) {
      show(e.response?.data?.message || 'Transaction not found', 'error')
    } finally {
      setCheckingStatus(false)
    }
  }

  const filtered = filter === 'ALL' ? txns : txns.filter((t) => t.status === filter)

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }} className="fade-in">
      <PageHeader title="Transaction History" subtitle="Browse and filter payment records" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>

        {/* Main panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Search bar */}
          <Card style={{ padding: 20 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 160 }}>
                <Input
                  label="User ID"
                  type="number"
                  placeholder="Enter user ID..."
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchTxns()}
                />
              </div>
              <Btn onClick={fetchTxns} loading={loading}>
                <Search size={14} />
                Load History
              </Btn>
              {fetched && (
                <Btn variant="ghost" onClick={fetchTxns}>
                  <RefreshCw size={14} />
                </Btn>
              )}
            </div>
          </Card>

          {/* Filter tabs */}
          {fetched && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {STATUSES.map((s) => {
                const count = s === 'ALL' ? txns.length : txns.filter((t) => t.status === s).length
                return (
                  <button
                    key={s}
                    onClick={() => { setFilter(s); setSelected(null) }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 99,
                      fontSize: 12, fontWeight: 600,
                      border: '1px solid',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                      borderColor: filter === s ? 'var(--accent)' : 'var(--border)',
                      background:  filter === s ? 'var(--accent-dim)' : 'var(--bg-2)',
                      color:       filter === s ? 'var(--accent)' : 'var(--text-2)',
                    }}
                  >
                    {s} {count > 0 && <span style={{ opacity: 0.7 }}>({count})</span>}
                  </button>
                )
              })}
            </div>
          )}

          {/* Table */}
          {fetched && (
            <Card style={{ overflow: 'hidden' }}>
              {filtered.length === 0 ? (
                <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-3)' }}>
                  <p style={{ fontSize: 14 }}>No transactions match this filter</p>
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['TX ID', 'From', 'To', 'Amount', 'Status', 'Date', ''].map((h) => (
                        <th key={h} style={{
                          padding: '12px 16px', textAlign: 'left',
                          fontSize: 11, fontWeight: 600, color: 'var(--text-3)',
                          letterSpacing: '0.06em', textTransform: 'uppercase',
                          whiteSpace: 'nowrap',
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t) => (
                      <tr
                        key={t.id}
                        onClick={() => setSelected(selected?.id === t.id ? null : t)}
                        style={{
                          borderBottom: '1px solid var(--border)',
                          cursor: 'pointer',
                          background: selected?.id === t.id ? 'var(--accent-dim)' : 'transparent',
                          transition: 'background 0.1s',
                        }}
                        onMouseEnter={(e) => { if (selected?.id !== t.id) e.currentTarget.style.background = 'var(--bg-3)' }}
                        onMouseLeave={(e) => { if (selected?.id !== t.id) e.currentTarget.style.background = 'transparent' }}
                      >
                        <td style={{ padding: '13px 16px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-2)' }}>#{t.id}</td>
                        <td style={{ padding: '13px 16px', fontSize: 13 }}>{t.senderName}</td>
                        <td style={{ padding: '13px 16px', fontSize: 13 }}>{t.receiverName}</td>
                        <td style={{ padding: '13px 16px', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700 }}>{fmt(t.amount)}</td>
                        <td style={{ padding: '13px 16px' }}><StatusBadge status={t.status} /></td>
                        <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>{fmtDate(t.createdAt)}</td>
                        <td style={{ padding: '13px 16px' }}>
                          <ChevronRight size={14} color="var(--text-3)" style={{ transform: selected?.id === t.id ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          )}

          {/* Expanded detail */}
          {selected && (
            <Card className="fade-in" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <h3 style={{ fontSize: 14, fontWeight: 600 }}>Transaction #{selected.id}</h3>
                <StatusBadge status={selected.status} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
                {[
                  ['Sender',          `${selected.senderName} (#${selected.senderId})`],
                  ['Receiver',        `${selected.receiverName} (#${selected.receiverId})`],
                  ['Amount',          fmt(selected.amount)],
                  ['Description',     selected.description || '—'],
                  ['Idempotency Key', selected.idempotencyKey],
                  ['Created',         fmtDate(selected.createdAt)],
                  ...(selected.failureReason ? [['Failure Reason', selected.failureReason]] : []),
                ].map(([k, v]) => (
                  <div key={k}>
                    <p style={{ fontSize: 10, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{k}</p>
                    <p style={{
                      fontSize: 13, fontWeight: 500, wordBreak: 'break-all',
                      fontFamily: k === 'Amount' || k === 'Idempotency Key' ? 'var(--font-mono)' : 'inherit',
                      color: k === 'Failure Reason' ? 'var(--red)' : 'var(--text)',
                    }}>{v}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar: status check */}
        <div>
          <Card style={{ padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 18 }}>Check TX Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Input
                label="Transaction ID"
                type="number"
                placeholder="e.g. 42"
                value={txnId}
                onChange={(e) => setTxnId(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && checkStatus()}
              />
              <Btn variant="ghost" onClick={checkStatus} loading={checkingStatus} style={{ width: '100%', justifyContent: 'center' }}>
                <Search size={14} />
                Check Status
              </Btn>
            </div>

            {statusResult && (
              <div className="fade-in" style={{ marginTop: 18, padding: 16, background: 'var(--bg-3)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                {[
                  ['TX ID',   statusResult.id],
                  ['Status',  null],
                  ['From',    statusResult.senderName],
                  ['To',      statusResult.receiverName],
                  ['Amount',  fmt(statusResult.amount)],
                  ['Date',    fmtDate(statusResult.createdAt)],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8 }}>
                    <span style={{ fontSize: 11, color: 'var(--text-3)', flexShrink: 0 }}>{k}</span>
                    {k === 'Status'
                      ? <StatusBadge status={statusResult.status} />
                      : <span style={{ fontSize: 12, fontWeight: 500, textAlign: 'right', fontFamily: k === 'TX ID' || k === 'Amount' ? 'var(--font-mono)' : 'inherit' }}>{v}</span>
                    }
                  </div>
                ))}
                {statusResult.failureReason && (
                  <p style={{ fontSize: 11, color: 'var(--red)', marginTop: 8, lineHeight: 1.5 }}>
                    {statusResult.failureReason}
                  </p>
                )}
              </div>
            )}
          </Card>

          {/* Legend */}
          <Card style={{ padding: 20, marginTop: 16 }}>
            <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>
              Status Legend
            </p>
            {[
              ['SUCCESS',     'Transfer completed, balances updated'],
              ['PENDING',     'Processing in progress'],
              ['FAILED',      'Transfer rejected or errored'],
              ['ROLLED_BACK', 'Balances restored after failure'],
            ].map(([s, desc]) => (
              <div key={s} style={{ marginBottom: 12 }}>
                <StatusBadge status={s} />
                <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4, lineHeight: 1.4 }}>{desc}</p>
              </div>
            ))}
          </Card>
        </div>
      </div>

      <ToastContainer toasts={toasts} />
    </div>
  )
}
