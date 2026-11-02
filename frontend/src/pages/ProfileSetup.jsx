import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client.js'
import Alert from '../components/Alert.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'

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

const AVATARS = [
  { seed: 'rosto_01_homem', name: 'Avatar 1', img: rosto01Homem },
  { seed: 'rosto_01_mulher', name: 'Avatar 2', img: rosto01Mulher },
  { seed: 'rosto_02_homem', name: 'Avatar 3', img: rosto02Homem },
  { seed: 'rosto_02_mulher', name: 'Avatar 4', img: rosto02Mulher },
  { seed: 'rosto_03_homem', name: 'Avatar 5', img: rosto03Homem },
  { seed: 'rosto_03_mulher', name: 'Avatar 6', img: rosto03Mulher },
  { seed: 'rosto_06_homem', name: 'Avatar 7', img: rosto06Homem },
  { seed: 'rosto_06_mulher', name: 'Avatar 8', img: rosto06Mulher },
  { seed: 'rosto_07_homem', name: 'Avatar 9', img: rosto07Homem },
  { seed: 'rosto_07_mulher', name: 'Avatar 10', img: rosto07Mulher },
]

const LANGUAGES = ['Python', 'Java', 'JavaScript', 'C']

export default function ProfileSetup() {
  const { setupProfile } = useAuth()
  const navigate = useNavigate()
  const [selectedAvatar, setSelectedAvatar] = useState('')
  const [preferredLanguage, setPreferredLanguage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!selectedAvatar) {
      setError('Escolha um avatar para continuar.')
      return
    }
    if (!preferredLanguage) {
      setError('Escolha sua linguagem de programação para continuar.')
      return
    }
    setLoading(true)
    try {
      await setupProfile(selectedAvatar, preferredLanguage)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout subtitle="Escolha seu rosto e sua linguagem favorita para começar a jornada!" maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        <h2 className="pixel-font text-center text-xl text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
          Continue seu cadastro
        </h2>
        <Alert>{error}</Alert>

        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-neon-purple">Escolha seu avatar</p>
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
            {AVATARS.map((avatar) => {
              const active = selectedAvatar === avatar.seed
              return (
                <button
                  key={avatar.seed}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar.seed)}
                  className={`flex flex-col items-center gap-2 border-4 p-3 transition active:translate-y-[2px] ${
                    active
                      ? 'border-neon-cyan bg-slate-800 light:bg-slate-200 shadow-[4px_4px_0_0_#22d3ee]'
                      : 'border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 shadow-[4px_4px_0_0_rgba(0,0,0,0.7)] hover:border-slate-400 light:hover:border-slate-500'
                  }`}
                >
                  <img
                    src={avatar.img}
                    alt={avatar.name}
                    className="h-20 w-20 object-cover [image-rendering:pixelated] sm:h-24 sm:w-24"
                  />
                  <span className="pixel-font text-[9px] text-white light:text-slate-900">{avatar.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-neon-purple">Linguagem de programação</p>
          <div className="grid grid-cols-2 gap-4">
            {LANGUAGES.map((language) => {
              const active = preferredLanguage === language
              return (
                <button
                  key={language}
                  type="button"
                  onClick={() => setPreferredLanguage(language)}
                  className={`pixel-font flex min-h-[72px] items-center justify-center border-4 px-5 py-5 text-base text-white light:text-slate-900 transition active:translate-y-[2px] sm:text-lg ${
                    active
                      ? 'border-neon-pink bg-slate-800 light:bg-slate-200 shadow-[4px_4px_0_0_#ec4899]'
                      : 'border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 shadow-[4px_4px_0_0_rgba(0,0,0,0.7)] hover:border-slate-400 light:hover:border-slate-500'
                  }`}
                >
                  {language}
                </button>
              )
            })}
          </div>
        </div>

        <div className="pt-2">
          <Button loading={loading}>Concluir cadastro</Button>
        </div>
      </form>
    </AuthLayout>
  )
}
