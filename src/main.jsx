import './localFonts.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted so the share image (html-to-image) can embed them; a cross-origin font
// stylesheet can't be read when the card is captured.
import './theme.css'
import './index.css'
import App from './App.jsx'
import { ErrorBoundary } from './ErrorBoundary.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
