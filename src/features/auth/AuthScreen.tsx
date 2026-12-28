import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { User } from './authService'
import { IntroPanel } from './IntroPanel'
import { LoadingScreen } from './LoadingScreen'
import { LoginForm } from './LoginForm'
import { translations, type Lang } from './translations'

const LANGS: { id: Lang; label: string }[] = [
  { id: 'vi', label: 'Tiếng Việt' },
  { id: 'en', label: 'English' },
]

export function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: User) => void }) {
  const [phase, setPhase] = useState<'loading' | 'fading' | 'login'>('loading')
  const [progress, setProgress] = useState(0)
  const [lang, setLang] = useState<Lang>('vi')
  const [dark, setDark] = useState(false)
  const t = translations[lang]

  // Mốc thời gian giữ nguyên theo trang gốc.
  useEffect(() => {
    const timers = [
      setTimeout(() => setProgress(28), 120),
      setTimeout(() => setProgress(62), 380),
      setTimeout(() => setProgress(88), 680),
      setTimeout(() => setProgress(100), 950),
      setTimeout(() => setPhase('fading'), 1130),
      setTimeout(() => setPhase('login'), 1550),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  const ThemeIcon = dark ? Sun : Moon

  return (
    <div className={dark ? 'dark-preview' : ''}>
      {phase !== 'login' && <LoadingScreen t={t} progress={progress} fading={phase === 'fading'} />}

      <main
        className={`grid min-h-screen w-full grid-cols-1 transition-opacity duration-500 lg:grid-cols-2 ${
          phase === 'loading' ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <IntroPanel t={t} />

        <section
          aria-label="Biểu mẫu đăng nhập"
          className="login-right-panel relative flex flex-col justify-between bg-surface-subtle px-6 py-8 transition-colors duration-200 sm:px-12 lg:px-16 2xl:px-24 2xl:py-12"
        >
          <div className="flex w-full items-center justify-end gap-3">
            <div
              role="tablist"
              aria-label="Chọn ngôn ngữ"
              className="lang-pill inline-flex items-center rounded-pill border border-line bg-surface-card p-1 shadow-control"
            >
              {LANGS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={lang === id}
                  onClick={() => setLang(id)}
                  className={`min-h-[30px] cursor-pointer rounded-pill px-3.5 text-[12px] transition-all duration-150 active:scale-[0.97] ${
                    lang === id
                      ? 'lang-tab-active bg-brand-deep/10 font-semibold text-brand-deep'
                      : 'font-medium text-content-secondary hover:text-content-heading'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setDark((v) => !v)}
              aria-label="Chuyển giao diện sáng / tối"
              title="Chuyển giao diện sáng / tối"
              className="theme-toggle-btn inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-pill border border-line bg-surface-card text-content-secondary shadow-control transition-all duration-150 hover:border-line-strong hover:text-content-heading active:scale-[0.97]"
            >
              <ThemeIcon className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <LoginForm t={t} active={phase === 'login'} onAuthenticated={onAuthenticated} />
          <div className="h-4" aria-hidden="true" />
        </section>
      </main>
    </div>
  )
}
