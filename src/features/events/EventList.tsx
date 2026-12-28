import { Camera, Eye, MapPin } from 'lucide-react'
import { EVENT_LABEL, type FactoryEvent } from '../../data/events'
import { date, duration, time } from '../../lib/format'
import { EventIcon, shiftName, StatusPills, VIEW_BUTTON } from './shared'

interface Props {
  events: FactoryEvent[]
  offset: number
  selected: number[]
  onSelected: (ids: number[]) => void
  onOpen: (event: FactoryEvent) => void
}

const EMPTY = 'Không có sự kiện cảnh báo nào khớp bộ lọc'

export function EventList({ events, offset, selected, onSelected, onOpen }: Props) {
  const selectable = events.filter((e) => !e.ack).map((e) => e.id)
  const allSelected = selectable.length > 0 && selectable.every((id) => selected.includes(id))
  const toggleAll = () => onSelected(allSelected ? [] : selectable)
  const toggle = (id: number) =>
    onSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])

  const checkbox = (e: FactoryEvent, className: string) => (
    <input
      type="checkbox"
      className={`atin-checkbox ${className} disabled:cursor-not-allowed disabled:opacity-40`}
      aria-label={`Chọn sự kiện ${e.camera}`}
      disabled={!!e.ack}
      checked={selected.includes(e.id)}
      onChange={() => toggle(e.id)}
    />
  )

  const headers: [string, string][] = [
    ['w-[52px] px-2 text-center', 'STT'],
    ['w-[104px] px-3', 'Ngày & Giờ'],
    ['w-[220px] px-3', 'Loại cảnh báo'],
    ['w-[200px] px-3', 'Camera & Khu vực'],
    ['w-[100px] whitespace-nowrap px-2.5', 'Thời lượng'],
    ['w-[100px] px-3', 'Diễn biến'],
    ['w-[120px] px-3', 'Xác nhận'],
    ['w-[88px] whitespace-nowrap px-3 3xl:w-[148px]', 'Thao tác'],
  ]

  return (
    <>
      <div className="hidden w-full max-w-full overflow-x-auto md:block">
        <table className="w-full min-w-[944px] border-collapse">
          <thead>
            <tr className="border-b border-line bg-surface-subtle text-left text-[11px] font-semibold uppercase tracking-wider text-content-muted">
              <th className="w-[44px] px-3 py-3 text-center">
                <input
                  type="checkbox"
                  className="atin-checkbox align-middle"
                  aria-label="Chọn tất cả sự kiện chưa xác nhận trên trang"
                  checked={allSelected}
                  onChange={toggleAll}
                />
              </th>
              {headers.map(([className, label]) => (
                <th key={label} className={`py-3 ${className}`}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line-muted text-[13px]">
            {events.length === 0 && (
              <tr>
                <td colSpan={headers.length + 1} className="px-4 py-14 text-center text-content-muted">
                  {EMPTY}
                </td>
              </tr>
            )}
            {events.map((e, i) => (
              <tr
                key={e.id}
                onClick={() => onOpen(e)}
                className="cursor-pointer transition-colors hover:bg-surface-subtle/70"
              >
                <td className="cursor-default px-3 py-3 text-center" onClick={(ev) => ev.stopPropagation()}>
                  {checkbox(e, 'align-middle')}
                </td>
                <td className="px-2 py-3 text-center font-medium tabular-nums text-content-secondary">
                  {offset + i + 1}
                </td>
                <td className="px-3 py-3 tabular-nums">
                  <div className="font-semibold text-content-heading">{time(e.startedAt)}</div>
                  <div className="mt-0.5 text-[11.5px] text-content-muted">{date(e.startedAt)}</div>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-start gap-2.5">
                    <EventIcon type={e.type} small />
                    <div className="min-w-0">
                      <div className="font-semibold leading-snug text-content-heading">{EVENT_LABEL[e.type]}</div>
                      <div className="mt-0.5 text-[11.5px] text-content-muted">
                        {shiftName(e.startedAt)}
                        {e.repeats > 0 && ` · Nhắc lại ${e.repeats} lần`}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-start gap-1.5 font-medium text-content-heading">
                    <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" strokeWidth={1.75} />
                    <span className="min-w-0 break-words">{e.camera}</span>
                  </div>
                  <div className="mt-0.5 flex items-start gap-1.5 text-[12px] text-content-muted">
                    <MapPin className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="min-w-0 break-words">{e.area}</span>
                  </div>
                </td>
                <td className="px-3 py-3 font-medium tabular-nums text-content-heading">{duration(e.durationSec)}</td>
                <td className="px-3 py-3">
                  <StatusPills event={e} size="table" only="state" />
                </td>
                <td className="px-3 py-3">
                  <StatusPills event={e} size="table" only="ack" />
                  {e.ack && (
                    <div className="mt-0.5 max-w-[140px] truncate text-[11px] text-content-muted">bởi {e.ack.by}</div>
                  )}
                </td>
                <td className="px-3 py-3">
                  <button
                    type="button"
                    title="Xem chi tiết"
                    aria-label="Xem chi tiết"
                    onClick={(ev) => {
                      ev.stopPropagation()
                      onOpen(e)
                    }}
                    className={`${VIEW_BUTTON} h-8 w-8 text-[12.5px] 3xl:w-auto 3xl:px-3`}
                  >
                    <Eye className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span className="hidden 3xl:inline">Xem chi tiết</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="block md:hidden">
        <div className="flex items-center gap-2.5 border-b border-line bg-surface-subtle px-3 py-2.5 text-[12.5px]">
          <input
            id="mobile-select-all"
            type="checkbox"
            className="atin-checkbox align-middle"
            checked={allSelected}
            onChange={toggleAll}
          />
          <label htmlFor="mobile-select-all" className="cursor-pointer select-none font-medium text-content-secondary">
            Chọn tất cả chưa xác nhận ({selectable.length})
          </label>
        </div>
        {events.length === 0 && <p className="px-4 py-12 text-center text-[13px] text-content-muted">{EMPTY}</p>}
        <div className="divide-y divide-line-muted">
          {events.map((e, i) => (
            <article key={e.id} className="space-y-2.5 p-3">
              <div className="flex items-start gap-2.5">
                {checkbox(e, 'mt-1 shrink-0')}
                <EventIcon type={e.type} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[13px] font-semibold leading-snug text-content-heading">
                      {EVENT_LABEL[e.type]}
                    </h3>
                    <span className="shrink-0 text-[11px] font-semibold tabular-nums text-content-muted">
                      #{offset + i + 1}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-content-muted">
                    {shiftName(e.startedAt)}
                    {e.repeats > 0 && ` · Nhắc lại ${e.repeats} lần`}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-md border border-line-muted bg-surface-subtle/70 px-2.5 py-2 text-[12px]">
                <div className="col-span-2 flex min-w-0 items-center gap-1.5 font-medium text-content-heading">
                  <Camera className="h-3.5 w-3.5 shrink-0 text-brand-primary" strokeWidth={1.75} />
                  <span className="truncate">{e.camera}</span>
                  <span className="truncate font-normal text-content-muted">· {e.area}</span>
                </div>
                <div className="min-w-0 tabular-nums text-content-secondary">
                  <span className="font-semibold text-content-heading">{time(e.startedAt)}</span>
                  <span className="text-[11px] text-content-muted"> · {date(e.startedAt)}</span>
                </div>
                <div className="min-w-0 text-right font-medium tabular-nums text-content-heading">
                  {duration(e.durationSec)}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusPills event={e} size="card" />
                </div>
                <button type="button" onClick={() => onOpen(e)} className={`${VIEW_BUTTON} min-h-[36px] px-3 text-[12px]`}>
                  <Eye className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Xem chi tiết</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  )
}
