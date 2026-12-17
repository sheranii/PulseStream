import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'

export function Brand() {
  return <Link className="brand" to="/">
    <svg width="31" height="28" viewBox="0 0 32 28" fill="none" aria-hidden>
      <path d="M1 15h6L12 4l7 20 5-11h7" stroke="var(--accent)" strokeWidth="3.4" strokeLinejoin="round"/>
    </svg>PulseStream</Link>
}
export function Theme() {
  const [dark,setDark] = useState(document.documentElement.dataset.theme==='dark')
  return <button aria-label={dark?'Use light theme':'Use dark theme'} onClick={()=>{
    const next = dark?'light':'dark'
    document.documentElement.dataset.theme=next
    localStorage.setItem('theme',next)
    setDark(!dark)
  }}>{dark?<Sun/>:<Moon/>}</button>
}
export function Shell() {
  return <><header><Brand/><nav><NavLink to="/">Overview</NavLink></nav><Theme/></header><main><Outlet/></main></>
}
