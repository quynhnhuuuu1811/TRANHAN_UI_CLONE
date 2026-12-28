import { Download, Maximize2, Pentagon, RotateCcw, Settings, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CameraFeed } from '../../components/CameraFeed'
import type { Camera, Point } from '../../data/cameras'
import { downloadFrame } from '../../lib/downloadFrame'
import { Hud, StreamStatus } from './Hud'
import { Overlay } from './Overlay'

interface Props {
  camera: Camera
  isFullscreen: boolean
  onFullscreen: () => void
  onEdit: () => void
  onSave: (camera: Camera) => void
  onNotify: (message: string) => void
}

const SMALL = '!min-h-[28px] !px-2.5 !text-[12px]'

export function CameraTile({ camera, isFullscreen, onFullscreen, onEdit, onSave, onNotify }: Props) {
  const [draft, setDraft] = useState<Point[] | null>(null)
  const videoRef = useRef<HTMLDivElement>(null)
  const drawing = draft !== null
  const undo = () => setDraft((points) => points && points.slice(0, -1))

  useEffect(() => {
    if (!drawing) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        undo()
      } else if (e.key === 'Escape') setDraft(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawing])

  const saveZone = (zone: Point[], message: string) => {
    onSave({ ...camera, zone })
    setDraft(null)
    onNotify(message)
  }

  const downloadSnapshot = () => {
    const svg = videoRef.current?.querySelector('svg')
    if (svg) void downloadFrame(svg, `${camera.id}-snapshot.jpg`)
  }

  const actions = [
    { icon: Maximize2, label: `Phóng to ${camera.name}`, onClick: onFullscreen },
    {
      icon: Pentagon,
      label: `Vẽ vùng giám sát ${camera.name}`,
      onClick: () => setDraft(drawing ? null : camera.zone),
      active: drawing,
    },
    { icon: Download, label: `Tải ảnh snapshot ${camera.name}`, onClick: downloadSnapshot },
    { icon: Settings, label: `Cài đặt ${camera.name}`, onClick: onEdit },
  ]

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-lg border bg-surface-card shadow-sm transition-shadow duration-200 hover:shadow-card ${
        camera.alerting ? 'border-status-alert/80' : 'border-line'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-line/80 bg-surface-card px-2.5 py-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate-vi text-[12.5px] font-semibold text-content-heading" title={camera.name}>
            {camera.name}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {actions.map(({ icon: Icon, label, onClick, active }) => (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              onClick={onClick}
              className={`icon-btn !h-7 !w-7 ${active ? '!border-brand-primary !bg-brand-primary !text-white' : ''}`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          ))}
        </div>
      </div>

      {draft && (
        <div className="flex flex-col gap-1.5 border-b border-line bg-surface-subtle px-2.5 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-0.5 rounded-md border border-line bg-surface-card p-0.5 shadow-control">
              <span className="inline-flex min-h-[26px] select-none items-center justify-center rounded-sm bg-brand-primary px-2.5 py-1 text-[11.5px] font-semibold text-content-on-brand shadow-sm">
                Vùng vắng mặt
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" className={`btn-subtle ${SMALL}`} disabled={!draft.length} onClick={undo}>
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} /> Hoàn tác
              </button>
              <button
                type="button"
                className={`btn-danger ${SMALL}`}
                onClick={() => saveZone([], `Đã xóa vùng giám sát của ${camera.name}`)}
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} /> Xóa vùng
              </button>
              <button
                type="button"
                className={`btn-primary ${SMALL}`}
                disabled={draft.length < 3}
                onClick={() => saveZone(draft, `Đã lưu vùng giám sát cho ${camera.name}`)}
              >
                Lưu vùng
              </button>
              <button type="button" className={`btn-subtle ${SMALL}`} onClick={() => setDraft(null)}>
                Hủy
              </button>
            </div>
          </div>
          <span className="text-[11px] font-medium text-content-secondary">
            Click lên khung hình để chọn đỉnh vùng ({draft.length} điểm · Ctrl+Z hoàn tác)
          </span>
        </div>
      )}

      <div
        ref={videoRef}
        className={`relative aspect-video w-full overflow-hidden bg-surface-video transition-shadow duration-200 ${
          camera.alerting ? 'viewport-alert-ring' : ''
        }`}
      >
        {isFullscreen ? (
          <div className="absolute inset-0 flex items-center justify-center text-[13px] text-white/70">
            Đang phóng to
          </div>
        ) : (
          <>
            <CameraFeed channel={camera.channel} className="absolute inset-0 h-full w-full select-none" />
            {!draft && <Hud camera={camera} />}
            <Overlay camera={camera} draft={draft} onAddPoint={(p) => setDraft((points) => points && [...points, p])} />
          </>
        )}
        {!draft && <StreamStatus camera={camera} />}
      </div>
    </article>
  )
}
