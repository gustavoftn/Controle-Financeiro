import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { FinanceProvider } from './contexts/FinanceContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Painel from './pages/Painel'
import Lancamentos from './pages/Lancamentos'
import Categorias from './pages/Categorias'
import Contas from './pages/Contas'

export default function App() {
  const { user, carregando } = useAuth()

  if (carregando) return <div className="tela-cheia"><div className="spinner" aria-label="Carregando" /></div>

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <FinanceProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Painel />} />
          <Route path="lancamentos" element={<Lancamentos />} />
          <Route path="contas" element={<Contas />} />
          <Route path="categorias" element={<Categorias />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </FinanceProvider>
  )
}
