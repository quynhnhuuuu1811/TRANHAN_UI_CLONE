import type { Translation } from './translations'

const DOTS = [
  { className: 'left-[12%] top-[25%] bg-brand-warm/50' },
  { className: 'left-[18%] top-[48%] bg-brand-warm/45', delay: '0.8s' },
  { className: 'left-[24%] top-[69%] bg-brand-warm/40', delay: '1.4s' },
  { className: 'left-[33%] top-[16%] bg-brand-warm/40', delay: '0.4s' },
  { className: 'left-[50%] top-[85%] bg-brand-warm/45', delay: '1.1s' },
]

const RINGS = [
  { className: 'right-[40%] top-[15%] h-8 w-8 border-brand-warm/20', dot: 'bg-brand-warm/70' },
  { className: 'right-[24%] top-[28%] h-9 w-9 border-brand-warm/20', dot: 'bg-brand-warm/75' },
  { className: 'right-[8%] top-[18%] h-6 w-6 border-brand-warm/25', dot: 'bg-brand-warm/80' },
  { className: 'right-[12%] bottom-[36%] h-7 w-7 border-brand-warm/25', dot: 'bg-brand-warm/75' },
  { className: 'right-[31%] bottom-[22%] h-9 w-9 border-brand-warm/20', dot: 'bg-brand-warm/70' },
]

const CORNERS = [
  'left-0 top-0 border-l-[1.5px] border-t-[1.5px]',
  'right-0 top-0 border-r-[1.5px] border-t-[1.5px]',
  'bottom-0 left-0 border-b-[1.5px] border-l-[1.5px]',
  'bottom-0 right-0 border-b-[1.5px] border-r-[1.5px]',
]

interface Props {
  t: Translation
  progress: number
  fading: boolean
}

export function LoadingScreen({ t, progress, fading }: Props) {
  return (
    <section
      aria-label="Màn hình khởi tạo hệ thống"
      className={`loading-atmosphere fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="tech-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {DOTS.map((dot) => (
          <span
            key={dot.className}
            className={`ambient-node absolute h-1.5 w-1.5 rounded-full ${dot.className}`}
            style={{ animationDelay: dot.delay }}
          />
        ))}
        {RINGS.map((ring) => (
          <span
            key={ring.className}
            className={`absolute flex items-center justify-center rounded-full border ${ring.className}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${ring.dot}`} />
          </span>
        ))}
      </div>

      <div className="relative z-10 flex w-full max-w-[640px] flex-col items-center px-6">
        <div className="loading-viewfinder relative flex items-center justify-center overflow-hidden px-6 py-4">
          {CORNERS.map((corner) => (
            <span
              key={corner}
              aria-hidden="true"
              className={`pointer-events-none absolute h-5 w-5 border-brand-warm/85 sm:h-6 sm:w-6 2xl:h-7 2xl:w-7 ${corner}`}
            />
          ))}
          <img
            src={`${import.meta.env.BASE_URL}ATIN-Logo.png`}
            alt="ATIN Logo"
            className="atin-logo-crop relative z-10 w-[74%] max-w-[400px] select-none drop-shadow-[0_6px_18px_rgba(0,68,164,0.10)]"
          />
          <div
            className="scan-beam pointer-events-none absolute inset-x-3 top-0 z-20 flex flex-col items-center"
            aria-hidden="true"
          >
            <div className="h-[3px] w-full rounded-full bg-gradient-to-r from-transparent via-brand-warm to-transparent shadow-[0_0_16px_3px_rgba(246,147,29,0.55)]" />
            <div className="h-14 w-[92%] bg-gradient-to-b from-brand-warm/25 via-brand-primary/10 to-transparent" />
          </div>
        </div>

        <p className="mt-7 text-center text-[13px] font-semibold uppercase tracking-[0.22em] text-brand-deep sm:text-[14px] xl:text-[15px] 2xl:text-[16px]">
          {t.loadingTitle}
        </p>
        <div
          role="progressbar"
          aria-label="Tiến độ đồng bộ dữ liệu hệ thống"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-4 h-[3px] w-full max-w-[300px] overflow-hidden rounded-pill bg-line sm:max-w-[340px] 2xl:h-[4px] 2xl:max-w-[400px]"
        >
          <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-pill bg-gradient-to-r from-brand-deep via-brand-primary to-brand-warm transition-[width] duration-200 ease-out"
          />
        </div>
        <p className="mt-3.5 text-center text-[13px] font-medium text-content-secondary sm:text-[14px] 2xl:text-[15px]">
          {t.loadingStatus}
        </p>
      </div>
    </section>
  )
}
