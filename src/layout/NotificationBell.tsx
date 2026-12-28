import { Bell, CheckCheck, Clock, ExternalLink } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { EVENT_LABEL, type FactoryEvent } from '../data/events'
import { date, time, timeAgo } from '../lib/format'

interface Props {
  events: FactoryEvent[]
  onOpenEvent: (event: FactoryEvent) => void
  onReadAll: () => void
  onViewAll: () => void
}

const TAB = 'cursor-pointer transition-colors tabular-nums '

export function NotificationBell({ events, onOpenEvent, onReadAll, onViewAll }: Props) {
  const [open, setOpen] = useState(false)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const unread = events.filter((e) => !e.read).length
  const items = (unreadOnly ? events.filter((e) => !e.read) : events).slice(0, 20)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Thông báo (${unread} chưa đọc)`}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Thông báo cảnh báo"
        className={`relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-colors duration-150 ${
          open
            ? 'border-brand-primary/40 bg-brand-primary/10 text-brand-primary'
            : 'border-line bg-surface-card text-content-secondary hover:border-line-strong hover:bg-surface-subtle hover:text-content-heading'
        }`}
      >
        <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-pill bg-status-alert px-1 text-[10px] font-bold leading-none tabular-nums text-white shadow-sm ring-2 ring-surface-card">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Danh sách thông báo cảnh báo"
          className="fixed left-3 right-3 top-[58px] z-50 overflow-hidden rounded-lg border border-line bg-surface-card shadow-card-hover sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+8px)] sm:w-[380px] sm:max-w-[calc(100vw-24px)]"
        >
          <div className="flex items-center justify-between border-b border-line-muted px-4 py-3">
            <h2 className="text-[15px] font-semibold text-content-heading">Thông báo</h2>
            <button
              type="button"
              disabled={unread === 0}
              onClick={onReadAll}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-brand-primary transition-colors hover:text-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck className="h-4 w-4" strokeWidth={1.75} />
              <span>Đã đọc tất cả</span>
            </button>
          </div>
          <div className="flex items-center gap-2.5 border-b border-line-muted bg-surface-subtle/50 px-4 py-2.5 text-[13px]">
            {[false, true].map((mode) => (
              <Fragment key={String(mode)}>
                {mode && <span className="h-1 w-1 rounded-full bg-line-strong" />}
                <button
                  type="button"
                  onClick={() => setUnreadOnly(mode)}
                  className={
                    TAB +
                    (unreadOnly === mode
                      ? 'font-semibold text-brand-primary'
                      : 'font-medium text-content-muted hover:text-content-heading')
                  }
                >
                  {mode ? `Chưa đọc (${unread > 99 ? '99+' : unread})` : 'Tất cả'}
                </button>
              </Fragment>
            ))}
          </div>
          <div className="max-h-[380px] divide-y divide-line-muted overflow-y-auto">
            {items.length === 0 && (
              <p className="px-4 py-10 text-center text-[13px] text-content-muted">Chưa có thông báo cảnh báo nào</p>
            )}
            {items.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => {
                  setOpen(false)
                  onOpenEvent(e)
                }}
                className="group flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-surface-subtle"
              >
                <span className="flex w-2.5 shrink-0 justify-center pt-1.5">
                  <span className={`h-2 w-2 ${e.read ? '' : 'rounded-full bg-brand-primary'}`} />
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`line-clamp-2 text-[13px] leading-[1.4] ${
                      e.read ? 'font-medium text-content-secondary' : 'font-semibold text-content-heading'
                    }`}
                  >
                    Cảnh báo '{EVENT_LABEL[e.type]}'{e.sop ? ` (${e.sop.drum})` : ''} tại {e.camera}
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px] text-content-muted">{e.area}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11.5px] tabular-nums text-content-muted">
                    <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span>
                      {time(e.startedAt)} {date(e.startedAt)} ({timeAgo(e.startedAt)})
                    </span>
                  </div>
                </div>
                <span className="shrink-0 pt-0.5 text-content-muted transition-colors group-hover:text-brand-primary">
                  <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
                </span>
              </button>
            ))}
          </div>
          <div className="border-t border-line-muted bg-surface-subtle/60 px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onViewAll()
              }}
              className="cursor-pointer text-[12.5px] font-semibold text-brand-primary hover:text-brand-primary-hover"
            >
              Xem tất cả tại trang Cảnh báo & Sự kiện →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
