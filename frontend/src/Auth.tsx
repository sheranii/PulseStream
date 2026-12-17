import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { ArrowRight, Braces, Database, Layers3, Radio } from 'lucide-react'
import { api, message } from './api'
import { didExpire, signIn, useSession } from './session'

export function Landing() {
  const session = useSession()
  return (
    <div className="landing">
      <div className="intro">
        <div className="eyebrow">
          <Radio /> Event streaming console
        </div>
        <h1>
          From event to
          <br />
          account history.
        </h1>
        <p>
          Send JSON events, follow them into storage and inspect counts by type.
          Replay a request with the same ID to see how PulseStream handles
          duplicates.
        </p>
        <div className="row">
          <Link
            className="btn primary"
            to={session ? '/dashboard' : '/register'}
          >
            {session ? 'Open console' : 'Create account'} <ArrowRight />
          </Link>
          <Link className="btn" to="/docs">
            Read the docs
          </Link>
        </div>
      </div>
      <figure className="diagram">
        <figcaption className="mono">01 / Ingestion path</figcaption>
        <div className="nodes">
          <div>
            <Braces />
            REST API<small>Validate</small>
          </div>
          <ArrowRight />
          <div>
            <Layers3 />
            Kafka<small>Partition</small>
          </div>
          <ArrowRight />
          <div>
            <Database />
            Postgres<small>Persist</small>
          </div>
        </div>
        <div className="packet">
          <code>POST /api/events</code>
          <code>202 Accepted</code>
        </div>
      </figure>
      <div className="principles">
        <section>
          <h2>Submit</h2>
          <p>
            Send one event or a batch of up to 100 with client-generated IDs.
          </p>
        </section>
        <section>
          <h2>Inspect</h2>
          <p>
            Filter stored events by exact type. Expand a row to read its
            original payload.
          </p>
        </section>
        <section>
          <h2>Measure</h2>
          <p>
            Compare event types using account totals cached in Redis for ten
            seconds.
          </p>
        </section>
      </div>
    </div>
  )
}
export function Auth({ register = false }: { register?: boolean }) {
  const current = useSession()
  const { state } = useLocation()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState(false)
  if (current) return <Navigate replace to={state?.from || '/dashboard'} />
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))
    if (!password.trim()) return setError('Enter a non-blank password.')
    setBusy(true)
    setError('')
    try {
      if (register && !created) {
        await api.post('/api/auth/register', { email, password })
        setCreated(true)
      }
      const response = await api.post<{ token: string }>('/api/auth/login', {
        email,
        password,
      })
      signIn(response.data.token, email)
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }
  const joining = register && !created
  return (
    <form className="panel auth stack" onSubmit={submit}>
      <h1>{joining ? 'Create account' : 'Sign in'}</h1>
      {created && <p role="status">Account created. Sign in to continue.</p>}
      {didExpire() && !register && (
        <p role="status">Session expired. Sign in again.</p>
      )}
      <label>
        Email
        <input
          required
          name="email"
          type="email"
          maxLength={254}
          autoComplete="email"
        />
      </label>
      <label>
        Password
        <input
          required
          name="password"
          type="password"
          minLength={12}
          maxLength={128}
          autoComplete={joining ? 'new-password' : 'current-password'}
        />
      </label>
      <small>12–128 characters. Reloading clears your session.</small>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" disabled={busy}>
        {busy ? 'Please wait…' : joining ? 'Create account' : 'Sign in'}
      </button>
      <Link className="link" to={register ? '/login' : '/register'}>
        {register ? 'Already registered? Sign in' : 'Create an account'}
      </Link>
    </form>
  )
}
