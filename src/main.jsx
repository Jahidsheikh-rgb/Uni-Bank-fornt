import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './index.css'
import { router } from './app/router'
import ConfigError from './app/ConfigError'
import AuthProvider from './context/AuthProvider'
import PrefsProvider from './context/PrefsProvider'
import { missingFirebaseKeys } from './config'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {missingFirebaseKeys.length ? (
      <ConfigError missing={missingFirebaseKeys} />
    ) : (
      <PrefsProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </PrefsProvider>
    )}
  </StrictMode>,
)
