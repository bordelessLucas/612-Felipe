import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import { isFirebaseConfigured } from '@/lib/firebase/env'
import { MissingEnvPage } from '@/pages/MissingEnvPage'

async function bootstrap() {
  const rootEl = document.getElementById('root')
  if (!rootEl) throw new Error('root element not found')

  const root = createRoot(rootEl)

  if (!isFirebaseConfigured()) {
    root.render(
      <StrictMode>
        <MissingEnvPage />
      </StrictMode>,
    )
    return
  }

  const { default: App } = await import('./App.tsx')
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()