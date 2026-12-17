import { useState } from 'react'
import { isAxiosError } from 'axios'
import { Send, RotateCw } from 'lucide-react'
import { api, message } from './api'
import { Recent } from './Dashboard'

function sample(batch: boolean) {
  const first = {
    id: crypto.randomUUID(),
    kind: 'page.view',
    payload: { path: '/guides' },
  }
  return batch
    ? {
        events: [
          first,
          {
            id: crypto.randomUUID(),
            kind: 'button.click',
            payload: { label: 'Next' },
          },
        ],
      }
    : first
}
const pretty = (value: unknown) => JSON.stringify(value, null, 2)
export function parseRequest(text: string, batch: boolean) {
  const value = JSON.parse(text)
  const rows = batch ? value?.events : [value]
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 100)
    throw Error('Provide an events array with 1–100 events.')
  for (const row of rows) {
    if (
      typeof row?.kind !== 'string' ||
      !/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(row.kind)
    )
      throw Error(
        'Use a type starting with a letter, up to 64 letters, digits, dots, dashes or underscores.',
      )
    if (
      typeof row.id !== 'string' ||
      !/^([a-f0-9]{8}-)([a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(row.id)
    )
      throw Error('Include a UUID for each event to support safe replay.')
    if (
      !row.payload ||
      typeof row.payload !== 'object' ||
      Array.isArray(row.payload)
    )
      throw Error('Each payload must be a JSON object.')
  }
  return value
}
export function Simulator() {
  const [batch, select] = useState(false)
  const [drafts, edit] = useState(() => [
    pretty(sample(false)),
    pretty(sample(true)),
  ])
  const [error, fail] = useState('')
  const [busy, setBusy] = useState(false)
  const [exchange, record] = useState<{
    path: string
    body: string
    status?: number
    result?: string
  }>()
  const index = Number(batch)
  const path = '/api/events' + (batch ? '/batch' : '')
  function update(text: string) {
    edit(drafts.map((v, i) => (i === index ? text : v)))
    fail('')
  }
  function request() {
    try {
      return parseRequest(drafts[index], batch)
    } catch (e) {
      fail(
        e instanceof SyntaxError
          ? 'Invalid JSON. Check quotes, commas and brackets.'
          : (e as Error).message,
      )
    }
  }
  function regenerate() {
    const value = request()
    if (!value) return
    for (const row of batch ? value.events : [value])
      row.id = crypto.randomUUID()
    update(pretty(value))
  }
  async function send() {
    const value = request()
    if (!value) return
    const body = pretty(value)
    fail('')
    setBusy(true)
    record({ path, body })
    try {
      const r = await api.post(path, value)
      record({ path, body, status: r.status, result: pretty(r.data) })
    } catch (e) {
      const r = isAxiosError(e) ? e.response : undefined
      record({
        path,
        body,
        status: r?.status,
        result: r ? pretty(r.data) : undefined,
      })
      fail(message(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="stack">
      <h1>Event simulator</h1>
      <p>
        Send again with unchanged IDs to replay. The first stored event for each
        account and ID wins.
      </p>
      <div className="split">
        <section className="panel stack">
          <div className="row">
            {['Single', 'Batch'].map((mode, i) => (
              <button
                key={mode}
                disabled={busy}
                aria-pressed={index === i}
                onClick={() => {
                  select(Boolean(i))
                  fail('')
                }}
              >
                {mode}
              </button>
            ))}
          </div>
          <label>
            <code>POST {path}</code>
            <textarea
              aria-label="Request JSON"
              rows={14}
              spellCheck={false}
              disabled={busy}
              value={drafts[index]}
              onChange={(e) => update(e.target.value)}
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="row">
            <button className="primary" onClick={send} disabled={busy}>
              <Send />
              {busy ? 'Sending…' : 'Send request'}
            </button>
            <button onClick={regenerate} disabled={busy}>
              <RotateCw />
              New IDs
            </button>
            <button
              disabled={busy}
              onClick={() => update(pretty(sample(batch)))}
            >
              Reset sample
            </button>
          </div>
        </section>
        <section className="panel stack">
          <h2>Last exchange</h2>
          {!exchange ? (
            <p>Send a request to inspect its body and response.</p>
          ) : (
            <>
              <code>POST {exchange.path}</code>
              <details>
                <summary>Request body</summary>
                <pre className="payload">{exchange.body}</pre>
              </details>
              <strong role="status">
                {busy
                  ? 'Awaiting response'
                  : exchange.status
                    ? 'HTTP ' + exchange.status
                    : 'No HTTP response'}
              </strong>
              <pre>{exchange.result}</pre>
              {exchange.status === 202 && (
                <p>
                  Kafka acknowledged the request. Refresh recent events below to
                  check storage. Counts may lag behind history.
                </p>
              )}
            </>
          )}
        </section>
      </div>
      <Recent />
    </div>
  )
}
