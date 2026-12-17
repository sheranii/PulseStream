import { Fragment, useState } from 'react'
import { ChevronDown, Copy, Search } from 'lucide-react'
import { type EventRow } from './api'
import { useRead, Pending, Refresh } from './Dashboard'

export function historyPath(kind: string, page: number) {
  const params = new URLSearchParams({ page: String(page), size: '20' })
  if (kind.trim()) params.set('kind', kind.trim())
  return '/api/events?' + params
}
export function Explorer() {
  const [filter, setFilter] = useState('')
  const [kind, apply] = useState('')
  const [page, go] = useState(0)
  const [open, expand] = useState('')
  const [notice, setNotice] = useState('')
  const rows = useRead<EventRow[]>(historyPath(kind, page))
  async function copy(id: string) {
    try {
      await navigator.clipboard.writeText(id)
      setNotice('Copied ' + id)
    } catch {
      setNotice('Clipboard unavailable. Select the ID to copy it.')
    }
  }
  return (
    <div className="stack">
      <div className="row justify-between">
        <h1>Event explorer</h1>
        <Refresh {...rows} />
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          apply(filter.trim())
          go(0)
          expand('')
          setNotice('')
        }}
      >
        <input
          className="max-w-xs"
          aria-label="Exact event type"
          placeholder="Exact type, e.g. page.view"
          value={filter}
          maxLength={64}
          onChange={(e) => setFilter(e.target.value)}
        />
        <button>
          <Search />
          Filter
        </button>
        <button
          type="button"
          onClick={() => {
            setFilter('')
            apply('')
            go(0)
            setNotice('')
          }}
        >
          Clear
        </button>
      </form>
      <p>
        Newest occurrence first · {kind ? 'Type: ' + kind : 'All types'} · UTC
      </p>
      {notice && (
        <small role="status" className="break-all">
          {notice}
        </small>
      )}
      {!rows.data ? (
        <Pending error={rows.error} />
      ) : rows.data.length ? (
        <div className="panel scroll">
          <table>
            <thead>
              <tr>
                <th>Type / payload</th>
                <th>Occurred</th>
                <th>Event ID</th>
              </tr>
            </thead>
            <tbody>
              {rows.data.map((r) => (
                <Fragment key={r.id}>
                  <tr>
                    <td>
                      <button
                        className="plain"
                        aria-expanded={open === r.id}
                        onClick={() => expand(open === r.id ? '' : r.id)}
                      >
                        <ChevronDown />
                        {r.kind}
                      </button>
                    </td>
                    <td>
                      <time>{new Date(r.occurred_at).toISOString()}</time>
                    </td>
                    <td>
                      <button
                        className="plain"
                        aria-label={'Copy ' + r.id}
                        onClick={() => copy(r.id)}
                      >
                        <Copy />
                      </button>{' '}
                      <code>{r.id}</code>
                    </td>
                  </tr>
                  {open === r.id && (
                    <tr>
                      <td colSpan={3}>
                        <small>
                          Received {new Date(r.received_at).toISOString()}
                        </small>
                        <pre className="payload">
                          {JSON.stringify(JSON.parse(r.payload_json), null, 2)}
                        </pre>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p role="status">
          No events on this page. Try a different filter or refresh after
          processing.
        </p>
      )}
      <div className="row">
        <button disabled={!page} onClick={() => go(page - 1)}>
          Previous
        </button>
        <span>Page {page + 1}</span>
        <button
          disabled={page >= 1000 || rows.data?.length !== 20}
          onClick={() => go(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  )
}
