
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './legacy.css'
import App from './App.tsx'
import Admin from './Admin'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {window.location.pathname === '/admin' ? <Admin /> : <App />}
  </StrictMode>,
)
