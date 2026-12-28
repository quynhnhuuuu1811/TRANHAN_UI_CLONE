import { Check, Eye } from 'lucide-react'
import { Fragment, useMemo, useState, type ReactNode } from 'react'
import type { FactoryEvent } from '../../data/events'
import { date, duration, time } from '../../lib/format'
import { STEPS, stepIndex, stepLabel, toBatches, type Batch } from './batches'
import { shiftName, StatusPills, VIEW_BUTTON } from './shared'

interface Props {
  /** Toàn bộ cảnh báo SOP, dùng để biết mẻ đã tới bước nào kể cả khi đang lọc. */
  all: FactoryEvent[]
  /** Cảnh báo khớp bộ lọc. */
  rows: FactoryEvent[]
  sort: string
  selected: number[]
  onSelected: (ids: number[]) => void
  onOpen: (event: FactoryEvent) => void
}

interface Group extends Batch {
  shown: FactoryEvent[]
}

const PAGE_SIZE = 10
/** Các cột của danh sách cũ, trừ Cối & Khu vực và Mẻ vì đã có ở dòng đầu mỗi mẻ. */
const HEADERS: [string, string][] = [
  ['w-[52px] px-2 text-center', 'STT'],
  ['w-[104px] px-3', 'Ngày & Giờ'],
  ['w-[116px] px-3', 'Bước'],
  ['px-3', 'Lỗi'],
  ['w-[104px] whitespace-nowrap px-3', 'Thời lượng'],
  ['w-[122px] px-3', 'Tình trạng'],
  ['w-[142px] px-3', 'Xác nhận'],
  ['w-[96px] whitespace-nowrap px-3 3xl:w-[156px]', 'Thao tác'],
]
const pendingIds = (events: FactoryEvent[]) => events.filter((e) => !e.ack).map((e) => e.id)
const longest = (b: Group) => Math.max(...b.shown.map((e) => e.durationSec))

