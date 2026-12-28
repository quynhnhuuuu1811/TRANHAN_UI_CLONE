import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { login, type User } from './authService'
import type { Translation } from './translations'

const INPUT =
  'login-input h-11 w-full rounded-md border border-line text-[14px] text-content-heading placeholder:text-content-muted transition-colors duration-150 hover:border-line-strong focus:border-brand-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 2xl:h-12 2xl:text-[15px]'
const LABEL = 'login-label mb-1.5 block text-[13px] font-semibold text-content-secondary'

interface Props {
  t: Translation
  /** Chuyển sang true khi màn hình loading kết thúc, để focus ô tài khoản. */
  active: boolean
  onAuthenticated: (user: User) => void
}

export function LoginForm({ t, active, onAuthenticated }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [alert, setAlert] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const usernameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (active) usernameRef.current?.focus()
  }, [active])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setAlert(null)
    setSubmitting(true)
    try {
      const user = await login(username.trim(), password)
      setAlert({ text: t.successAlert, type: 'success' })
      setTimeout(() => onAuthenticated(user), 250)
    } catch (error) {
      setAlert({ text: error instanceof Error ? error.message : 'Đăng nhập thất bại', type: 'error' })
      setSubmitting(false)
    }
  }

  const PasswordIcon = showPassword ? EyeOff : Eye

  return (
    <div className="mx-auto my-auto w-full max-w-[400px] py-10 xl:max-w-[430px] 2xl:max-w-[470px]">
      <div className="mb-7 2xl:mb-8">
        <h2 className="login-heading text-[24px] font-semibold leading-[1.2] tracking-[-0.015em] text-content-heading 2xl:text-[28px]">
          {t.loginTitle}
        </h2>
        <p className="login-subtext mt-2 text-[14px] text-content-secondary 2xl:text-[15px]">{t.loginSubtitle}</p>
      </div>

      {alert && (
        <div
          role="alert"
          className={`mb-5 flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-[13px] font-medium ${
            alert.type === 'success'
              ? 'border-status-present/35 bg-status-present/10 text-status-present'
              : 'border-status-alert/35 bg-status-alert/10 text-status-alert'
          }`}
        >
          <span>{alert.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="login-username" className={LABEL}>
            {t.usernameLabel}
          </label>
          <input
            ref={usernameRef}
            id="login-username"
            name="username"
            type="text"
            autoComplete="username"
            disabled={submitting}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={t.usernamePlaceholder}
            className={`${INPUT} bg-surface-card px-3.5 2xl:px-4`}
          />
        </div>

        <div>
          <label htmlFor="login-password" className={LABEL}>
            {t.passwordLabel}
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              disabled={submitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.passwordPlaceholder}
              className={`${INPUT} bg-[#EEF4FF] pl-3.5 pr-11 focus:bg-surface-card 2xl:pl-4`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              aria-pressed={showPassword}
              className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-content-secondary transition-colors duration-150 hover:text-content-heading active:scale-[0.95]"
            >
              <PasswordIcon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <label
            htmlFor="remember-me"
            className="inline-flex cursor-pointer select-none items-center gap-2.5 text-[13px] font-medium text-content-primary"
          >
            <input
              id="remember-me"
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="atin-checkbox"
            />
            <span className="login-label">{t.rememberMe}</span>
          </label>
          <button
            type="button"
            onClick={() => setAlert({ text: t.forgotAlert, type: 'error' })}
            className="cursor-pointer text-[13px] font-semibold text-brand-deep transition-colors duration-150 hover:text-brand-primary hover:underline"
          >
            {t.forgotPassword}
          </button>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-login-gradient mt-2 inline-flex h-12 w-full cursor-pointer select-none items-center justify-center gap-2 rounded-lg text-[14px] font-semibold text-content-on-brand disabled:cursor-not-allowed disabled:opacity-55 2xl:h-[52px] 2xl:text-[15px]"
        >
          {submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
          <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
        </button>
      </form>
    </div>
  )
}
