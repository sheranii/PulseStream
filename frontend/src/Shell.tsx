import { useState } from 'react'
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom'
import {
  Moon,
  Sun,
  LayoutDashboard,
  LogOut,
  BookOpen,
  ChartColumn,
  Terminal,
  ListTree,
} from 'lucide-react'

export function Brand() {
  return (
    <Link className="brand" to="/">
      <svg width="31" height="28" viewBox="0 0 32 28" fill="none" aria-hidden>
        <path
          d="M1 15h6L12 4l7 20 5-11h7"
          stroke="var(--accent)"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
      </svg>
      PulseStream
    </Link>
  )
}
export function Theme() {
  const [dark, setDark] = useState(
    document.documentElement.dataset.theme === 'dark',
  )
  return (
    <button
      aria-label={dark ? 'Use light theme' : 'Use dark theme'}
      onClick={() => {
        const next = dark ? 'light' : 'dark'
        document.documentElement.dataset.theme = next
        localStorage.setItem('theme', next)
        setDark(!dark)
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  )
}
import { useSession, signOut } from './session'

export function Public() {
  const session = useSession()
  return (
    <>
      <header>
        <Brand />
        <nav>
          <NavLink to="/docs">Docs</NavLink>
          <NavLink to={session ? '/dashboard' : '/login'}>
            {session ? 'Console' : 'Sign in'}
          </NavLink>
        </nav>
        <Theme />
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
export function Shell() {
  const session = useSession()
  const { pathname } = useLocation()
  if (!session)
    return <Navigate replace to="/login" state={{ from: pathname }} />
  return (
    <div className="frame">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <aside>
        <Brand />
        <nav aria-label="Workspace">
          <NavLink to="/dashboard">
            <LayoutDashboard />
            Dashboard
          </NavLink>
          <NavLink to="/events">
            <ListTree />
            Events
          </NavLink>
          <NavLink to="/simulator">
            <Terminal />
            Simulator
          </NavLink>
          <NavLink to="/analytics">
            <ChartColumn />
            Analytics
          </NavLink>
          <NavLink to="/docs">
            <BookOpen />
            Docs
          </NavLink>
        </nav>
        <div className="account">
          <small>{session.email}</small>
          <div className="row">
            <Theme />
            <button onClick={() => signOut()}>
              <LogOut />
              Sign out
            </button>
          </div>
        </div>
      </aside>
      <main id="content" tabIndex={-1} key={session.email}>
        <Outlet />
      </main>
    </div>
  )
}
