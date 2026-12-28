import { ChartColumn, ChevronUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { FactoryEvent } from '../../data/events'
import { duration } from '../../lib/format'

const PANEL = 'rounded-md border border-line-muted bg-surface-subtle/40'
const HOURS = Array.from({ length: 24 }, (_, h) => h)
const pad = (n: number) => String(n).padStart(2, '0')

function groupBy(events: FactoryEvent[], key: (e: FactoryEvent) => string) {
  const map = new Map<string, FactoryEvent[]>()
  for (const e of events) map.set(key(e), [...(map.get(key(e)) ?? []), e])
  return map
}

function BarRow({
  label,
  value,
  percent,
  onClick,
  active,
}: {
  label: ReactNode
  value: ReactNode
  percent: number
  onClick: () => void
  active: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`w-full cursor-pointer rounded-md px-2 py-1 text-left transition-colors ${active ? 'bg-brand-primary/10' : 'hover:bg-surface-card'}`}
    >
      <div className="flex items-center justify-between gap-2 text-[12px]">
        <span className="min-w-0 truncate">{label}</span>
        <span className="shrink-0 font-medium tabular-nums text-content-secondary">{value}</span>
      </div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-pill border border-line-muted bg-surface-card">
        <div
          className="h-full rounded-pill bg-brand-primary transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </button>
  )
}

const Empty = ({ children }: { children: string }) => (
  <p className="py-8 text-center text-[12.5px] text-content-muted">{children}</p>
)

