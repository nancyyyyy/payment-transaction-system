import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import './index.css'
import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import Transfer from './pages/Transfer'
import Transactions from './pages/Transactions'
import { Zap } from 'lucide-react'

const NAV = [
  { to: '/',            label: 'Dashboard'    },
  { to: '/users',       label: 'Users'        },
  { to: '/transfer',    label: 'Transfer'     },
  { to: '/transactions',label: 'History'      },
]

function Sidebar() {
  return (
    <aside style={{
      width: 220, flexShrink: 0,
      background: 'var(--bg-2)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      padding: '28px 0',
      position: 'sticky', top: 0, height: '100vh',
    }}>
      {/* Logo */}
      <div style={{ padding: '0 24px 32px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Zap size={16} color="#0a0c10" fill="#0a0c10" />
        </div>
        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 14, letterSpacing: '0.04em' }}>
          PaySys
        </span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1 }}>
        <div style={{ padding: '0 12px', marginBottom: 4 }}>
          <span style={{ fontSize: 10, color: 'var(--text-3)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '0 12px' }}>
            Menu
          </span>
        </div>
        {NAV.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              display: 'block',
              margin: '2px 12px',
              padding: '9px 12px',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--accent)' : 'var(--text-2)',
              background: isActive ? 'var(--accent-dim)' : 'transparent',
              transition: 'all 0.15s',
            })}
          >
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '16px 24px 0', borderTop: '1px solid var(--border)' }}>
        <p style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
          Spring Boot 3 · PG
        </p>
        <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
          Java 17 · ACID
        </p>
      </div>
    </aside>
  )
}

function Layout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg)' }}>
        {children}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"             element={<Dashboard />} />
          <Route path="/users"        element={<Users />} />
          <Route path="/transfer"     element={<Transfer />} />
          <Route path="/transactions" element={<Transactions />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
