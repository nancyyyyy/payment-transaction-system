export default function Btn({ children, variant = 'primary', loading, style = {}, ...props }) {
  const base = {
    padding: '10px 20px',
    borderRadius: 'var(--radius)',
    fontWeight: 600,
    fontSize: 14,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    transition: 'all 0.15s',
    opacity: props.disabled || loading ? 0.6 : 1,
    cursor: props.disabled || loading ? 'not-allowed' : 'pointer',
  }

  const variants = {
    primary: {
      background: 'var(--accent)',
      color: '#0a0c10',
    },
    ghost: {
      background: 'var(--bg-3)',
      color: 'var(--text)',
      border: '1px solid var(--border)',
    },
    danger: {
      background: 'var(--red-dim)',
      color: 'var(--red)',
      border: '1px solid rgba(248,113,113,0.3)',
    },
  }

  return (
    <button {...props} style={{ ...base, ...variants[variant], ...style }}>
      {loading && <span className="spinner" />}
      {children}
    </button>
  )
}
