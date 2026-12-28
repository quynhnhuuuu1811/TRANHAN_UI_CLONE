import type { Translation } from './translations'

export function IntroPanel({ t }: { t: Translation }) {
  const features = [t.feat1, t.feat2, t.feat3, t.feat4, t.feat5, t.feat6]

  return (
    <section
      aria-label="Giới thiệu hệ thống"
      className="login-left-panel relative flex flex-col justify-between overflow-hidden border-b border-line px-8 py-10 transition-colors duration-200 sm:px-12 sm:py-12 lg:border-b-0 lg:border-r lg:px-14 lg:py-12 xl:px-20 2xl:px-28 2xl:py-16"
    >
      <div className="tech-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <svg
        className="pointer-events-none absolute bottom-0 right-0 h-56 w-72 opacity-65 2xl:h-72 2xl:w-96"
        viewBox="0 0 288 224"
        fill="none"
        aria-hidden="true"
      >
        <path d="M288 72L262 98V152L210 204L188 224" stroke="#0284C7" strokeWidth="1.25" strokeOpacity="0.55" />
        <path d="M210 204L154 204L134 224" stroke="#0044A4" strokeWidth="1.25" strokeOpacity="0.45" />
        <path d="M168 148L138 178H86" stroke="#0284C7" strokeWidth="1.25" strokeOpacity="0.45" />
        <circle cx="262" cy="98" r="4" fill="#F6931D" />
        <circle cx="210" cy="204" r="3.5" fill="#F6931D" />
        <circle cx="168" cy="148" r="3.5" fill="#F6931D" />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-[540px] 2xl:max-w-[640px]">
        <div className="inline-flex items-center gap-4">
          <div className="brand-logo-surface inline-flex items-center transition-colors duration-200">
            <img
              src={`${import.meta.env.BASE_URL}ATIN-Logo.png`}
              alt="ATIN — Beyond your vision"
              className="atin-logo-crop w-[136px] select-none sm:w-[152px] 2xl:w-[178px]"
            />
          </div>
          <span className="brand-divider hidden h-8 w-px bg-line-strong sm:block" aria-hidden="true" />
          <div className="hidden flex-col sm:flex">
            <span className="brand-meta-title text-[12px] font-bold uppercase tracking-[0.14em] text-brand-deep 2xl:text-[13px]">
              TRẦN HÂN INDUSTRY
            </span>
            <span className="brand-meta-sub mt-0.5 text-[11px] font-medium tracking-[0.04em] text-content-muted 2xl:text-[12px]">
              {t.brandSubtitle}
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto my-10 w-full max-w-[540px] lg:my-auto 2xl:max-w-[640px]">
        <div className="hero-badge mb-5 inline-flex items-center gap-2 rounded-pill border border-brand-primary/20 bg-brand-primary/[0.07] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-deep 2xl:px-4 2xl:py-2 2xl:text-[12px]">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-warm" aria-hidden="true" />
          <span>{t.heroBadge}</span>
        </div>
        <h1 className="hero-heading text-[30px] font-bold leading-[1.16] tracking-[-0.025em] text-content-heading sm:text-[36px] xl:text-[40px] 2xl:text-[46px]">
          {t.heroTitleTop}
          <br />
          {t.heroTitleBottom}
        </h1>
        <p className="hero-desc mt-4 max-w-[500px] text-[14px] leading-[1.65] text-content-secondary sm:text-[15px] 2xl:mt-5 2xl:max-w-[580px] 2xl:text-[17px]">
          {t.heroDesc}
        </p>
        <div className="my-7 h-px w-full bg-gradient-to-r from-brand-deep/25 via-brand-warm/35 to-transparent 2xl:my-8" />
        <ul className="grid grid-cols-1 gap-x-8 gap-y-3.5 text-[13.5px] font-medium text-content-primary sm:grid-cols-2 2xl:gap-x-10 2xl:gap-y-4 2xl:text-[15px]">
          {features.map((feature) => (
            <li key={feature} className="feature-item flex items-center gap-2.5">
              <span
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-warm/15"
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brand-warm" />
              </span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="panel-footer-border relative z-10 mx-auto flex w-full max-w-[540px] flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5 text-[12px] text-content-muted 2xl:max-w-[640px] 2xl:pt-6 2xl:text-[13px]">
        <div className="panel-footer-text inline-flex items-center gap-2 font-medium">
          <span
            className="h-2 w-2 rounded-full bg-status-present shadow-[0_0_8px_rgba(34,197,94,0.55)]"
            aria-hidden="true"
          />
          <span>{t.footerStatus}</span>
        </div>
        <span className="panel-footer-text font-medium opacity-80">© ATIN Smart Factory IOC</span>
      </div>
    </section>
  )
}
