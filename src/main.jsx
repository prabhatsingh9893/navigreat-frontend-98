import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { initSecurity } from './utils/security'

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

// Keep the static first screen visible until its route can mount without a loader.
async function mount() {
  const initial = {};
  if (location.pathname === '/') initial.HomePage = (await import('./pages/HomePage.jsx')).default;
  if (location.pathname === '/mentors') {
    initial.MentorsPage = (await import('./pages/MentorsPage.jsx')).default;
  }
  const root = document.getElementById('root');
  const app = (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <App {...initial} />
      </MotionConfig>
    </BrowserRouter>
  );
  if (root.dataset.route === location.pathname && !location.search) {
    ReactDOM.hydrateRoot(root, app);
  } else {
    ReactDOM.createRoot(root).render(app);
  }
}
mount();
