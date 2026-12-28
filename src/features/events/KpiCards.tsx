import { Activity, CheckCheck, ClockAlert, TriangleAlert } from 'lucide-react'
import type { FactoryEvent } from '../../data/events'
import { duration } from '../../lib/format'

export type KpiFilter = '' | 'ongoing' | 'pending' | 'acknowledged'

interface Props {
  events: FactoryEvent[]
  sop: boolean
  active: KpiFilter
  onSelect: (filter: KpiFilter) => void
}

export function KpiCards({ events, sop, active, onSelect }: Props) {
  const total = events.length
  const acked = events.filter((e) => e.ack).length
  const stops = events.filter((e) => e.type === 'drum_stop').length
  const cards = [
    {
      key: '' as const,
      title: sop ? 'TỔNG SOP' : 'TỔNG SỰ KIỆN',
      value: total,
      note: sop
        ? `${total - stops} lỗi quy trình · ${stops} cối ngừng xoay`
        : `Tổng thời lượng: ${duration(
            events.reduce((s, e) => s + e.durationSec, 0),
            true,
          )}`,
      icon: Activity,
      color: 'text-content-heading',
      box: 'bg-brand-primary/10 text-brand-primary border-brand-primary/20',
    },
    {
      key: 'ongoing' as const,
      title: 'ĐANG DIỄN RA',
      value: events.filter((e) => e.ongoing).length,
      note: 'Cảnh báo chưa đóng',
      icon: TriangleAlert,
      color: 'text-status-alert',
      box: 'bg-status-alert/10 text-status-alert border-status-alert/20',
    },
    {
      key: 'pending' as const,
      title: 'CHƯA XÁC NHẬN',
      value: total - acked,
      note: 'Cần nhân viên tiếp nhận',
      icon: ClockAlert,
      color: 'text-status-empty',
      box: 'bg-status-empty/10 text-status-empty border-status-empty/20',
    },
    {
      key: 'acknowledged' as const,
      title: 'ĐÃ XÁC NHẬN',
      value: acked,
      note: `Tỷ lệ xử lý: ${total ? Math.round((acked / total) * 100) : 0}%`,
      icon: CheckCheck,
      color: 'text-status-present',
      box: 'bg-status-present/10 text-status-present border-status-present/20',
    },
  ]

  return (
    <section
      aria-label="Tổng quan chỉ số sự kiện"
      className="grid w-full min-w-0 grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4"
    >
      {cards.map(({ key, title, value, note, icon: Icon, color, box }) => (
        <button
          key={title}
          type="button"
          onClick={() => onSelect(key)}
          className={`flex w-full min-w-0 cursor-pointer items-start justify-between gap-2 overflow-hidden rounded-lg border p-3 text-left transition-all duration-150 sm:items-center sm:gap-3 sm:p-3.5 ${
            active === key
              ? 'border-brand-primary bg-brand-primary/[0.04] shadow-sm ring-1 ring-brand-primary/30'
              : 'border-line bg-surface-card hover:border-line-strong hover:shadow-control'
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="truncate-vi text-[10.5px] font-semibold uppercase tracking-wide text-content-muted sm:text-[11px] sm:tracking-wider">
              {title}
            </div>
            <div className={`mt-0.5 text-[22px] font-bold leading-tight tabular-nums sm:mt-1 sm:text-[26px] ${color}`}>
              {value}
            </div>
            <div className="mt-1 line-clamp-2 text-[11px] leading-snug tabular-nums text-content-muted sm:truncate sm:text-[12px]">
              {note}
            </div>
          </div>
          <span
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border sm:h-10 sm:w-10 ${box}`}
          >
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.75} />
          </span>
        </button>
      ))}
    </section>
  )
}
