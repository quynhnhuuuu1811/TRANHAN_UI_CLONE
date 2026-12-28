import { ChevronLeft, ChevronRight, CircleCheck, CirclePlay, Download, Image, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { CameraFeed } from '../../components/CameraFeed'
import { useDialog } from '../../components/useDialog'
import { EVENT_LABEL, isDayShift, isSop, type EventType, type FactoryEvent } from '../../data/events'
import { dateTime, duration, time } from '../../lib/format'
import { downloadFrame } from '../../lib/downloadFrame'
import { EVENT_STYLE, EventIcon, StatusPills } from './shared'

const SOP_REASONS = [
  'Đã nhắc công nhân bổ sung đúng quy trình',
  'Đang xả/rửa cối theo thực tế sản xuất',
  'Nhận diện nhầm thao tác SOP',
  'Đã lập biên bản vi phạm quy trình',
]
const ABSENCE_REASONS = ['Nhân viên đã quay lại vị trí', 'Nghỉ giữa ca theo lịch', 'Đã lập biên bản nhắc nhở']
const REASONS: Record<EventType, string[]> = {
  phone: [
    'Cảnh báo thật — Đã nhắc nhở',
    'Thiết bị phục vụ công việc (QC / Tổ trưởng)',
    'Nhận diện nhầm vật thể',
    'Đã lập biên bản nhắc nhở',
  ],
  absence: ABSENCE_REASONS,
  shift: ABSENCE_REASONS,
  offline: ['Đã liên hệ phía Trần Hân kiểm tra', 'Sự cố mạng nội bộ nhà máy', 'Đã khôi phục kết nối'],
  ppe: ['Đã nhắc nhở nhân viên mặc đủ đồ bảo hộ', 'Nhận diện nhầm vật thể'],
  sop: SOP_REASONS,
  drum_stop: SOP_REASONS,
}

const NAV =
  'inline-flex h-7 w-7 items-center justify-center rounded border border-line bg-surface-card text-content-secondary disabled:cursor-not-allowed disabled:opacity-40'
const HEADING = 'text-[11px] font-semibold uppercase tracking-wider text-content-muted'

interface Props {
  event: FactoryEvent
  onClose: () => void
  onAcknowledge: (note: string) => void
}

export function EventDetailModal({ event: e, onClose, onAcknowledge }: Props) {
  const [tab, setTab] = useState<'image' | 'video'>('image')
  const [note, setNote] = useState('')
  const ref = useDialog<HTMLDivElement>(onClose)
  const frameRef = useRef<HTMLDivElement>(null)
  const end = new Date(e.startedAt.getTime() + e.durationSec * 1000)

  const details: [string, ReactNode, string?][] = [
    ['Camera:', e.camera, 'font-semibold text-content-heading'],
    ['Khu vực:', e.area],
    [
      'Loại cảnh báo:',
      <span
        className={`inline-flex items-center rounded border px-2 py-0.5 text-[12px] font-medium ${EVENT_STYLE[e.type].tag}`}
      >
        {EVENT_LABEL[e.type]}
      </span>,
    ],
    ...(e.sop
      ? ([
          ['Cối xoay:', e.sop.drum, 'font-medium text-content-heading'],
          ['Mẻ:', e.sop.batch],
          ['Bước / Trạng thái:', [e.sop.step, e.sop.state].filter(Boolean).join(' · ')],
          ['Chi tiết vi phạm:', `${e.sop.drum} · ${e.sop.detail}`, 'font-medium text-indigo-700'],
          ['Tiến độ mẻ:', e.sop.progress],
        ] as [string, ReactNode, string?][])
      : []),
    ['Ca trực:', isDayShift(e.startedAt) ? 'Ca sáng (06:00–18:00)' : 'Ca tối (18:00–06:00)'],
    ['Bắt đầu:', dateTime(e.startedAt), 'text-content-heading'],
    ['Kết thúc:', e.ongoing ? 'Đang diễn ra' : dateTime(end), 'text-content-heading'],
    ['Tổng thời lượng:', duration(e.durationSec), 'font-semibold text-content-heading'],
    ['Nhắc lại:', e.repeats ? `${e.repeats} lần` : isSop(e) ? 'Không nhắc lại' : 'Chưa nhắc lại'],
  ]

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      onMouseDown={(ev) => ev.target === ev.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/55 p-2 outline-none sm:p-5"
    >
      <div className="flex max-h-[94dvh] w-full max-w-[1160px] flex-col overflow-hidden rounded-lg border border-line bg-surface-card shadow-2xl sm:max-h-[92vh]">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line px-3.5 py-3 sm:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <EventIcon type={e.type} />
            <h2
              id="event-modal-title"
              className="truncate text-[14px] font-semibold text-content-heading sm:text-[15px]"
            >
              {EVENT_LABEL[e.type]} · {e.camera}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusPills event={e} size="modal" />
            </div>
            <button
              type="button"
              className="icon-btn shrink-0"
              aria-label="Đóng cửa sổ xem lại sự kiện"
              onClick={onClose}
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
          <div className="flex min-w-0 flex-col lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-muted bg-surface-subtle/60 px-3 py-2.5 sm:px-4">
              <div
                className="segmented-track w-full max-w-full sm:w-auto"
                role="tablist"
                aria-label="Chế độ xem bằng chứng"
              >
                {(
                  [
                    ['image', Image, 'Ảnh Snapshot HD'],
                    ['video', CirclePlay, isSop(e) ? 'Video bằng chứng' : 'Video Playback (20s)'],
                  ] as const
                ).map(([key, Icon, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={tab === key}
                    onClick={() => setTab(key)}
                    className={`segmented-tab flex-1 gap-1.5 whitespace-nowrap px-2 text-[11.5px] sm:flex-initial sm:px-3 sm:text-[12px] ${tab === key ? 'segmented-tab-active' : ''}`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              {tab === 'image' && (
                <button
                  type="button"
                  className="btn-subtle min-h-[32px] px-3 text-[12px]"
                  onClick={() => {
                    const svg = frameRef.current?.querySelector('svg')
                    if (svg) void downloadFrame(svg, `evt_${e.id}_snap.jpg`)
                  }}
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Tải ảnh JPG</span>
                </button>
              )}
            </div>
            <div
              ref={frameRef}
              className="relative flex aspect-video items-center justify-center overflow-hidden bg-surface-video"
            >
              <CameraFeed channel={e.camera === 'Tăng trọng 3' ? 18 : 21} className="h-full w-full" />
              {tab === 'video' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/55 text-white">
                  <CirclePlay className="h-12 w-12" strokeWidth={1.25} />
                  <span className="text-[13px]">Bản demo chưa có video bằng chứng</span>
                </div>
              )}
              {tab === 'image' && (
                <div className="absolute bottom-2.5 left-3 rounded bg-brand-ink/80 px-2.5 py-1 text-[11.5px] tabular-nums text-white">
                  Cảnh báo lần đầu · {dateTime(e.startedAt)}
                </div>
              )}
            </div>
            {tab === 'image' && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-muted bg-surface-subtle/50 px-4 py-2.5">
                <span className="text-[12.5px] font-medium tabular-nums text-content-secondary">
                  Hình ảnh cảnh báo lần đầu - {time(e.startedAt)}
                </span>
                <div role="navigation" aria-label="Chuyển đổi ảnh cảnh báo" className="inline-flex items-center gap-1">
                  <button type="button" disabled aria-label="Ảnh trước" className={NAV}>
                    <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                  <span
                    aria-current="page"
                    className="inline-flex h-7 min-w-[28px] items-center justify-center rounded bg-brand-primary px-1.5 text-[12px] font-medium text-white"
                  >
                    1
                  </span>
                  <button type="button" disabled aria-label="Ảnh tiếp theo" className={NAV}>
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex min-h-0 flex-col border-t border-line lg:col-span-4 lg:overflow-y-auto lg:border-l lg:border-t-0">
            <div className="space-y-2.5 border-b border-line-muted p-4">
              <h3 className={HEADING}>Thông tin sự kiện</h3>
              <dl className="grid grid-cols-[106px_1fr] gap-x-2 gap-y-2 text-[13px]">
                {details.map(([term, value, className = 'text-content-primary']) => (
                  <div key={term} className="contents">
                    <dt className="text-content-muted">{term}</dt>
                    <dd className={`tabular-nums ${className}`}>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <h3 className={HEADING}>Xác nhận xử lý sự kiện</h3>
              {e.ack ? (
                <div className="space-y-1 rounded-md border border-status-present/35 bg-status-present/10 px-3.5 py-2.5 text-[13px] text-emerald-900">
                  <p className="flex items-center gap-2 font-semibold">
                    <CircleCheck className="h-4 w-4" strokeWidth={1.75} /> Đã xác nhận bởi {e.ack.by}
                  </p>
                  {e.ack.note && <p>{e.ack.note}</p>}
                </div>
              ) : (
                <form
                  className="flex flex-1 flex-col gap-3"
                  onSubmit={(ev) => {
                    ev.preventDefault()
                    onAcknowledge(note.trim())
                  }}
                >
                  <div className="space-y-1.5">
                    <span className="text-[12px] font-medium text-content-secondary">Lý do chọn nhanh:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {REASONS[e.type].map((reason) => (
                        <button
                          key={reason}
                          type="button"
                          aria-pressed={note === reason}
                          onClick={() => setNote(reason)}
                          className={`cursor-pointer rounded-pill border px-2.5 py-1 text-[12px] transition-colors ${
                            note === reason
                              ? 'border-brand-primary bg-brand-primary/10 font-medium text-brand-primary'
                              : 'border-line bg-surface-subtle text-content-primary hover:border-brand-primary hover:bg-brand-primary/[0.06] hover:text-brand-primary'
                          }`}
                        >
                          {reason}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="ack-note-input" className="block text-[12px] font-medium text-content-secondary">
                      Ghi chú xử lý (tùy chọn):
                    </label>
                    <textarea
                      id="ack-note-input"
                      rows={3}
                      maxLength={500}
                      value={note}
                      onChange={(ev) => setNote(ev.target.value)}
                      placeholder="Nhập ghi chú xử lý sự kiện..."
                      className="form-input h-auto resize-none py-2 text-[13px]"
                    />
                  </div>
                  <button type="submit" className="btn-primary mt-auto w-full">
                    <CircleCheck className="h-4 w-4" strokeWidth={1.75} />
                    <span>Lưu xác nhận đã xử lý</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
