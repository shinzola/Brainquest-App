import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function PublicRoute() {
  const { isAuthenticated, user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pixel-decor">
        <p className="pixel-font text-neon-cyan text-sm animate-pulse">CARREGANDO...</p>
      </div>
    )
  }
  if (isAuthenticated) {
    const target = user && !user.onboarding_completed ? '/setup-profile' : '/perfil'
    return <Navigate to={target} replace />
  }
  return <Outlet />
}
