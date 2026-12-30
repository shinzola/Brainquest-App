import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import DemoBanner from './components/DemoBanner.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import PublicRoute from './components/PublicRoute.jsx'
import Rodape from './components/Rodape.jsx'
import { useAuth } from './context/AuthContext.jsx'
import { DEMO } from './lib/demo.js'
import AvisoDemo from './pages/AvisoDemo.jsx'
import BlockExercise from './pages/BlockExercise.jsx'
import Conquistas from './pages/Conquistas.jsx'
import CriarTrilha from './pages/CriarTrilha.jsx'
import PerfilPublico from './pages/PerfilPublico.jsx'
import CriarExercicio from './pages/CriarExercicio.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import MyProfile from './pages/MyProfile.jsx'
import ProfileSetup from './pages/ProfileSetup.jsx'
import Ranking from './pages/Ranking.jsx'
import Register from './pages/Register.jsx'
import ResolverExercicio from './pages/ResolverExercicio.jsx'
import SalaDetail from './pages/SalaDetail.jsx'
import Salas from './pages/Salas.jsx'
import TrackDetail from './pages/TrackDetail.jsx'
import Tracks from './pages/Tracks.jsx'

// Carrega o editor de código só quando a tela é aberta.
const Exercise = lazy(() => import('./pages/Exercise.jsx'))

export default function App() {
  const { user } = useAuth()

  return (
    <>
    {DEMO && <DemoBanner />}
    <Suspense
      fallback={
        <div className="bg-pixel-decor flex min-h-screen items-center justify-center">
          <p className="pixel-font text-sm text-neon-cyan">CARREGANDO...</p>
        </div>
      }
    >
    <Routes key={DEMO ? user?.id : undefined}>
      {DEMO && <Route path="/privacidade" element={<AvisoDemo />} />}
      <Route path="/" element={<Home />} />
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/perfil" element={<MyProfile />} />
        <Route path="/setup-profile" element={<ProfileSetup />} />
        <Route path="/trilhas" element={<Tracks />} />
        <Route path="/trilhas/nova" element={<CriarTrilha />} />
        <Route path="/trilhas/:trackId" element={<TrackDetail />} />
        <Route path="/ranking" element={<Ranking />} />
        <Route path="/conquistas" element={<Conquistas />} />
        <Route path="/perfil/:userId" element={<PerfilPublico />} />
        <Route path="/salas" element={<Salas />} />
        <Route path="/salas/:salaId" element={<SalaDetail />} />
        <Route path="/salas/:salaId/criar-exercício" element={<CriarExercicio />} />
        <Route path="/salas/:salaId/exercício/:exerciseId" element={<ResolverExercicio />} />
        <Route path="/exercício" element={<Exercise />} />
        <Route path="/exercício-blocos" element={<BlockExercise />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
    <Rodape />
    </>
  )
}
