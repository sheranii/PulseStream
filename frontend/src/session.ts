import { useSyncExternalStore } from 'react'
import { api } from './api'

type Session = { token: string; email: string }
let session: Session | null = null
let timer: number | undefined
let expired = false
const listeners = new Set<() => void>()
function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
function publish() {
  listeners.forEach((fn) => fn())
}
export function useSession() {
  return useSyncExternalStore(subscribe, () => session)
}
export function didExpire() {
  return expired
}
export function signOut(timeout = false) {
  clearTimeout(timer)
  session = null
  expired = timeout
  publish()
}
export function signIn(token: string, email: string) {
  const body = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
  const remaining = JSON.parse(atob(body)).exp * 1000 - Date.now()
  if (!Number.isFinite(remaining) || remaining <= 0)
    throw Error('Invalid expiry')
  clearTimeout(timer)
  expired = false
  session = { token, email }
  timer = window.setTimeout(() => signOut(true), remaining)
  publish()
}
export function requiresToken(url: string) {
  return /^\/api\/(events|analytics)(?:[/?]|$)/.test(url)
}

api.interceptors.request.use((config) => {
  if (session && requiresToken(config.url || '')) {
    config.headers.Authorization = 'Bearer ' + session.token
  }
  return config
})
api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (
      session &&
      error.response?.status === 401 &&
      error.config?.headers?.Authorization === 'Bearer ' + session.token
    )
      signOut(true)
    return Promise.reject(error)
  },
)
