import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from './Logo.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import { DEMO } from '../lib/demo.js'

import rosto01Homem from '../assets/rosto_01_homem.png'
import rosto01Mulher from '../assets/rosto_01_mulher.png'
import rosto02Homem from '../assets/rosto_02_homem.png'
import rosto02Mulher from '../assets/rosto_02_mulher.png'
import rosto03Homem from '../assets/rosto_03_homem.png'
import rosto03Mulher from '../assets/rosto_03_mulher.png'
import rosto06Homem from '../assets/rosto_06_homem.png'
import rosto06Mulher from '../assets/rosto_06_mulher.png'
import rosto07Homem from '../assets/rosto_07_homem.png'
import rosto07Mulher from '../assets/rosto_07_mulher.png'

const AVATAR_IMG = {
  rosto_01_homem: rosto01Homem,
  rosto_01_mulher: rosto01Mulher,
  rosto_02_homem: rosto02Homem,
  rosto_02_mulher: rosto02Mulher,
  rosto_03_homem: rosto03Homem,
  rosto_03_mulher: rosto03Mulher,
  rosto_06_homem: rosto06Homem,
  rosto_06_mulher: rosto06Mulher,
  rosto_07_homem: rosto07Homem,
  rosto_07_mulher: rosto07Mulher,
}

const NAV_BTN = 'group pixel-font relative overflow-hidden border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-3 py-2 text-[9px] text-neon-cyan shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition duration-200 hover:-translate-y-[1px] hover:border-neon-cyan/60 hover:text-white light:hover:text-slate-900 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] sm:px-4 sm:text-[10px]'
const GHOST_BTN = 'pixel-font border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-4 py-2 text-[10px] text-neon-cyan shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:border-neon-cyan/60 hover:text-white light:hover:text-slate-900 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]'

export default function Header({ showHome = true }) {
  const { user, isAuthenticated, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const mobileMenuRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate(DEMO ? '/' : '/login', { replace: true })
  }

  const navPages = []
  if (showHome) navPages.push({ to: '/', label: 'Home' })
  navPages.push({ to: '/trilhas', label: 'Trilhas' })
  navPages.push({ to: '/salas', label: 'Salas' })
  navPages.push({ to: '/ranking', label: 'Ranking' })
  navPages.push({ to: '/conquistas', label: 'Conquistas' })
  navPages.push({ to: '/#como-jogar', label: 'Ajuda' })
  navPages.push({ to: '/perfil', label: 'Meu Perfil' })

  return (
    <header className="relative flex flex-wrap items-center justify-between gap-4 border-b-4 border-slate-700 light:border-slate-300 bg-panel light:bg-slate-200 px-6 py-4 shadow-[0_4px_0_0_rgba(0,0,0,0.5)]">
      <Link to="/" className="flex items-center gap-3">
        <Logo size="sm" />
        <span className="pixel-font text-sm text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
          BrainQuest
        </span>
      </Link>

      <nav className="order-last hidden w-full flex-wrap items-center justify-center gap-2 sm:flex sm:gap-3 2xl:absolute 2xl:left-1/2 2xl:w-max 2xl:-translate-x-1/2">
        {navPages.map((page) => (
          <Link key={page.to} to={page.to} className={NAV_BTN}>
            <span className="relative z-10">{page.label}</span>
            <span className="absolute bottom-0 left-0 h-1 w-full -translate-x-full bg-neon-cyan/70 transition-transform duration-300 group-hover:translate-x-0" />
          </Link>
        ))}
      </nav>

      <div ref={mobileMenuRef} className="relative sm:hidden">
        <button
          type="button"
          aria-label="Abrir menu de navegação"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="flex flex-col items-center justify-center gap-[4px] border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-3 py-[9px] shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:border-neon-cyan/60 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
        >
          <span className="block h-[3px] w-5 bg-neon-cyan [image-rendering:pixelated]" />
          <span className="block h-[3px] w-5 bg-neon-cyan [image-rendering:pixelated]" />
          <span className="block h-[3px] w-5 bg-neon-cyan [image-rendering:pixelated]" />
        </button>

        {mobileMenuOpen && (
          <div className="absolute right-0 top-full z-50 mt-2 w-56 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 shadow-[6px_6px_0_0_rgba(0,0,0,0.8)]">
            {navPages.map((page, i) => (
              <Link
                key={page.to}
                to={page.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`pixel-font block border-b-2 border-slate-700 light:border-slate-300 px-4 py-3 text-[10px] text-neon-cyan transition hover:bg-slate-800 light:hover:bg-slate-100 hover:text-white light:hover:text-slate-900 ${
                  i === navPages.length - 1 ? 'border-b-0' : ''
                }`}
              >
                {page.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="pixel-font border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-3 py-2 text-[10px] text-neon-yellow shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:border-neon-yellow/60 hover:text-white light:hover:text-slate-900 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
          title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
        >
          {theme === 'dark' ? 'SOL' : 'LUA'}
        </button>
        {!isAuthenticated ? (
          <>
            <Link to="/login" className={GHOST_BTN}>Entrar</Link>
            <Link
              to="/register"
              className="pixel-font border-4 border-neon-purple/70 bg-purple-600 px-4 py-2 text-[10px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
            >
              Criar conta
            </Link>
          </>
        ) : (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-3 py-2 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:border-neon-cyan/60 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
            >
              {AVATAR_IMG[user?.avatar_seed] && (
                <img
                  src={AVATAR_IMG[user.avatar_seed]}
                  alt="Avatar"
                  className="h-8 w-8 object-cover [image-rendering:pixelated]"
                />
              )}
              <span className="pixel-font text-[9px] text-neon-cyan sm:text-[10px]">
                {user?.username ?? 'Usuário'}
              </span>
              <span className="text-xs text-slate-400 light:text-slate-600">▼</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-48 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 shadow-[6px_6px_0_0_rgba(0,0,0,0.8)]">
                <Link
                  to="/perfil"
                  onClick={() => setMenuOpen(false)}
                  className="pixel-font block border-b-2 border-slate-700 light:border-slate-300 px-4 py-3 text-[10px] text-neon-cyan transition hover:bg-slate-800 light:hover:bg-slate-100 hover:text-white light:hover:text-slate-900"
                >
                  Acessar perfil
                </Link>
                <Link
                  to="/conquistas"
                  onClick={() => setMenuOpen(false)}
                  className="pixel-font block border-b-2 border-slate-700 light:border-slate-300 px-4 py-3 text-[10px] text-neon-yellow transition hover:bg-slate-800 light:hover:bg-slate-100 hover:text-white light:hover:text-slate-900"
                >
                  Conquistas
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="pixel-font block w-full px-4 py-3 text-left text-[10px] text-rose-400 light:text-rose-600 transition hover:bg-slate-800 light:hover:bg-slate-100 hover:text-rose-300"
                >
                  {DEMO ? 'Reiniciar demo' : 'Sair'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
