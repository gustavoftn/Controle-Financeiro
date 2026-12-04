import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { supabaseConfigurado } from './lib/supabase.js'
import ConfiguracaoFaltando from './components/ConfiguracaoFaltando.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {supabaseConfigurado ? (
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    ) : (
      <ConfiguracaoFaltando />
    )}
  </StrictMode>,
)
