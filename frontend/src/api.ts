import axios from 'axios'

export const api = axios.create({ timeout: 24000 })
export interface EventRow {
  id: string
  kind: string
  occurred_at: string
  received_at: string
  payload_json: string
}
export function message(error: unknown) {
  if (!axios.isAxiosError(error)) return 'Unable to complete the request.'
  const status = error.response?.status
  const messages: Record<number, string> = {
    400: 'Check the request format and field values.',
    401: 'Check your email and password.',
    403: 'Access denied.',
    409: 'This email is already registered. Sign in instead.',
    413: 'Request too large. Reduce the payload size.',
    429: 'Rate limit reached. Wait a minute before retrying.',
    503: 'Service unavailable. Check history before retrying with the same IDs.',
  }
  return status
    ? messages[status] || 'Request failed (HTTP ' + status + ').'
    : 'No response. Check your connection and retry with the same IDs.'
}
