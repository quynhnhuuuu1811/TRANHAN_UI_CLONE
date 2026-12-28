import { ChevronsLeft, ChevronsRight, ClipboardCheck, GitBranch, X } from 'lucide-react'
import { NAV_GROUPS, PAGE_TITLE, type Page } from './nav'

const VERSION = 'v0.19.4'

interface Props {
  page: Page
  pending: number
  collapsed: boolean
  onNavigate: (page: Page) => void
  onToggleCollapsed: () => void
  onOpenTasks: () => void
  /** Có giá trị khi hiển thị dạng ngăn kéo trên mobile. */
  onClose?: () => void
}

export function Sidebar({ page, pending, collapsed, onNavigate, onToggleCollapsed, onOpenTasks, onClose }: Props) {
  const pendingText = `${pending} sự kiện chưa xác nhận trong 2 ca gần nhất`

  return (
    <div className="flex h-full flex-col bg-surface-card">
      <div
        className={`flex h-[52px] shrink-0 items-center justify-between gap-2 border-b border-line ${collapsed ? 'px-2' : 'px-3'}`}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapsed}
            title="Mở rộng thanh điều hướng"
            aria-label="Mở rộng thanh điều hướng"
            className="mx-auto inline-flex h-9 w-11 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-card transition-colors hover:bg-surface-subtle"
          >
            <img alt="ATIN" src={`${import.meta.env.BASE_URL}ATIN-Logo.png`} className="atin-logo-crop h-auto w-9 select-none" />
          </button>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-2">
              <img alt="ATIN" src={`${import.meta.env.BASE_URL}ATIN-Logo.png`} className="atin-logo-crop h-6 w-auto shrink-0 select-none" />
              <span className="truncate text-[13.5px] font-semibold tracking-tight text-content-heading">
                ATIN Smart Factory
              </span>
            </div>
            <button
              type="button"
              onClick={onClose ?? onToggleCollapsed}
              title={onClose ? undefined : 'Thu gọn thanh điều hướng'}
              aria-label={onClose ? 'Đóng menu điều hướng' : 'Thu gọn thanh điều hướng'}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line text-content-secondary hover:bg-surface-subtle"
            >
              {onClose ? (
                <X className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <ChevronsLeft className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </>
        )}
      </div>

      <nav aria-label="Điều hướng chính" className="flex-1 space-y-4 overflow-y-auto px-2 py-2">
        {NAV_GROUPS.map((group, index) => (
          <div key={group.title}>
            {!collapsed && (
              <div
                className={`px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-content-muted ${index === 0 ? 'pt-2' : 'pt-1'}`}
              >
                {group.title}
              </div>
            )}
            <div className="space-y-1">
              {group.items.map(({ page: target, icon: Icon }) => {
                const showBadge = target === 'events' && pending > 0
                const label = PAGE_TITLE[target]
                return (
                  <button
                    key={target}
                    type="button"
                    onClick={() => onNavigate(target)}
                    aria-current={page === target ? 'page' : undefined}
                    title={
                      collapsed
                        ? showBadge
                          ? `${label} — ${pendingText}`
                          : label
                        : showBadge
                          ? pendingText
                          : undefined
                    }
                    className={`relative flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-md transition-colors duration-150 ${
                      collapsed ? 'justify-center px-2' : 'px-3'
                    } ${
                      page === target
                        ? "bg-brand-primary/[0.07] font-semibold text-brand-primary before:absolute before:bottom-1.5 before:left-0 before:top-1.5 before:w-[3.5px] before:rounded-r-full before:bg-brand-primary before:content-['']"
                        : 'font-medium text-content-primary hover:bg-surface-subtle hover:text-content-heading'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
                    {!collapsed && <span className="flex-1 truncate text-left text-[13.5px]">{label}</span>}
                    {showBadge &&
                      (collapsed ? (
                        <span
                          aria-label={pendingText}
                          className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-status-empty"
                        />
                      ) : (
                        <span
                          aria-label={pendingText}
                          className="rounded-pill bg-status-empty/15 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-amber-700"
                        >
                          {pending}
                        </span>
                      ))}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-auto space-y-1.5 border-t border-line p-2.5">
        <button
          type="button"
          onClick={onOpenTasks}
          title={collapsed ? 'Bài toán AI' : undefined}
          className={`flex min-h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-md text-content-secondary transition-colors hover:bg-surface-subtle hover:text-content-heading ${
            collapsed ? 'justify-center px-2' : 'px-3'
          }`}
        >
          <ClipboardCheck className="h-[18px] w-[18px] shrink-0 text-brand-primary" strokeWidth={1.75} />
          {!collapsed && <span className="truncate text-[13px] font-medium">Bài toán AI</span>}
        </button>
        {collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapsed}
            title={`Phiên bản ${VERSION} — Mở rộng`}
            aria-label="Mở rộng thanh điều hướng"
            className="inline-flex h-8 w-full cursor-pointer items-center justify-center rounded-md border border-line bg-surface-subtle text-content-muted hover:text-content-heading"
          >
            <ChevronsRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        ) : (
          <div className="px-1">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-subtle px-2.5 py-1 text-[11px] font-medium tabular-nums text-content-muted">
              <GitBranch className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{VERSION}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
