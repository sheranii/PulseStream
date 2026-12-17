import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, RefreshCw, Send, Activity } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { api, message, type EventRow } from './api'

export function useRead<T>(url: string) {
  const [tick, refresh] = useState(0)
  const [result, set] = useState<{
    url: string
    data?: T
    time?: Date
    error?: string
  }>({ url })
  useEffect(() => {
    const c = new AbortController()
    set({ url })
    api
      .get<T>(url, { signal: c.signal })
      .then((r) => {
        if (!c.signal.aborted) set({ url, data: r.data, time: new Date() })
      })
      .catch((e) => {
        if (!c.signal.aborted)
          set({
            url,
            error:
              url === '/actuator/health'
                ? 'Health check unavailable.'
                : message(e),
          })
      })
    return () => c.abort()
  }, [url, tick])
  return {
    ...(result.url === url ? result : { url }),
    reload: () => refresh((n) => n + 1),
  }
}
export function Refresh({ reload, time }: { reload: () => void; time?: Date }) {
  return (
    <div className="row">
      {time && <small>Fetched {time.toLocaleTimeString()}</small>}
      <button onClick={reload}>
        <RefreshCw />
        Refresh
      </button>
    </div>
  )
}
export function Pending({ error }: { error?: string }) {
  return error ? (
    <p className="error" role="alert">
      {error}
    </p>
  ) : (
    <p role="status">Loading…</p>
  )
}
export function Empty() {
  return (
    <div className="empty">
      <Activity />
      <h3>No stored events</h3>
      <p>Send an event and refresh after processing.</p>
      <Link className="btn" to="/simulator">
        <Send />
        Open simulator
      </Link>
    </div>
  )
}
export function distribution(counts: Record<string, number>) {
  return Object.entries(counts)
    .map(([kind, count]) => ({ kind, count }))
    .sort((a, b) => b.count - a.count)
}
export function Distribution({ counts }: { counts: Record<string, number> }) {
  const data = distribution(counts).slice(0, 8)
  if (!data.length) return <Empty />
  return (
    <div style={{ height: Math.max(156, data.length * 38 + 32) }}>
      <p className="sr-only">
        {data.map((d) => d.kind + ' ' + d.count).join(', ')}
      </p>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ left: 0, right: 18, top: 8, bottom: 0 }}
        >
          <CartesianGrid
            horizontal={false}
            stroke="var(--line)"
            strokeDasharray="3 3"
          />
          <XAxis
            type="number"
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--muted)', fontSize: 11 }}
          />
          <YAxis
            type="category"
            dataKey="kind"
            width={110}
            tickFormatter={(s) => (s.length > 14 ? s.slice(0, 13) + '…' : s)}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--ink)', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: 'var(--shade)' }}
            contentStyle={{
              background: 'var(--panel)',
              border: '1px solid var(--line)',
            }}
          />
          <Bar
            dataKey="count"
            name="Events"
            fill="var(--accent)"
            barSize={17}
            radius={[0, 3, 3, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
export function Recent() {
  const rows = useRead<EventRow[]>('/api/events?size=6')
  return (
    <section className="panel stack">
      <div className="row justify-between">
        <h2>Recent events</h2>
        <Refresh {...rows} />
      </div>
      {rows.data ? (
        rows.data.length ? (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Event ID</th>
                  <th>Occurred · UTC</th>
                </tr>
              </thead>
              <tbody>
                {rows.data.map((row) => (
                  <tr key={row.id}>
                    <td>{row.kind}</td>
                    <td>
                      <code>{row.id}</code>
                    </td>
                    <td>
                      <time>{new Date(row.occurred_at).toISOString()}</time>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No processed events yet.</p>
        )
      ) : (
        <Pending error={rows.error} />
      )}
      <Link className="link row" to="/events">
        Explore history <ArrowUpRight />
      </Link>
    </section>
  )
}
export function Dashboard() {
  const counts = useRead<Record<string, number>>('/api/analytics')
  const [revision, reset] = useState(0)
  const total = Object.values(counts.data || {}).reduce((a, b) => a + b, 0)
  return (
    <div className="stack">
      <div className="row justify-between">
        <h1>Dashboard</h1>
        <Refresh
          time={counts.time}
          reload={() => {
            counts.reload()
            reset((n) => n + 1)
          }}
        />
      </div>
      <p>
        Account totals can trail recent events by the processing delay and up to
        10 seconds of caching.
      </p>
      {counts.data ? (
        <section className="panel stack">
          <div className="stats">
            <div>
              Processed events<strong>{total.toLocaleString()}</strong>
            </div>
            <div>
              Event types<strong>{Object.keys(counts.data).length}</strong>
            </div>
            <Link className="btn primary" to="/simulator">
              <Send />
              Send events
            </Link>
          </div>
          <h2>
            Distribution <small>Top 8 types</small>
          </h2>
          <Distribution counts={counts.data} />
        </section>
      ) : (
        <Pending error={counts.error} />
      )}
      <Recent key={revision} />
    </div>
  )
}
