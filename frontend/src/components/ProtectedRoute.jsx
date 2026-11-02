import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute() {
  const { isAuthenticated, user, loading } = useAuth()
  const location = useLocation()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pixel-decor">
        <p className="pixel-font text-neon-cyan text-sm animate-pulse">CARREGANDO...</p>
      </div>
    )
  }
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  if (user && !user.onboarding_completed && location.pathname !== '/setup-profile') {
    return <Navigate to="/setup-profile" replace />
  }
  if (user && user.onboarding_completed && location.pathname === '/setup-profile') {
    return <Navigate to="/perfil" replace />
  }
  return <Outlet />
}
