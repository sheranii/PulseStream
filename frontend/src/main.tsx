import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import '@fontsource-variable/inter/index.css'
import './ui.css'
import { Explorer } from './Explorer'
import { Simulator } from './Simulator'
import { Analytics } from './Analytics'
import { Dashboard } from './Dashboard'
import { Guide } from './Guide'
import { Auth,Landing } from './Auth'
import { Shell,Public } from './Shell'

document.documentElement.dataset.theme = localStorage.getItem('theme') ||
  (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
createRoot(document.getElementById('root')!).render(
  <BrowserRouter><Routes>
    <Route element={<Public/>}>
      <Route path="docs" element={<Guide/>}/>
      <Route index element={<Landing/>}/>
      <Route path="login" element={<Auth key="login"/>}/>
      <Route path="register" element={<Auth key="register" register/>}/>
      <Route path="*" element={<Landing/>}/>
    </Route>
    <Route element={<Shell/>}>
      <Route path="events" element={<Explorer/>}/>
      <Route path="simulator" element={<Simulator/>}/>
      <Route path="analytics" element={<Analytics/>}/>
      <Route path="dashboard" element={<Dashboard/>}/>
  </Route></Routes></BrowserRouter>
)
