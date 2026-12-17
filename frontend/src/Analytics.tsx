import {
  useRead,
  Refresh,
  Pending,
  distribution,
  Distribution,
} from './Dashboard'
import { type EventRow } from './api'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export function activity(rows: Pick<EventRow, 'occurred_at'>[]) {
  const buckets = new Map<string, number>()
  for (const r of rows) {
    const date = new Date(r.occurred_at).toISOString().slice(0, 10)
    buckets.set(date, (buckets.get(date) || 0) + 1)
  }
  return Array.from(buckets, ([day, count]) => ({ day, count })).reverse()
}

export function Analytics() {
  const counts = useRead<Record<string, number>>('/api/analytics')
  const sample = useRead<EventRow[]>('/api/events?size=100')
  const health = useRead<{ status: string }>('/actuator/health')
  return (
    <div className="stack">
      <div className="row justify-between">
        <h1>Analytics</h1>
        <Refresh
          time={counts.time}
          reload={() => {
            counts.reload()
            sample.reload()
            health.reload()
          }}
        />
      </div>
      <div className="panel stack">
        <h2>
          Events by type <small>Account totals · 10 s cache</small>
        </h2>
        {counts.data ? (
          <>
            <Distribution counts={counts.data} />
            {!!Object.keys(counts.data).length && (
              <div className="scroll max-h-72">
                <table>
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Events</th>
                    </tr>
                  </thead>
                  <tbody>
                    {distribution(counts.data).map((r) => (
                      <tr key={r.kind}>
                        <td>{r.kind}</td>
                        <td>{r.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <Pending error={counts.error} />
        )}
      </div>
      <div className="panel stack">
        <h2>Recent activity</h2>
        <p>
          Occurrences per observed UTC day among the latest{' '}
          {sample.data?.length ?? 'up to 100'} records. Days may be incomplete.
        </p>
        {!!sample.data?.length && (
          <p className="sr-only">
            {activity(sample.data)
              .map((d) => d.day + ' ' + d.count)
              .join(', ')}
          </p>
        )}
        {sample.data ? (
          sample.data.length ? (
            <ResponsiveContainer width="100%" height={178}>
              <BarChart data={activity(sample.data)}>
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--muted)', fontSize: 11 }}
                />
                <YAxis
                  width={34}
                  allowDecimals={false}
                  tick={{ fill: 'var(--muted)' }}
                />
                <Tooltip
                  contentStyle={{ background: 'var(--panel)' }}
                  cursor={{ fill: 'var(--shade)' }}
                />
                <Bar
                  name="Events"
                  dataKey="count"
                  maxBarSize={50}
                  fill="var(--accent)"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p>No observed activity.</p>
          )
        ) : (
          <Pending error={sample.error} />
        )}
      </div>
      <section className="panel stack">
        <div className="row justify-between">
          <h2>Application health</h2>
          <Refresh {...health} />
        </div>
        {health.data ? (
          <code>Actuator · {health.data.status}</code>
        ) : (
          <Pending error={health.error} />
        )}
        <p>
          Aggregate application status only. Broker availability, consumer lag
          and individual dependency status are not reported here.
        </p>
      </section>
    </div>
  )
}