export function AreaCharts({
  events,
  camera,
  onCamera,
}: {
  events: FactoryEvent[]
  camera: string
  onCamera: (name: string) => void
}) {
  const [open, setOpen] = useState(true)
  const [hover, setHover] = useState<number | null>(null)
  const counts = HOURS.map((h) => events.filter((e) => e.startedAt.getHours() === h))
  const max = Math.max(1, ...counts.map((c) => c.length))
  const cameras = [...groupBy(events, (e) => e.camera)].sort((a, b) => b[1].length - a[1].length)
  const top = cameras[0]

  return (
    <section
      aria-label="Biểu đồ thống kê sự kiện"
      className="w-full min-w-0 overflow-hidden rounded-lg border border-line bg-surface-card p-3 shadow-card sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-content-heading sm:text-[14px]">
            <ChartColumn className="h-4 w-4 shrink-0 text-brand-primary" strokeWidth={1.75} />
            <span>Thống kê theo khung giờ & camera</span>
          </div>
          {top && (
            <span className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-pill border border-status-alert/25 bg-status-alert/10 px-2.5 py-0.5 text-[11.5px] font-medium tabular-nums text-status-alert sm:gap-1.5 sm:text-[12px]">
              <span>Camera nhiều nhất:</span>
              <strong className="font-semibold">
                {top[0]} ({top[1].length} sự kiện)
              </strong>
            </span>
          )}
        </div>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[12.5px] font-medium text-content-secondary transition-colors hover:bg-surface-subtle hover:text-content-heading"
        >
          <span>{open ? 'Thu gọn' : 'Mở rộng'}</span>
          <ChevronUp className={`h-4 w-4 transition-transform ${open ? '' : 'rotate-180'}`} strokeWidth={1.75} />
        </button>
      </div>

      {open && (
        <div className="mt-3.5 grid grid-cols-1 gap-4 border-t border-line-muted pt-3.5 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col lg:col-span-7">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <h3 className="text-[12.5px] font-semibold text-content-secondary">
                Phân bố sự kiện theo 24 khung giờ (Giờ Việt Nam)
              </h3>
              <span className="shrink-0 text-[11.5px] tabular-nums text-content-muted">
                Mốc giao ca: <strong className="text-brand-primary">06h</strong> ·{' '}
                <strong className="text-brand-primary">18h</strong>
              </span>
            </div>
            <div className={`${PANEL} relative overflow-hidden p-2 sm:p-2.5`}>
              <svg
                viewBox="0 0 600 150"
                role="group"
                aria-label="Biểu đồ 24 khung giờ Việt Nam"
                className="block h-[132px] w-full select-none sm:h-[144px]"
              >
                <line x1="12" x2="588" y1="122" y2="122" stroke="rgb(var(--border-default-rgb))" />
                {[166, 454].map((x) => (
                  <line
                    key={x}
                    x1={x}
                    x2={x}
                    y1="10"
                    y2="122"
                    stroke="rgb(var(--brand-primary-rgb))"
                    strokeOpacity="0.35"
                    strokeDasharray="3 3"
                    strokeWidth="1.2"
                  />
                ))}
                {HOURS.map((h) => {
                  const n = counts[h].length
                  const height = n ? Math.round((n / max) * 104) : 2
                  const isPeak = n > 0 && n === max
                  return (
                    <g key={h}>
                      <rect
                        x={14 + h * 24}
                        y={122 - height}
                        width="16"
                        height={height}
                        rx="3"
                        tabIndex={0}
                        role="img"
                        aria-label={`Khung giờ ${pad(h)}:00: ${n} sự kiện, tổng ${duration(counts[h].reduce((s, e) => s + e.durationSec, 0))}`}
                        onMouseEnter={() => setHover(h)}
                        onMouseLeave={() => setHover(null)}
                        onFocus={() => setHover(h)}
                        onBlur={() => setHover(null)}
                        className={`cursor-pointer transition-colors duration-150 focus:outline-none ${
                          !n
                            ? 'fill-line-strong/60'
                            : isPeak
                              ? 'fill-status-alert/80 hover:fill-status-alert'
                              : 'fill-brand-primary/80 hover:fill-brand-primary'
                        }`}
                      />
                      {h % 2 === 0 && (
                        <text
                          x={22 + h * 24}
                          y="138"
                          textAnchor="middle"
                          className={`text-[10px] tabular-nums ${h === 6 || h === 18 ? 'fill-brand-primary font-bold' : 'fill-content-muted font-medium'}`}
                        >
                          {pad(h)}h
                        </text>
                      )}
                    </g>
                  )
                })}
              </svg>
              {hover !== null && (
                <div
                  className="pointer-events-none absolute top-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-brand-ink px-2 py-1 text-[11px] font-medium tabular-nums text-white shadow-md"
                  style={{ left: `${clampPercent(((22 + hover * 24) / 600) * 100)}%` }}
                >
                  {pad(hover)}:00 – {pad((hover + 1) % 24)}:00 · {counts[hover].length} sự kiện
                </div>
              )}
              {events.length === 0 && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[12.5px] text-content-muted">
                  Không có sự kiện trong khoảng thời gian đã chọn
                </div>
              )}
            </div>
          </div>
          <div className="flex min-w-0 flex-col lg:col-span-5">
            <h3 className="mb-2 text-[12.5px] font-semibold text-content-secondary">Phân bố theo Camera / Khu vực</h3>
            <div className={`${PANEL} flex flex-1 flex-col justify-center p-3`}>
              {cameras.length === 0 && <Empty>Chưa có dữ liệu theo camera</Empty>}
              <div className="space-y-2.5">
                {cameras.map(([name, list]) => (
                  <BarRow
                    key={name}
                    active={camera === name}
                    onClick={() => onCamera(camera === name ? '' : name)}
                    percent={(list.length / top[1].length) * 100}
                    label={
                      <>
                        <span className="font-semibold text-content-heading">{name}</span>
                        <span className="ml-1.5 text-[11px] text-content-muted">· {list[0].area}</span>
                      </>
                    }
                    value={`${list.length} lần · ${duration(
                      list.reduce((s, e) => s + e.durationSec, 0),
                      true,
                    )}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

const clampPercent = (v: number) => Math.max(14, Math.min(86, v))
