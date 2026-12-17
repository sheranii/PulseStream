import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import '@fontsource-variable/inter/index.css'
import './ui.css'
const Explorer = lazy(() =>
  import('./Explorer').then((m) => ({ default: m.Explorer })),
)
const Simulator = lazy(() =>
  import('./Simulator').then((m) => ({ default: m.Simulator })),
)
const Analytics = lazy(() =>
  import('./Analytics').then((m) => ({ default: m.Analytics })),
)
const Dashboard = lazy(() =>
  import('./Dashboard').then((m) => ({ default: m.Dashboard })),
)
const Guide = lazy(() => import('./Guide').then((m) => ({ default: m.Guide })))
import { Auth, Landing } from './Auth'
import { Shell, Public } from './Shell'

document.documentElement.dataset.theme =
  localStorage.getItem('theme') ||
  (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Suspense fallback={<p role="status">Loading console…</p>}>
      <Routes>
        <Route element={<Public />}>
          <Route path="docs" element={<Guide />} />
          <Route index element={<Landing />} />
          <Route path="login" element={<Auth key="login" />} />
          <Route path="register" element={<Auth key="register" register />} />
          <Route path="*" element={<Landing />} />
        </Route>
        <Route element={<Shell />}>
          <Route path="events" element={<Explorer />} />
          <Route path="simulator" element={<Simulator />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="dashboard" element={<Dashboard />} />
        </Route>
      </Routes>
    </Suspense>
  </BrowserRouter>,
)
