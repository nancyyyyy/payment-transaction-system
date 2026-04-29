import { useState } from 'react'
import { ArrowLeftRight, Zap, AlertTriangle } from 'lucide-react'
import Card from '../components/Card'
import Btn from '../components/Btn'
import Input from '../components/Input'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import ToastContainer, { useToast } from '../components/Toast'
import { transfer, simulateFailure } from '../api'

const fmt = (n) =>
  n == null ? '—' : `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })}`

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '—'

function ResultCard({ txn }) {
  return (
    <div className="fade-in" style={{
      marginTop: 22, padding: 18,
      background: 'var(--bg-3)', borderRadius: 'var(--radius)',
      border: '1px solid var(--border)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <p style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Transaction Result
        </p>
        <StatusBadge status={txn.status} />
      </div>
      {[
        ['TX ID',       txn.id],
        ['From',        txn.senderName],
        ['To',          txn.receiverName],
        ['Amount',      fmt(txn.amount)],
        ['Description', txn.description || '—'],
        ['Timestamp',   fmtDate(txn.createdAt)],
        ...(txn.failureReason ? [['Failure', txn.failureReason]] : []),
      ].map(([k, v]) => (
        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, gap: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--text-3)', flexShrink: 0 }}>{k}</span>
          <span style={{
            fontSize: 12, fontWeight: 500, textAlign: 'right',
            fontFamily: k === 'TX ID' || k === 'Amount' ? 'var(--font-mono)' : 'inherit',
            color: k === 'Failure' ? 'var(--red)' : 'var(--text)',
          }}>{v}</span>
        </div>
      ))}
    </div>
  )
}

export default function Transfer() {
  const { toasts, show } = useToast()

  const [form, setForm] = useState({
    senderId: '', receiverId: '', amount: '',
    description: '', idempotencyKey: '',
  })
  const [simForm, setSimForm] = useState({
    senderId: '', receiverId: '', amount: '', idempotencyKey: '',
  })
  const [sending, setSending]     = useState(false)
  const [simming, setSimming]     = useState(false)
  const [result, setResult]       = useState(null)
  const [simResult, setSimResult] = useState(null)

  const genKey = () => `pay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

  const handleTransfer = async () => {
    const { senderId, receiverId, amount } = form
    if (!senderId || !receiverId || !amount) return show('Sender, receiver, and amount are required', 'error')
    setSending(true); setResult(null)
    try {
      const payload = {
        senderId:       parseInt(senderId),
        receiverId:     parseInt(receiverId),
        amount:         parseFloat(amount),
        description:    form.description || undefined,
        idempotencyKey: form.idempotencyKey || genKey(),
      }
      const res = await transfer(payload)
      const txn = res.data || res
      setResult(txn)
      show(`Transfer of ${fmt(amount)} succeeded (TX #${txn.id})`)
      setForm({ senderId: '', receiverId: '', amount: '', description: '', idempotencyKey: '' })
    } catch (e) {
      show(e.response?.data?.message || 'Transfer failed', 'error')
    } finally {
      setSending(false)
    }
  }

  const handleSimulate = async () => {
    const { senderId, receiverId, amount } = simForm
    if (!senderId || !receiverId || !amount) return show('All fields required', 'error')
    setSimming(true); setSimResult(null)
    try {
      const payload = {
        senderId:       parseInt(senderId),
        receiverId:     parseInt(receiverId),
        amount:         parseFloat(amount),
        idempotencyKey: simForm.idempotencyKey || genKey(),
      }
      const res = await simulateFailure(payload)
      const txn = res.data || res
      setSimResult(txn)
      show(`Failure simulated. Status: ${txn.status}`, 'error')
      setSimForm({ senderId: '', receiverId: '', amount: '', idempotencyKey: '' })
    } catch (e) {
      // Backend may return the rolled-back transaction as an error body
      const txn = e.response?.data?.data || e.response?.data
      if (txn?.status) {
        setSimResult(txn)
        show(`Rollback triggered. Status: ${txn.status}`, 'error')
      } else {
        show(e.response?.data?.message || 'Simulation error', 'error')
      }
    } finally {
      setSimming(false)
    }
  }

  const F = ({ label, name, state, setState, ...rest }) => (
    <Input
      label={label}
      value={state[name]}
      onChange={(e) => setState((s) => ({ ...s, [name]: e.target.value }))}
      {...rest}
    />
  )

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1000 }} className="fade-in">
      <PageHeader title="Transfer" subtitle="Move funds between users securely" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>

        {/* Fund Transfer */}
        <Card style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
            <ArrowLeftRight size={16} color="var(--accent)" />
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Fund Transfer</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <F label="Sender ID"   name="senderId"   state={form} setState={setForm} type="number" placeholder="1" />
              <F label="Receiver ID" name="receiverId" state={form} setState={setForm} type="number" placeholder="2" />
            </div>
            <F label="Amount (USD)"     name="amount"      state={form} setState={setForm} type="number" placeholder="200.00" />
            <F label="Description"      name="description" state={form} setState={setForm} placeholder="Rent payment (optional)" />
            <div style={{ position: 'relative' }}>
              <F label="Idempotency Key" name="idempotencyKey" state={form} setState={setForm} placeholder="Auto-generated if blank" />
              <button
                onClick={() => setForm((s) => ({ ...s, idempotencyKey: genKey() }))}
                style={{
                  position: 'absolute', right: 10, bottom: 10,
                  background: 'var(--bg-2)', border: '1px solid var(--border)',
                  borderRadius: 6, padding: '3px 8px', fontSize: 11,
                  color: 'var(--text-2)', cursor: 'pointer',
                }}
              >
                Generate
              </button>
            </div>
            <Btn onClick={handleTransfer} loading={sending} style={{ marginTop: 4 }}>
              <ArrowLeftRight size={14} />
              Send Transfer
            </Btn>
          </div>

          {result && <ResultCard txn={result} />}
        </Card>

        {/* Simulate Failure */}
        <Card style={{ padding: 28, border: '1px solid rgba(248,113,113,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <AlertTriangle size={16} color="var(--red)" />
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Simulate Failure</h2>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 22, lineHeight: 1.6 }}>
            Triggers an intentional payment failure and automatic rollback. Useful for testing ACID guarantees.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <F label="Sender ID"   name="senderId"   state={simForm} setState={setSimForm} type="number" placeholder="1" />
              <F label="Receiver ID" name="receiverId" state={simForm} setState={setSimForm} type="number" placeholder="2" />
            </div>
            <F label="Amount (USD)"    name="amount"         state={simForm} setState={setSimForm} type="number" placeholder="100.00" />
            <div style={{ position: 'relative' }}>
              <F label="Idempotency Key" name="idempotencyKey" state={simForm} setState={setSimForm} placeholder="Auto-generated if blank" />
              <button
                onClick={() => setSimForm((s) => ({ ...s, idempotencyKey: genKey() }))}
                style={{
                  position: 'absolute', right: 10, bottom: 10,
                  background: 'var(--bg-2)', border: '1px solid var(--border)',
                  borderRadius: 6, padding: '3px 8px', fontSize: 11,
                  color: 'var(--text-2)', cursor: 'pointer',
                }}
              >
                Generate
              </button>
            </div>
            <Btn variant="danger" onClick={handleSimulate} loading={simming} style={{ marginTop: 4 }}>
              <Zap size={14} />
              Trigger Failure
            </Btn>
          </div>

          {simResult && <ResultCard txn={simResult} />}
        </Card>
      </div>

      <ToastContainer toasts={toasts} />
    </div>
  )
}
