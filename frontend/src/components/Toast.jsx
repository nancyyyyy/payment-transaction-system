import { useState, useEffect } from 'react'
import { CheckCircle2, XCircle, X } from 'lucide-react'

export function useToast() {
  const [toasts, setToasts] = useState([])

  const show = (message, type = 'success') => {
    const id = Date.now()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }

  return { toasts, show }
}

export default function ToastContainer({ toasts }) {
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 999 }}>
      {toasts.map((t) => (
        <div
          key={t.id}
          className="fade-in"
          style={{
            background: 'var(--bg-3)',
            border: `1px solid ${t.type === 'error' ? 'var(--red)' : 'var(--accent)'}`,
            borderRadius: 'var(--radius)',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            minWidth: 280,
            maxWidth: 360,
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {t.type === 'error'
            ? <XCircle size={16} color="var(--red)" />
            : <CheckCircle2 size={16} color="var(--accent)" />}
          <span style={{ fontSize: 13, flex: 1, color: 'var(--text)' }}>{t.message}</span>
        </div>
      ))}
    </div>
  )
}
