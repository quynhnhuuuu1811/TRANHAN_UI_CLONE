import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CameraFeed } from '../../components/CameraFeed'
import { useDialog } from '../../components/useDialog'
import type { Camera } from '../../data/cameras'
import type { Recording } from '../../layout/Header'
import { minutes } from '../../lib/format'
import { Hud } from './Hud'
import { Overlay } from './Overlay'

const PRESETS = [5, 10, 20]

interface Props {
  camera: Camera
  recording: Recording | null
  onRecord: (minutes: number) => void
  onStop: () => void
  onClose: () => void
}

export function FullscreenView({ camera, recording, onRecord, onStop, onClose }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [hours, setHours] = useState('0')
  const [mins, setMins] = useState('15')
  const [now, setNow] = useState(Date.now)
  const ref = useDialog<HTMLDivElement>(onClose)
  const total = Number(hours) * 60 + Number(mins)
  const valid = total >= 1 && total <= 1440

  useEffect(() => {
    if (!recording) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [recording])

  const start = (value: number) => {
    setNow(Date.now())
    setMenuOpen(false)
    onRecord(value)
  }

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Xem toàn màn hình ${camera.name}`}
      className="fixed inset-0 z-50 flex h-screen w-screen select-none items-center justify-center bg-black outline-none"
    >
      <div className="relative h-[min(100vh,calc(100vw*9/16))] w-[min(100vw,calc(100vh*16/9))] overflow-hidden bg-black">
        <CameraFeed channel={camera.channel} className="absolute inset-0 h-full w-full" />
        <Hud camera={camera} />
        <Overlay camera={camera} />
        <div className="absolute right-3 top-3 z-30 flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              title={recording ? 'Dừng ghi hình' : 'Ghi hình video MP4'}
              onClick={() => (recording ? onStop() : setMenuOpen((v) => !v))}
              className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[13px] font-medium text-white transition-colors ${
                recording
                  ? 'bg-status-alert shadow-[0_6px_18px_-4px_rgba(239,68,68,0.55)] hover:bg-red-600'
                  : 'border border-white/15 bg-black/50 hover:bg-black/80'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${recording ? 'animate-pulse bg-white' : 'bg-status-alert'}`} />
              <span className="tabular-nums">
                {recording ? `Dừng · ${minutes(Math.max(0, (recording.endsAt - now) / 1000))}` : 'Record'}
              </span>
            </button>
            {menuOpen && !recording && (
              <div
                role="menu"
                aria-label="Chọn thời gian ghi hình"
                className="absolute right-0 z-40 mt-1.5 w-52 rounded-lg border border-line bg-surface-card py-1 shadow-xl"
              >
                {PRESETS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="menuitem"
                    onClick={() => start(value)}
                    className="w-full cursor-pointer px-3.5 py-2 text-left text-[13px] font-medium text-content-primary transition-colors hover:bg-surface-subtle hover:text-content-heading"
                  >
                    {value} phút
                  </button>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (valid) start(total)
                  }}
                  className="mt-1 space-y-2 border-t border-line px-3.5 pb-2 pt-2.5"
                >
                  <div className="flex items-center gap-1.5 text-[12px] text-content-secondary">
                    <input
                      type="number"
                      min={0}
                      max={24}
                      value={hours}
                      onChange={(e) => setHours(e.target.value)}
                      aria-label="Số giờ ghi hình"
                      className="form-input !h-8 !px-2 !text-[13px] tabular-nums"
                    />
                    <span>giờ</span>
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={mins}
                      onChange={(e) => setMins(e.target.value)}
                      aria-label="Số phút ghi hình"
                      className="form-input !h-8 !px-2 !text-[13px] tabular-nums"
                    />
                    <span>phút</span>
                  </div>
                  <p className="text-[11.5px] leading-snug text-content-muted">
                    {!valid
                      ? 'Từ 1 phút tới 24 giờ'
                      : total > 60
                        ? 'Ghi ngầm, mỗi giờ một file'
                        : 'Trên 1 giờ sẽ ghi ngầm'}
                  </p>
                  <button type="submit" disabled={!valid} className="btn-primary !min-h-[32px] w-full !text-[12.5px]">
                    Bắt đầu ghi
                  </button>
                </form>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Thoát toàn màn hình (Esc)"
            aria-label="Thoát toàn màn hình"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white transition-colors hover:bg-black/80"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  )
}
