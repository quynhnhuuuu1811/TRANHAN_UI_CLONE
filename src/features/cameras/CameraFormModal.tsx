import { Copy, Trash2, Upload, X } from 'lucide-react'
import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { Select } from '../../components/Select'
import { useDialog } from '../../components/useDialog'
import type { Camera, Point } from '../../data/cameras'

const LABEL = 'mb-1.5 block text-[12px] font-medium text-content-secondary'
const PAIR = 'grid grid-cols-1 gap-3.5 sm:grid-cols-2'

function Field({ label, className = '', ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className={LABEL}>{label}</span>
      <input className={`form-input ${className}`} {...input} />
    </label>
  )
}

function parseZone(text: string): Point[] | null {
  try {
    const data: unknown = JSON.parse(text)
    const valid =
      Array.isArray(data) &&
      data.length >= 3 &&
      data.every((p) => [p?.x, p?.y].every((n) => typeof n === 'number' && n >= 0 && n <= 1))
    return valid ? (data as Point[]).map(({ x, y }) => ({ x, y })) : null
  } catch {
    return null
  }
}

interface Props {
  camera: Camera | null
  onClose: () => void
  onSave: (camera: Camera) => void
  onDelete: (camera: Camera) => void
  onNotify: (message: string) => void
}

export function CameraFormModal({ camera, onClose, onSave, onDelete, onNotify }: Props) {
  const [mode, setMode] = useState('mjpeg')
  const [subtype, setSubtype] = useState('0')
  const [source, setSource] = useState('nvr_mjpeg')
  const [zoneText, setZoneText] = useState(camera?.zone.length ? JSON.stringify(camera.zone) : '')
  const [zoneError, setZoneError] = useState(false)
  const ref = useDialog<HTMLDivElement>(onClose)
  const rtsp = camera ? `rtsp://demo.local:8554/${camera.id}` : ''

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const channel = Number(form.get('channel'))
    const name = String(form.get('name')).trim()
    const note = String(form.get('note'))
    onSave(
      camera
        ? { ...camera, channel, name, note }
        : {
            id: `cam-${Date.now()}`,
            channel,
            name,
            note,
            area: 'Khu Tăng trọng',
            zone: [],
            drums: [],
            persons: [],
            recording: false,
            alerting: false,
            modules: { absence: true, phone: false, ppe: false, sop: false },
            alertSeconds: 0,
            alertCount: 0,
            latency: 38,
          },
    )
    onNotify(camera ? `Đã cập nhật ${name}` : `Đã thêm ${name}`)
    onClose()
  }

  const importZone = () => {
    const zone = parseZone(zoneText)
    setZoneError(!zone)
    if (!zone || !camera) return
    onSave({ ...camera, zone })
    onNotify(`Đã import vùng giám sát cho ${camera.name}`)
    onClose()
  }

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cam-modal-title"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 outline-none backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-card border border-line bg-surface-card shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line-muted px-6 py-4">
          <h2 id="cam-modal-title" className="truncate text-[18px] font-semibold text-content-heading">
            {camera ? `Cài đặt · ${camera.name}` : 'Thêm camera'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            title="Đóng hộp thoại"
            aria-label="Đóng hộp thoại"
            onClick={onClose}
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4 overflow-y-auto p-6">
          <div className={PAIR}>
            <Field
              label="Kênh NVR (1–128)"
              name="channel"
              type="number"
              min={1}
              max={128}
              required
              placeholder="16"
              defaultValue={camera?.channel}
              className="tabular-nums"
            />
            <Field
              label="Tên hiển thị"
              name="name"
              required
              pattern=".*\S.*"
              maxLength={120}
              placeholder="Tăng trọng 1"
              defaultValue={camera?.name}
            />
          </div>
          <Field
            label="Tên vùng trên HUD"
            maxLength={120}
            placeholder="Ví dụ: Vùng máy trộn (mặc định dùng tên camera)"
            defaultValue={camera?.name}
          />
          <Field
            label="Ghi chú / Bài toán"
            name="note"
            maxLength={240}
            placeholder="Ví dụ: Khu vực máy tăng trọng 1"
            defaultValue={camera?.note}
          />
          <div className={PAIR}>
            <div>
              <label htmlFor="cam-form-mode" className={LABEL}>
                Chế độ phát
              </label>
              <Select
                id="cam-form-mode"
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'mjpeg', label: 'MJPEG trực tiếp' },
                  { value: 'snapshot', label: 'Snapshot định kỳ (1.5s)' },
                ]}
              />
            </div>
            <div>
              <label htmlFor="cam-form-subtype" className={LABEL}>
                Luồng NVR
              </label>
              <Select
                id="cam-form-subtype"
                value={subtype}
                onChange={setSubtype}
                options={[
                  { value: '0', label: 'Luồng chính (Main-stream)' },
                  { value: '1', label: 'Luồng phụ (Sub-stream)' },
                ]}
              />
            </div>
          </div>
          <div className="space-y-3 rounded-md border border-line-muted bg-surface-subtle/60 p-3">
            <div>
              <label htmlFor="cam-form-source-type" className={LABEL}>
                Nguồn đầu vào (source_type)
              </label>
              <Select
                id="cam-form-source-type"
                value={source}
                onChange={setSource}
                options={[
                  { value: 'nvr_mjpeg', label: 'NVR Hikvision (mặc định)' },
                  { value: 'rtsp', label: 'Camera IP / RTSP trực tiếp' },
                  { value: 'video_file', label: 'File video kiểm thử (.mp4)' },
                ]}
              />
            </div>
            {camera && (
              <div>
                <span className={LABEL}>URL RTSP chuẩn hóa đầu ra</span>
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    aria-label="URL RTSP chuẩn hóa đầu ra"
                    value={rtsp}
                    className="form-input font-mono text-[12px] text-content-secondary"
                  />
                  <button
                    type="button"
                    title="Sao chép URL RTSP đầu ra"
                    onClick={() =>
                      navigator.clipboard.writeText(rtsp).then(
                        () => onNotify('Đã chép URL RTSP'),
                        () => onNotify('Không thể sao chép'),
                      )
                    }
                    className="btn-subtle !min-h-[36px] shrink-0 !px-2.5"
                  >
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span className="text-[12px]">Copy</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className={PAIR}>
            <Field
              label="Ngưỡng chuyển Vàng (giây, 300s = 5p)"
              type="number"
              min={1}
              max={7200}
              defaultValue={300}
              className="tabular-nums"
            />
            <Field
              label="Ngưỡng cảnh báo Đỏ (giây, 900s = 15p)"
              type="number"
              min={1}
              max={7200}
              defaultValue={900}
              className="tabular-nums"
            />
          </div>
          <div className={PAIR}>
            <Field
              label="Trễ rời vùng (giây)"
              type="number"
              step={0.5}
              min={0}
              max={120}
              defaultValue={5}
              className="tabular-nums"
            />
            <Field
              label="Thời gian xác nhận quay lại vùng (giây)"
              type="number"
              step={0.5}
              min={0}
              max={120}
              defaultValue={5}
              className="tabular-nums"
            />
          </div>
          <label className="flex cursor-pointer select-none items-center gap-2.5 pt-1">
            <input type="checkbox" defaultChecked className="atin-checkbox" />
            <span className="text-[13px] font-medium text-content-primary">
              Bật kiểm tra bắt buộc đầu ca (06:00–06:15 & 18:00–18:15)
            </span>
          </label>
          {camera && (
            <div className="space-y-2.5 border-t border-line-muted pt-3">
              <label className="block">
                <span className={LABEL}>Zone JSON (tọa độ chuẩn hóa 0–1)</span>
                <textarea
                  rows={3}
                  value={zoneText}
                  onChange={(e) => {
                    setZoneText(e.target.value)
                    setZoneError(false)
                  }}
                  aria-invalid={zoneError}
                  placeholder={'[{"x":0.1,"y":0.35},...]'}
                  className={`w-full rounded-md border bg-surface-subtle p-3 font-mono text-[13px] text-content-heading focus:border-brand-primary focus:bg-surface-card focus:outline-none ${zoneError ? 'border-status-alert' : 'border-line'}`}
                />
              </label>
              {zoneError && (
                <p role="alert" className="text-[12px] text-status-alert">
                  Zone JSON không hợp lệ: cần ít nhất 3 điểm, x và y từ 0 đến 1.
                </p>
              )}
              <button type="button" className="btn-subtle w-full" onClick={importZone}>
                <Upload className="h-4 w-4" strokeWidth={1.75} />
                <span>Import tọa độ Zone</span>
              </button>
            </div>
          )}
          <div className="flex items-center gap-2 border-t border-line-muted pt-4">
            {camera && (
              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  if (!window.confirm(`Xóa camera ${camera.name}?`)) return
                  onDelete(camera)
                  onClose()
                }}
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                <span>Xóa camera</span>
              </button>
            )}
            <div className="flex-1" />
            <button type="button" className="btn-subtle" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn-primary">
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
