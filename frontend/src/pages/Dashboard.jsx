import { useState } from 'react'
import { Users, ArrowLeftRight, ShieldCheck, Zap } from 'lucide-react'
import Card from '../components/Card'
import Btn from '../components/Btn'
import Input from '../components/Input'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { getUser, getTransactions } from '../api'

const fmt = (n) =>
  n == null ? '—' : `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })}`

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '—'

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <Card style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{
        width: 36, height: 36, borderRadius: 8,
        background: accent || 'var(--accent-dim)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={16} color="var(--accent)" />
      </div>
      <div>
        <p style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 4 }}>
          {label}
        </p>
        <p style={{ fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text)', letterSpacing: '-0.03em' }}>
          {value}
        </p>
      </div>
    </Card>
  )
}

export default function Dashboard() {
  const [userId, setUserId]       = useState('')
  const [userData, setUserData]   = useState(null)
  const [txns, setTxns]           = useState([])
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')

  const lookup = async () => {
    if (!userId.trim()) return
    setLoading(true); setError(''); setUserData(null); setTxns([])
    try {
      const [user, history] = await Promise.all([
        getUser(userId),
        getTransactions(userId),
      ])
      setUserData(user.data || user)
      setTxns(Array.isArray(history.data || history) ? (history.data || history) : [])
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'User not found')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }} className="fade-in">
      <PageHeader
        title="Dashboard"
        subtitle="Payment & Transaction Processing System"
      />

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 36 }}>
        <StatCard icon={Zap}            label="System Status" value="Live"          />
        <StatCard icon={ShieldCheck}    label="Idempotency"   value="Enabled"       />
        <StatCard icon={ArrowLeftRight} label="Transfers"     value="ACID"          />
        <StatCard icon={Users}          label="Rollbacks"     value="Auto"          />
      </div>

      {/* User Lookup */}
      <Card style={{ padding: 28, marginBottom: 28 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 18 }}>Quick User Lookup</h2>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <Input
              label="User ID"
              type="number"
              placeholder="Enter user ID..."
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && lookup()}
              error={error}
            />
          </div>
          <Btn onClick={lookup} loading={loading}>Look Up</Btn>
        </div>

        {userData && (
          <div className="fade-in" style={{ marginTop: 24 }}>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: 12, padding: 20, background: 'var(--bg-3)', borderRadius: 'var(--radius)',
            }}>
              {[
                ['ID',      userData.id],
                ['Name',    userData.name],
                ['Email',   userData.email],
                ['Balance', fmt(userData.balance)],
                ['Joined',  fmtDate(userData.createdAt)],
              ].map(([k, v]) => (
                <div key={k}>
                  <p style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k}</p>
                  <p style={{ fontSize: 14, fontFamily: k === 'Balance' || k === 'ID' ? 'var(--font-mono)' : 'inherit', fontWeight: 500 }}>{v}</p>
                </div>
              ))}
            </div>

            {txns.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <p style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 12, fontWeight: 600 }}>Recent Transactions</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {txns.slice(0, 5).map((t) => (
                    <div key={t.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 16px', background: 'var(--bg-3)', borderRadius: 'var(--radius)',
                      border: '1px solid var(--border)',
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>
                          {t.senderName} → {t.receiverName}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{fmtDate(t.createdAt)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700 }}>{fmt(t.amount)}</span>
                        <StatusBadge status={t.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Feature list */}
      <Card style={{ padding: 28 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 18 }}>System Capabilities</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
          {[
            ['ACID Transactions',     'Postgres-backed, fully atomic fund transfers'],
            ['Idempotency Keys',      'Duplicate payment prevention at the API layer'],
            ['Failure Simulation',    'Test rollback behavior with the simulate endpoint'],
            ['Balance Management',    'Create users and deposit funds on demand'],
            ['Transaction History',   'Filter and paginate all payment records'],
            ['Auto Rollback',         'Failed payments revert balances automatically'],
          ].map(([title, desc]) => (
            <div key={title} style={{ padding: 16, background: 'var(--bg-3)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)', marginBottom: 4 }}>{title}</p>
              <p style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.5 }}>{desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
