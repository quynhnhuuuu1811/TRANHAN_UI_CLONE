import {
  ClipboardCheck,
  Cpu,
  HardHat,
  MapPin,
  PenLine,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useState } from 'react'
import { CameraFeed } from '../../components/CameraFeed'
import { Select } from '../../components/Select'
import { areaOptions, type Camera } from '../../data/cameras'
import { RulesModal } from './RulesModal'

const PILL = 'inline-flex items-center gap-1 whitespace-nowrap rounded-pill px-2 py-0.5'
const ICON_BTN =
  'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-line text-content-secondary'

interface Props {
  cameras: Camera[]
  onAdd: () => void
  onEdit: (camera: Camera) => void
  onDelete: (camera: Camera) => void
  onSave: (camera: Camera) => void
  onNotify: (message: string) => void
}

export function CamerasPage({ cameras, onAdd, onEdit, onDelete, onSave, onNotify }: Props) {
  const [query, setQuery] = useState('')
  const [area, setArea] = useState('')
  const [status, setStatus] = useState('')
  const [watch, setWatch] = useState(true)
  const [rulesId, setRulesId] = useState<string | null>(null)
  const rulesCamera = cameras.find((c) => c.id === rulesId)
  const q = query.trim().toLowerCase()
  const rows = cameras.filter(
    (c) =>
      (!q || `${c.name} ${c.id} ch ${c.channel} ${c.area}`.toLowerCase().includes(q)) &&
      (!area || c.area === area) &&
      status !== 'disabled',
  )

  return (
    <section aria-label="Quản lý Camera và AI" className="w-full min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-card p-3 sm:p-4">
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:min-w-[220px] sm:flex-1">
          <div className="relative w-full sm:min-w-[200px] sm:max-w-md sm:flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Tìm camera"
              placeholder="Tìm tên camera, kênh CH, khu vực..."
              className="form-input h-9 pl-9 text-[13px]"
            />
          </div>
          <div className="w-full sm:w-[176px]">
            <Select
              label="Lọc theo khu vực"
              options={areaOptions}
              value={area}
              onChange={setArea}
              className="h-9 text-[13px]"
            />
          </div>
          <div className="w-full sm:w-[160px]">
            <Select
              label="Lọc theo trạng thái"
              value={status}
              onChange={setStatus}
              className="h-9 text-[13px]"
              options={[
                { value: '', label: 'Tất cả trạng thái' },
                { value: 'enabled', label: 'Đang bật' },
                { value: 'disabled', label: 'Đã tắt' },
              ]}
            />
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <button type="button" className="btn-subtle px-3" onClick={() => onNotify('Đã làm mới danh sách camera')}>
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
            <span>Làm mới</span>
          </button>
          <button type="button" className="btn-primary" onClick={onAdd}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>Thêm camera</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-card px-4 py-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
              watch
                ? 'border-status-present/30 bg-status-present/15 text-emerald-700'
                : 'border-line bg-surface-subtle text-content-muted'
            }`}
          >
            {watch ? (
              <Wifi className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <WifiOff className="h-4 w-4" strokeWidth={1.75} />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13.5px] font-semibold text-content-heading">
                Giám sát mất kết nối nguồn camera (Trần Hân)
              </span>
              <span
                className={`inline-flex items-center rounded-pill px-2 py-0.5 text-[11px] font-semibold ${
                  watch ? 'bg-status-present/15 text-emerald-700' : 'bg-surface-subtle text-content-muted'
                }`}
              >
                {watch ? 'ĐANG BẬT' : 'ĐÃ TẮT'}
              </span>
            </div>
            <p className="mt-0.5 text-[12px] leading-snug text-content-muted">
              Phát hiện và tạo cảnh báo trên Web / Zalo khi mất kết nối nguồn NVR/RTSP toàn nhà máy hoặc từng camera.
              Tắt tạm thời khi bảo trì hoặc mất điện — hệ thống vẫn tự động kết nối lại luồng camera khi có điện.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={watch}
          aria-label="Bật hoặc tắt giám sát mất kết nối nguồn camera"
          onClick={() => {
            setWatch(!watch)
            onNotify(
              watch
                ? 'Đã tắt giám sát mất kết nối nguồn camera'
                : 'Đã bật giám sát & cảnh báo mất kết nối nguồn camera',
            )
          }}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
            watch ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300 bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${watch ? 'translate-x-6' : 'translate-x-1'}`}
          />
        </button>
      </div>

      <div className="w-full min-w-0 overflow-hidden rounded-lg border border-line bg-surface-card">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-content-muted">
                <th className="px-4 py-3">Tên camera & ảnh</th>
                <th className="px-3 py-3">Mã / Kênh NVR</th>
                <th className="px-3 py-3">Khu vực / Dãy cối</th>
                <th className="px-3 py-3">Trạng thái</th>
                <th className="px-3 py-3">Module AI</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13px]">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-content-muted">
                    Không có camera nào khớp bộ lọc
                  </td>
                </tr>
              )}
              {rows.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-surface-subtle/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-[42px] w-[72px] shrink-0 overflow-hidden rounded border border-line bg-surface-subtle">
                        <CameraFeed channel={c.channel} className="h-full w-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-content-heading">{c.name}</div>
                        <div className="mt-0.5 text-[11.5px]">
                          {c.zone.length ? (
                            <span className="font-medium text-emerald-700">Đã vẽ vùng ({c.zone.length} điểm)</span>
                          ) : (
                            <span className="font-medium text-amber-700">Chưa vẽ vùng</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span className="inline-flex items-center rounded border border-line bg-surface-subtle px-2 py-0.5 font-mono text-[12px] text-content-primary">
                      ch{c.channel} · CH {c.channel}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span className="inline-flex items-center gap-1.5 text-content-secondary">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-content-muted" strokeWidth={1.75} />
                      <span>{c.area}</span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <div className="flex flex-col items-start gap-1">
                      <span
                        className={`${PILL} !gap-1.5 bg-status-present/15 text-[11.5px] font-semibold text-emerald-700`}
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                        ONLINE
                      </span>
                      {c.recording && (
                        <span className={`${PILL} bg-status-alert/10 text-[11px] font-medium text-status-alert`}>
                          ● Đang ghi
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <button
                      type="button"
                      onClick={() => setRulesId(c.id)}
                      className="group inline-flex cursor-pointer flex-col items-start gap-1"
                    >
                      <span
                        className={`${PILL} bg-brand-primary/10 text-[11.5px] font-semibold text-brand-primary group-hover:bg-brand-primary/15`}
                      >
                        {Object.values(c.modules).filter(Boolean).length} Active
                      </span>
                      {c.modules.phone && (
                        <span
                          className={`${PILL} border border-rose-500/20 bg-rose-500/10 text-[11px] font-medium text-rose-700`}
                        >
                          <Smartphone className="h-3 w-3" strokeWidth={1.75} />
                          <span>Điện thoại: Bật</span>
                        </span>
                      )}
                      {c.modules.ppe && (
                        <span
                          className={`${PILL} border border-orange-500/25 bg-orange-500/15 text-[11px] font-medium text-orange-700`}
                        >
                          <HardHat className="h-3 w-3" strokeWidth={1.75} />
                          <span>BHLĐ: Bật</span>
                        </span>
                      )}
                      {c.modules.sop && (
                        <span
                          className={`${PILL} border border-indigo-500/25 bg-indigo-500/15 text-[11px] font-medium text-indigo-700`}
                        >
                          <ClipboardCheck className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                          <span>SOP · {c.drums.length} cối</span>
                        </span>
                      )}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        title="Cấu hình Bài toán AI"
                        onClick={() => setRulesId(c.id)}
                        className="btn-subtle min-h-[32px] px-2.5 text-[12px]"
                      >
                        <Cpu className="h-3.5 w-3.5 text-brand-primary" strokeWidth={1.75} />
                        <span>Bài toán AI</span>
                      </button>
                      <button
                        type="button"
                        title="Sửa thông tin Camera"
                        aria-label={`Sửa ${c.name}`}
                        onClick={() => onEdit(c)}
                        className={`${ICON_BTN} hover:bg-surface-subtle`}
                      >
                        <PenLine className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        title="Xóa Camera"
                        aria-label={`Xóa ${c.name}`}
                        onClick={() => window.confirm(`Xóa camera ${c.name}?`) && onDelete(c)}
                        className={`${ICON_BTN} hover:bg-status-alert/10 hover:text-status-alert`}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {rulesCamera && (
        <RulesModal camera={rulesCamera} onClose={() => setRulesId(null)} onSave={onSave} onNotify={onNotify} />
      )}
    </section>
  )
}
