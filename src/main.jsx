import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { initSecurity } from './utils/security'
import { ThemeProvider } from './context/ThemeContext.jsx'

// Keep existing email links and bookmarks working after the router migration.
function upgradeHashRoute() {
  const route = location.hash.slice(1)
  if (!/^\/(?![\/\\])/.test(route)) return
  const target = new URL(route, location.origin)
  if (target.origin !== location.origin) return
  history.replaceState(history.state, '', target.href)
  window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }))
}
upgradeHashRoute()
window.addEventListener('hashchange', upgradeHashRoute)

// Initialize Client-side Security Controls
initSecurity();

ReactDOM.createRoot(document.getElementById('root')).render(
  //<React.StrictMode>
  <BrowserRouter>
    <ThemeProvider>
      {/* reducedMotion="user" makes all framer-motion animations respect the
          OS "reduce motion" setting (disables transforms, keeps opacity). */}
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </ThemeProvider>
  </BrowserRouter>
  //</React.StrictMode>,
)