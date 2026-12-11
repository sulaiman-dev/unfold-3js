import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'
import { initAnalytics, track } from './analytics/events'

initAnalytics()
track('app_open', {
  returning: typeof localStorage !== 'undefined' && localStorage.getItem('unfold.save.v1') != null,
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
