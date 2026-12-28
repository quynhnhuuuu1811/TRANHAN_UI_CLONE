import { ClipboardCheck, HardHat, Smartphone, TriangleAlert, WifiOff, type LucideIcon } from 'lucide-react'
import type { EventType, FactoryEvent } from '../../data/events'
import { isDayShift } from '../../data/events'

const RED = {
  box: 'bg-status-alert/10 border-status-alert/20 text-status-alert',
  tag: 'bg-status-alert/10 text-status-alert border-status-alert/20',
}
const INDIGO = {
  box: 'bg-indigo-500/15 border-indigo-500/25 text-indigo-700',
  tag: 'bg-indigo-500/15 text-indigo-700 border-indigo-500/25',
}

export const EVENT_STYLE: Record<EventType, { icon: LucideIcon; box: string; tag: string }> = {
  phone: {
    icon: Smartphone,
    box: 'bg-rose-500/10 border-rose-500/25 text-rose-600',
    tag: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
  },
  absence: { icon: TriangleAlert, ...RED },
  shift: { icon: TriangleAlert, ...RED },
  offline: {
    icon: WifiOff,
    box: 'bg-orange-500/15 border-orange-500/25 text-orange-600',
    tag: 'bg-orange-500/15 text-orange-700 border-orange-500/25',
  },
  ppe: {
    icon: HardHat,
    box: 'bg-orange-500/15 border-orange-500/25 text-orange-600',
    tag: 'bg-orange-500/15 text-orange-700 border-orange-500/25',
  },
  sop: { icon: ClipboardCheck, ...INDIGO },
  drum_stop: { icon: ClipboardCheck, ...INDIGO },
}

export function EventIcon({ type, small = false }: { type: EventType; small?: boolean }) {
  const { icon: Icon, box } = EVENT_STYLE[type]
  return (
    <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${box}`}>
      <Icon className={small ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={1.75} />
    </span>
  )
}

const SIZES = {
  table: { pill: 'px-2 py-0.5 text-[11.5px]', dot: 'h-1.5 w-1.5' },
  card: { pill: 'px-2 py-0.5 text-[11px]', dot: 'h-1.5 w-1.5' },
  modal: { pill: 'px-2.5 py-1 text-[12px]', dot: 'h-2 w-2' },
}

export function StatusPills({
  event,
  size,
  only,
}: {
  event: FactoryEvent
  size: keyof typeof SIZES
  only?: 'state' | 'ack'
}) {
  const base = `inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill border font-semibold ${SIZES[size].pill}`
  const dot = `shrink-0 rounded-full ${SIZES[size].dot}`
  return (
    <>
      {only !== 'ack' &&
        (event.ongoing ? (
          <span className={`${base} border-status-alert/30 bg-status-alert/10 text-status-alert`}>
            <span className={`${dot} animate-pulse bg-status-alert`} />
            Đang diễn ra
          </span>
        ) : (
          <span className={`${base} border-line bg-surface-subtle text-content-secondary`}>
            <span className={`${dot} bg-slate-400`} />
            Đã kết thúc
          </span>
        ))}
      {only !== 'state' &&
        (event.ack ? (
          <span className={`${base} border-status-present/30 bg-status-present/10 text-emerald-700`}>
            <span className={`${dot} bg-status-present`} />
            Đã xác nhận
          </span>
        ) : (
          <span className={`${base} border-status-empty/30 bg-status-empty/10 text-amber-700`}>
            <span className={`${dot} bg-status-empty`} />
            Chưa xác nhận
          </span>
        ))}
    </>
  )
}

export const shiftName = (d: Date) => (isDayShift(d) ? 'Ca sáng' : 'Ca tối')

/** Nút "Xem chi tiết" dùng chung cho các danh sách sự kiện. */
export const VIEW_BUTTON =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-brand-primary/30 bg-brand-primary/[0.06] font-medium text-brand-primary transition-colors hover:bg-brand-primary hover:text-white'
