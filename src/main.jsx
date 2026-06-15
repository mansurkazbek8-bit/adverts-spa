import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e2230',
              color: '#e8eaf0',
              border: '1px solid #2a2f42',
              borderRadius: '10px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#34d399', secondary: '#0e3326' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#3a1a1a' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
