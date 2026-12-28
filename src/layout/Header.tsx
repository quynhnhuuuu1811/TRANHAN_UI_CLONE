import { LogOut, Menu, Plus, RefreshCw, UserCheck, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { minutes } from '../lib/format'
import { PAGE_TITLE, type Page } from './nav'

export type GridSize = 2 | 4 | 6
export interface Recording {
  channel: number
  endsAt: number
}

interface Props {
  page: Page
  username: string
  grid: GridSize
  recording: Recording | null
  bell: ReactNode
  onGrid: (grid: GridSize) => void
  onRefresh: () => void
  onAddCamera: () => void
  onOpenMenu: () => void
  onLogout: () => void
}

function RecordingPill({ recording }: { recording: Recording }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <span
      role="status"
      className="hidden items-center gap-2 rounded-pill border border-status-alert/30 bg-status-alert/10 px-3 py-1 text-[12px] font-medium tabular-nums text-status-alert md:inline-flex"
    >
      <span className="h-2 w-2 animate-pulse rounded-full bg-status-alert" />
      <span>
        Đang ghi CH {recording.channel} · còn {minutes(Math.max(0, (recording.endsAt - now) / 1000))}
      </span>
    </span>
  )
}

export function Header(props: Props) {
  const { page, username, grid, recording, bell, onGrid, onRefresh, onAddCamera, onOpenMenu, onLogout } = props
  const [sound, setSound] = useState(true)
  const SoundIcon = sound ? Volume2 : VolumeX

  return (
    <header className="sticky top-0 z-30 h-[52px] w-full max-w-full shrink-0 border-b border-line bg-surface-card/95 backdrop-blur-md">
      <div className="flex h-full w-full items-center justify-between gap-1.5 px-2.5 sm:gap-2.5 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Mở menu điều hướng"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-card text-content-secondary hover:bg-surface-subtle hover:text-content-heading lg:hidden"
          >
            <Menu className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
          <h1 className="truncate text-[14px] font-semibold tracking-tight text-content-heading sm:text-[15px]">
            {PAGE_TITLE[page]}
          </h1>
          <span
            role="status"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-pill border border-line bg-surface-subtle px-1.5 py-1 text-[12px] font-medium text-content-secondary sm:gap-2 sm:px-2.5"
          >
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-status-present" />
            <span className="hidden max-w-[180px] truncate sm:inline">Trần Hân Industry</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {recording && <RecordingPill recording={recording} />}
          {page === 'live' && (
            <div className="hidden items-center gap-2 sm:flex">
              <div className="segmented-track" role="tablist" aria-label="Bố cục lưới camera">
                {([2, 4, 6] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    role="tab"
                    aria-selected={grid === size}
                    onClick={() => onGrid(size)}
                    className={`segmented-tab min-w-[32px] ${grid === size ? 'segmented-tab-active' : ''}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <button type="button" className="btn-subtle" title="Kết nối lại toàn bộ camera" onClick={onRefresh}>
                <RefreshCw className="h-4 w-4" strokeWidth={1.5} />
                <span className="hidden xl:inline">Làm mới</span>
              </button>
              <button type="button" className="btn-primary" title="Thêm camera" onClick={onAddCamera}>
                <Plus className="h-4 w-4" strokeWidth={1.75} />
                <span className="hidden xl:inline">Thêm camera</span>
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSound((v) => !v)}
            title={`Âm báo cảnh báo: ${sound ? 'Đang bật (bấm để tắt)' : 'Đang tắt (bấm để bật)'}`}
            aria-label={`Âm báo cảnh báo đang ${sound ? 'bật, bấm để tắt' : 'tắt, bấm để bật'}`}
            className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-card transition-colors duration-150 hover:border-line-strong hover:bg-surface-subtle ${
              sound ? 'text-brand-primary' : 'text-content-muted'
            }`}
          >
            <SoundIcon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
          {bell}
          <div className="flex shrink-0 items-center gap-1.5 border-l border-line pl-1.5">
            <span className="hidden items-center gap-1.5 rounded-pill border border-line bg-surface-subtle px-2.5 py-1 text-[12px] font-medium text-content-secondary md:inline-flex">
              <UserCheck className="h-3.5 w-3.5 text-brand-primary" strokeWidth={1.75} />
              <span>{username} · Quản trị</span>
            </span>
            <button type="button" className="icon-btn" title="Đăng xuất" aria-label="Đăng xuất" onClick={onLogout}>
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