export function BatchList({ all, rows, sort, selected, onSelected, onOpen }: Props) {
  const [limit, setLimit] = useState(PAGE_SIZE)

  const batches = useMemo(() => {
    const matching = new Set(rows.map((e) => e.id))
    return toBatches(all)
      .map((b): Group => ({ ...b, shown: b.events.filter((e) => matching.has(e.id)) }))
      .filter((b) => b.shown.length > 0)
      .sort((a, b) =>
        sort === 'longest'
          ? longest(b) - longest(a)
          : (b.startedAt.getTime() - a.startedAt.getTime()) * (sort === 'oldest' ? -1 : 1),
      )
  }, [all, rows, sort])

  const toggle = (ids: number[]) =>
    onSelected(
      ids.every((id) => selected.includes(id))
        ? selected.filter((id) => !ids.includes(id))
        : [...new Set([...selected, ...ids])],
    )
  const checkbox = (ids: number[], label: string) => (
    <input
      type="checkbox"
      className="atin-checkbox shrink-0 disabled:cursor-not-allowed disabled:opacity-40"
      aria-label={label}
      disabled={ids.length === 0}
      checked={ids.length > 0 && ids.every((id) => selected.includes(id))}
      onChange={() => toggle(ids)}
    />
  )

  if (!batches.length) {
    return (
      <p className="rounded-lg border border-line bg-surface-card px-4 py-14 text-center text-[13px] text-content-muted shadow-card">
        Không có sự kiện cảnh báo nào khớp bộ lọc
      </p>
    )
  }

  const visible = batches.slice(0, limit)
  const visibleEvents = visible.flatMap((b) => b.shown)
  // Số thứ tự chạy liên tục qua các mẻ, theo đúng thứ tự đang hiển thị.
  const order = new Map(visibleEvents.map((e, i) => [e.id, i + 1]))
  const drumCount = new Set(batches.map((b) => b.drum)).size
  const hidden = batches.length - visible.length
  const selectAll = checkbox(pendingIds(visibleEvents), 'Chọn tất cả sự kiện chưa xác nhận đang hiển thị')

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-lg border border-line bg-surface-card shadow-card">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[940px] table-fixed border-collapse">
          <thead>
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-content-muted">
              <th className="w-[50px] py-3 pl-4">
                <span className="flex">{selectAll}</span>
              </th>
              {HEADERS.map(([className, label]) => (
                <th key={label} className={`py-3 ${className}`}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[13px]">
            {visible.map((b) => (
              <BatchRows key={b.id} batch={b} order={order} checkbox={checkbox} onOpen={onOpen} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="divide-y divide-line-strong md:hidden">
        <label className="flex cursor-pointer select-none items-center gap-3 px-3 py-2.5 text-[12.5px] font-medium text-content-secondary">
          {selectAll}
          Chọn tất cả chưa xác nhận
        </label>
        {visible.map((b) => (
          <BatchCards key={b.id} batch={b} order={order} checkbox={checkbox} onOpen={onOpen} />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-3 text-[12.5px] text-content-secondary sm:px-4">
        <span>
          {batches.length} mẻ · {drumCount} cối · {rows.length} cảnh báo
        </span>
        {hidden > 0 && (
          <button
            type="button"
            onClick={() => setLimit(limit + PAGE_SIZE)}
            className="cursor-pointer font-medium text-brand-primary hover:underline"
          >
            Xem thêm {Math.min(hidden, PAGE_SIZE)} mẻ
          </button>
        )}
      </div>
    </div>
  )
}

interface BatchProps {
  batch: Group
  /** Số thứ tự của từng cảnh báo. */
  order: Map<number, number>
  checkbox: (ids: number[], label: string) => ReactNode
  onOpen: (event: FactoryEvent) => void
}

type Item = { key: string; label: string } & ({ event: FactoryEvent } | { event?: undefined; text: string })

/** Các bước mẻ đã đi qua. Khi đang lọc chỉ gồm cảnh báo khớp, để không báo nhầm là bước đó không có lỗi. */
function batchItems(b: Group): Item[] {
  const complete = b.shown.length === b.events.length
  return STEPS.slice(0, b.reached + 1).flatMap((step, i): Item[] => {
    if (b.events.some((e) => stepIndex(e) === i)) {
      return b.shown
        .filter((e) => stepIndex(e) === i)
        .map((event) => ({ key: String(event.id), label: stepLabel(event), event }))
    }
    return complete ? [{ key: step.key, label: step.key, text: `${step.name} · không có cảnh báo` }] : []
  })
}

function BatchHeading({ batch: b }: { batch: Group }) {
  const stepsWithEvents = new Set(b.events.map(stepIndex))
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
      <h3 className="text-[13px] font-semibold text-content-heading">
        Mẻ {b.number} · {b.drum}
      </h3>
      <span className="text-content-muted">
        {b.events[0].camera} · {b.events[0].area}
      </span>
      <span className="text-content-muted" title="Tính theo cảnh báo đầu tiên của mẻ">
        Từ {time(b.startedAt).slice(0, 5)} · {date(b.startedAt)}
      </span>
      {b.shown.length < b.events.length && (
        <span className="text-content-muted">
          Đang hiện {b.shown.length}/{b.events.length} cảnh báo theo bộ lọc
        </span>
      )}
      <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 sm:ml-auto">
        <span className="text-content-secondary">
          {b.latest ? 'Ghi nhận tới' : 'Cối đã sang mẻ sau, ghi nhận tới'}{' '}
          <span className="font-semibold text-content-heading">{stepLabel(b.events[b.events.length - 1])}</span>
        </span>
        <span className="flex gap-0.5" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span
              key={s.key}
              title={`${s.key} · ${s.name}`}
              className={`h-1.5 w-4 rounded-full ${
                i > b.reached ? 'bg-line' : stepsWithEvents.has(i) ? 'bg-status-alert/70' : 'bg-status-present/70'
              }`}
            />
          ))}
        </span>
      </span>
    </div>
  )
}

const batchLabel = (b: Batch) => `Chọn các cảnh báo chưa xác nhận của mẻ ${b.number}, ${b.drum}`
const checkboxLabel = (b: Batch, e: FactoryEvent) => `Chọn cảnh báo ${b.drum}, mẻ ${b.number}: ${e.sop?.detail}`

/** Các dòng của một mẻ trong bảng (từ màn hình md trở lên). */
function BatchRows({ batch: b, order, checkbox, onOpen }: BatchProps) {
  const items = batchItems(b)
  return (
    <Fragment>
      <tr className="border-t border-line-strong bg-surface-subtle">
        <td className="py-2.5 pl-4">
          <span className="flex">{checkbox(pendingIds(b.shown), batchLabel(b))}</span>
        </td>
        <td colSpan={HEADERS.length} className="px-3 py-2.5">
          <BatchHeading batch={b} />
        </td>
      </tr>
      {items.map((item, i) => {
        const last = i === items.length - 1
        const step = (
          <td className="relative whitespace-nowrap py-2 pl-[34px] pr-2 font-medium">
            <span className="absolute inset-y-0 left-3 flex">
              <Rail clean={!item.event} first={i === 0} last={last} />
            </span>
            {item.label}
          </td>
        )
        if (!item.event) {
          return (
            <tr key={item.key} className="border-t border-line-muted text-[12.5px] text-content-muted">
              <td colSpan={3} />
              {step}
              <td colSpan={HEADERS.length - 3} className={`px-3 $`}>
                {item.text}
              </td>
            </tr>
          )
        }
        const e = item.event
        return (
          <tr
            key={item.key}
            onClick={() => onOpen(e)}
            className="cursor-pointer border-t border-line-muted text-content-heading transition-colors hover:bg-surface-subtle/70"
          >
            <td className="cursor-default py-2 pl-4 align-middle" onClick={(ev) => ev.stopPropagation()}>
              <span className="flex">{checkbox(pendingIds([e]), checkboxLabel(b, e))}</span>
            </td>
            <td className="px-2 py-2 text-center font-medium text-content-secondary">{order.get(e.id)}</td>
            <td className="px-3 py-2">
              <div className="font-semibold">{time(e.startedAt)}</div>
              <div className="text-[11.5px] text-content-muted">{date(e.startedAt)}</div>
            </td>
            {step}
            <td className="px-3 py-2">
              <div className="break-words font-semibold">{e.sop?.detail}</div>
              <div className="text-[11.5px] text-content-muted">
                {e.sop?.kind} · {shiftName(e.startedAt)}
              </div>
            </td>
            <td className="px-3 py-2 font-medium">{duration(e.durationSec)}</td>
            <td className="px-3 py-2">
              <StatusPills event={e} size="table" only="state" />
            </td>
            <td className="px-3 py-2">
              <StatusPills event={e} size="table" only="ack" />
              {e.ack && <div className="mt-0.5 truncate text-[11px] text-content-muted">bởi {e.ack.by}</div>}
            </td>
            <td className="px-3 py-2">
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
        )
      })}
    </Fragment>
  )
}

/** Cùng nội dung với bảng, xếp dọc cho điện thoại. */
function BatchCards({ batch: b, order, checkbox, onOpen }: BatchProps) {
  const items = batchItems(b)
  return (
    <div>
      <div className="flex gap-3 bg-surface-subtle px-3 py-2.5">
        <span className="flex items-start">{checkbox(pendingIds(b.shown), batchLabel(b))}</span>
        <div className="min-w-0 flex-1">
          <BatchHeading batch={b} />
        </div>
      </div>
      <ol className="divide-y divide-line-muted border-t border-line-muted text-[13px] leading-5">
        {items.map((item, i) => {
          const rail = <Rail clean={!item.event} first={i === 0} last={i === items.length - 1} top />
          if (!item.event) {
            return (
              <li key={item.key} className="flex gap-3 pl-[42px] pr-3 text-[12.5px] text-content-muted">
                {rail}
                <span className="flex min-w-0 flex-1 flex-wrap gap-x-3 py-2">
                  <span className="font-medium">{item.label}</span>
                  <span>{item.text}</span>
                </span>
              </li>
            )
          }
          const e = item.event
          return (
            <li key={item.key} onClick={() => onOpen(e)} className="flex cursor-pointer gap-3 px-3">
              <span className="flex cursor-default items-start pt-[9px]" onClick={(ev) => ev.stopPropagation()}>
                {checkbox(pendingIds([e]), checkboxLabel(b, e))}
              </span>
              {rail}
              <div className="min-w-0 flex-1 space-y-1 py-2">
                <div className="flex justify-between gap-2 font-medium text-content-heading">
                  {item.label}
                  <span className="text-[11px] font-semibold text-content-muted">#{order.get(e.id)}</span>
                </div>
                <div className="break-words font-semibold text-content-heading">{e.sop?.detail}</div>
                <div className="text-[12px] text-content-muted">
                  {e.sop?.kind} · {shiftName(e.startedAt)}
                </div>
                <div className="flex flex-wrap justify-between gap-x-3 text-[12.5px] text-content-muted">
                  <span>
                    <span className="font-semibold text-content-heading">{time(e.startedAt)}</span> ·{' '}
                    {date(e.startedAt)}
                  </span>
                  <span className="font-medium text-content-heading" title="Thời lượng">
                    {duration(e.durationSec)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex flex-wrap gap-1.5">
                    <StatusPills event={e} size="card" />
                  </span>
                  <button
                    type="button"
                    aria-label="Xem chi tiết"
                    onClick={(ev) => {
                      ev.stopPropagation()
                      onOpen(e)
                    }}
                    className={`${VIEW_BUTTON} h-9 w-9 shrink-0`}
                  >
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Đường nối các bước trong mẻ. Chấm nằm giữa dòng, hoặc ngang dòng chữ đầu tiên khi có `top`. */
function Rail({ clean, first, last, top }: { clean: boolean; first: boolean; last: boolean; top?: boolean }) {
  const above = top ? 'h-[18px]' : 'h-1/2'
  const below = top ? 'top-[18px]' : 'top-1/2'
  return (
    <span className="relative block w-3.5 self-stretch shrink-0" aria-hidden="true">
      {!first && <span className={`absolute left-1/2 top-0 w-px -translate-x-1/2 bg-line-strong ${above}`} />}
      {!last && <span className={`absolute bottom-0 left-1/2 w-px -translate-x-1/2 bg-line-strong ${below}`} />}
      <span
        className={`absolute left-0 flex h-3.5 w-3.5 -translate-y-1/2 items-center justify-center rounded-full border-2 border-surface-card ${below} ${
          clean ? 'bg-status-present text-white' : 'bg-status-alert'
        }`}
      >
        {clean && <Check className="h-2 w-2" strokeWidth={4} />}
      </span>
    </span>
  )
}
