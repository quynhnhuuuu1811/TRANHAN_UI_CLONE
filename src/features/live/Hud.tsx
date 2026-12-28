import { useEffect, useState } from 'react'
import type { Camera } from '../../data/cameras'
import { duration, minutes, time } from '../../lib/format'

const GREEN = 'rgb(34, 197, 94)'
const GREY = 'rgb(100, 116, 139)'
const AMBER = 'rgb(245, 158, 11)'
const TIMELINE: Record<string, [number, string][]> = {
  present: [
    [50.5, GREEN],
    [0.15, GREY],
    [0.5, GREEN],
    [0.15, GREY],
    [0.7, GREEN],
    [0.15, GREY],
    [27.7, GREEN],
    [0.5, AMBER],
    [19.65, GREEN],
  ],
  left: [
    [49.7, GREEN],
    [0.15, GREY],
    [1.4, GREEN],
    [0.2, GREY],
    [48.55, GREEN],
  ],
}

const mountedAt = Date.now()

export function Hud({ camera }: { camera: Camera }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const count = camera.persons.length
  const away = 74 + (now.getTime() - mountedAt) / 1000

  return (
    <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 max-w-[262px] select-none overflow-hidden rounded-md border border-white/15 bg-surface-hud py-2 pl-3 pr-2.5 text-white shadow-md [text-shadow:0_1px_2px_rgba(0,0,0,0.85)]">
      <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-[3px] bg-status-present" />
      <div className="truncate-vi text-[9px] font-semibold uppercase tracking-wider text-slate-200/95">
        GIÁM SÁT NHÂN VIÊN · {camera.name}
      </div>
      <div className="mt-0.5 flex items-center gap-1.5">
        <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-status-present" />
        <span className="truncate-vi text-[13.5px] font-bold leading-snug tracking-tight text-white">
          {count ? 'CÓ NHÂN VIÊN' : 'KHÔNG CÓ NHÂN VIÊN'}
        </span>
      </div>
      <div className="mt-0.5 truncate text-[11px] font-medium tabular-nums text-[#86EFAC]">
        {count ? `${count} người trong vùng` : `Vừa rời vùng ${minutes(away)}`}
      </div>
      <div className="mt-1 truncate border-t border-white/15 pt-1 text-[10px] tabular-nums text-slate-200/95">
        Tổng cảnh báo: <span className="font-semibold text-white">{duration(camera.alertSeconds, true)}</span> · Số lần:{' '}
        <span className="font-semibold text-white">{camera.alertCount}</span>
      </div>
      <div className="mt-1">
        <div className="flex items-center justify-between text-[9px] tabular-nums text-slate-200/90">
          <span>Timeline (60p)</span>
          <span>{time(now)}</span>
        </div>
        <div className="mt-0.5 flex h-1 w-full gap-[1px] overflow-hidden rounded-xs bg-slate-900/65">
          {TIMELINE[count ? 'present' : 'left'].map(([width, backgroundColor], i) => (
            <div key={i} className="h-full min-w-[2px]" style={{ width: `${width}%`, backgroundColor }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function StreamStatus({ camera }: { camera: Camera }) {
  return (
    <div
      title={`Luồng mô phỏng · 10.0 fps · Tổng trễ ${camera.latency} ms`}
      className="pointer-events-auto absolute bottom-1.5 right-2 z-10 inline-flex cursor-help select-none items-center gap-1.5 rounded-xs bg-slate-950/45 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.9)]"
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-status-present" />
      <span className="text-white/95">Ổn định · {camera.latency} ms</span>
    </div>
  )
}
