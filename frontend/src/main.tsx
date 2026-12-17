import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import '@fontsource-variable/inter/index.css'
import './ui.css'
import { Shell } from './Shell'

document.documentElement.dataset.theme = localStorage.getItem('theme') ||
  (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
createRoot(document.getElementById('root')!).render(
  <BrowserRouter><Routes><Route element={<Shell/>}>
    <Route index element={<h1>Event console</h1>}/>
  </Route></Routes></BrowserRouter>
)
