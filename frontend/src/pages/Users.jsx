import { useState } from 'react'
import { UserPlus, PlusCircle } from 'lucide-react'
import Card from '../components/Card'
import Btn from '../components/Btn'
import Input from '../components/Input'
import PageHeader from '../components/PageHeader'
import ToastContainer, { useToast } from '../components/Toast'
import { createUser, deposit, getUser } from '../api'

const fmt = (n) =>
  n == null ? '—' : `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })}`

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '—'

export default function Users() {
  const { toasts, show } = useToast()

  // Create user form
  const [createForm, setCreateForm]   = useState({ name: '', email: '', initialBalance: '' })
  const [creating, setCreating]       = useState(false)
  const [createdUser, setCreatedUser] = useState(null)

  // Deposit form
  const [depForm, setDepForm]         = useState({ userId: '', amount: '' })
  const [depositing, setDepositing]   = useState(false)
  const [afterDeposit, setAfterDeposit] = useState(null)

  const handleCreate = async () => {
    if (!createForm.name || !createForm.email) return show('Name and email required', 'error')
    setCreating(true)
    try {
      const res = await createUser({
        name: createForm.name,
        email: createForm.email,
        initialBalance: parseFloat(createForm.initialBalance) || 0,
      })
      const user = res.data || res
      setCreatedUser(user)
      setCreateForm({ name: '', email: '', initialBalance: '' })
      show(`User "${user.name}" created (ID: ${user.id})`)
    } catch (e) {
      show(e.response?.data?.message || 'Failed to create user', 'error')
    } finally {
      setCreating(false)
    }
  }

  const handleDeposit = async () => {
    if (!depForm.userId || !depForm.amount) return show('User ID and amount required', 'error')
    setDepositing(true); setAfterDeposit(null)
    try {
      await deposit(depForm.userId, { amount: parseFloat(depForm.amount) })
      const updated = await getUser(depForm.userId)
      const user = updated.data || updated
      setAfterDeposit(user)
      setDepForm({ userId: '', amount: '' })
      show(`Deposited ${fmt(depForm.amount)} to ${user.name}`)
    } catch (e) {
      show(e.response?.data?.message || 'Deposit failed', 'error')
    } finally {
      setDepositing(false)
    }
  }

  const Field = ({ label, name, state, setState, ...rest }) => (
    <Input
      label={label}
      value={state[name]}
      onChange={(e) => setState((s) => ({ ...s, [name]: e.target.value }))}
      {...rest}
    />
  )

  return (
    <div style={{ padding: '36px 40px', maxWidth: 900 }} className="fade-in">
      <PageHeader title="Users" subtitle="Create accounts and manage balances" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>

        {/* Create User */}
        <Card style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
            <UserPlus size={16} color="var(--accent)" />
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Create User</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="Full Name"        name="name"           state={createForm} setState={setCreateForm} placeholder="Alice Smith"        />
            <Field label="Email"            name="email"          state={createForm} setState={setCreateForm} placeholder="alice@example.com"   type="email" />
            <Field label="Initial Balance"  name="initialBalance" state={createForm} setState={setCreateForm} placeholder="1000.00"             type="number" />
            <Btn onClick={handleCreate} loading={creating} style={{ marginTop: 4 }}>
              <UserPlus size={14} />
              Create User
            </Btn>
          </div>

          {createdUser && (
            <div className="fade-in" style={{
              marginTop: 20, padding: 16,
              background: 'var(--accent-dim)', borderRadius: 'var(--radius)',
              border: '1px solid rgba(74,222,128,0.2)',
            }}>
              <p style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                User Created
              </p>
              {[['ID', createdUser.id], ['Name', createdUser.name], ['Email', createdUser.email], ['Balance', fmt(createdUser.balance)]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{k}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, fontFamily: k === 'ID' || k === 'Balance' ? 'var(--font-mono)' : 'inherit' }}>{v}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Deposit */}
        <Card style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
            <PlusCircle size={16} color="var(--accent)" />
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Deposit Funds</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input
              label="User ID"
              type="number"
              placeholder="2"
              value={depForm.userId}
              onChange={(e) => setDepForm((s) => ({ ...s, userId: e.target.value }))}
            />
            <Input
              label="Amount (USD)"
              type="number"
              placeholder="500.00"
              value={depForm.amount}
              onChange={(e) => setDepForm((s) => ({ ...s, amount: e.target.value }))}
            />
            <Btn onClick={handleDeposit} loading={depositing} style={{ marginTop: 4 }}>
              <PlusCircle size={14} />
              Deposit
            </Btn>
          </div>

          {afterDeposit && (
            <div className="fade-in" style={{
              marginTop: 20, padding: 16,
              background: 'var(--accent-dim)', borderRadius: 'var(--radius)',
              border: '1px solid rgba(74,222,128,0.2)',
            }}>
              <p style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Updated Balance
              </p>
              {[['User', afterDeposit.name], ['New Balance', fmt(afterDeposit.balance)]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{k}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{v}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <ToastContainer toasts={toasts} />
    </div>
  )
}
