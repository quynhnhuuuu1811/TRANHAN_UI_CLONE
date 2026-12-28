import {
  Bell,
  BellOff,
  ChevronDown,
  ClipboardCheck,
  Cpu,
  HardHat,
  Pentagon,
  RotateCcw,
  RotateCw,
  Save,
  SlidersHorizontal,
  Smartphone,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Select } from '../../components/Select'
import { Switch } from '../../components/Switch'
import { useDialog } from '../../components/useDialog'
import type { Camera } from '../../data/cameras'
import * as F from './ruleFields'
import type { NumberField } from './ruleFields'

const OFF_TEXT: Record<Module, string> = {
  absence: 'Quy tắc đang tắt — ẩn vùng vắng mặt trên Live View & ngừng cảnh báo vắng mặt.',
  phone: 'Quy tắc đang tắt — AI không phát hiện điện thoại và không gửi cảnh báo sử dụng ĐT.',
  ppe: 'Quy tắc đang tắt — AI không phân tích đồ bảo hộ và không hiển thị nhãn/khung BHLĐ trên Live View.',
  sop: 'Quy tắc đang tắt — AI ngừng cả mô hình SOP và cảm biến xoay cối, đồng thời ẩn vùng Cối & HUD SOP trên Live View.',
}

type Module = keyof Camera['modules']

const ALL_FIELDS = [
  F.ABSENCE_MAIN,
  F.ABSENCE_EXTRA,
  F.PHONE_MAIN,
  F.PHONE_ADVANCED,
  F.PPE_MAIN,
  F.PPE_ADVANCED,
  F.SOP_MAIN,
  F.SOP_STEPS_ADVANCED,
  F.SOP_ROTATION_ADVANCED,
  F.SOP_MOTION_ADVANCED,
  F.DRUM_STOP,
].flat()
const DEFAULT_VALUES = Object.fromEntries(ALL_FIELDS.map((f) => [f.id, String(f.value)]))
const PARTS = ['Mũ', 'Áo', 'Quần', 'Ủng/Giày']
const STEPS = ['SẴN SÀNG', 'B1: ĐANG NẠP', 'B2: CHỜ THÊM THUỐC', 'B2: XONG / CHỜ RA CÁ', 'B3: RA CÁ', 'B4: CHỜ RỬA CỐI']
const BOX = 'rounded-lg border border-line bg-surface-subtle/60 px-3.5 py-2.5'

const ADV_TITLE = 'text-[11.5px] font-semibold uppercase tracking-wide text-content-heading'

function AdvancedPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-lg border border-line bg-surface-subtle/50 p-4">
      <p className={ADV_TITLE}>{title}</p>
      {children}
    </div>
  )
}

interface CardProps {
  id: string
  icon: LucideIcon
  iconColor: string
  title: string
  badge: string
  enabled: boolean
  zalo: boolean
  onEnabled: (v: boolean) => void
  onZalo: (v: boolean) => void
  footer?: ReactNode
  advanced?: { label: string; open: boolean; onToggle: () => void }
  offText: string
  saveLabel: string
  onReset: () => void
  onSave: () => void
  children: ReactNode
}

function RuleCard(p: CardProps) {
  return (
    <div id={p.id} className="scroll-mt-4 overflow-hidden rounded-xl border border-line bg-surface-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-subtle/60 px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <p.icon className={`h-4 w-4 shrink-0 ${p.iconColor}`} strokeWidth={1.75} />
          <span className="text-[14px] font-semibold text-content-heading">{p.title}</span>
          <span className="inline-flex shrink-0 items-center rounded-pill border border-line bg-surface-card px-2 py-0.5 font-mono text-[11px] text-content-muted">
            {p.badge}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Switch checked={p.enabled} onChange={p.onEnabled} label={p.enabled ? 'Đang bật' : 'Đang tắt'} />
          <span className="hidden h-5 w-px bg-line sm:block" />
          <Switch
            checked={p.zalo}
            onChange={p.onZalo}
            label="Gửi Zalo Bot"
            icon={
              p.zalo ? (
                <Bell className="h-3.5 w-3.5 text-emerald-600" strokeWidth={1.75} />
              ) : (
                <BellOff className="h-3.5 w-3.5 text-content-muted" strokeWidth={1.75} />
              )
            }
          />
        </div>
      </div>
      <div className="space-y-4 px-5 py-4">
        {p.enabled ? (
          p.children
        ) : (
          <p className="rounded-lg border border-line bg-surface-subtle/70 px-3.5 py-2.5 text-[12.5px] text-content-muted">
            {p.offText}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-subtle/40 px-5 py-3">
        {p.footer}
        {p.advanced && (
          <button
            type="button"
            disabled={!p.enabled}
            aria-expanded={p.advanced.open}
            onClick={p.advanced.onToggle}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-brand-primary hover:underline disabled:pointer-events-none disabled:opacity-40"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{p.advanced.open ? 'Ẩn tham số nâng cao' : p.advanced.label}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-150 ${p.advanced.open ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
            />
          </button>
        )}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <button type="button" className="btn-subtle px-4" onClick={p.onReset}>
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            <span>Về mặc định</span>
          </button>
          <button type="button" className="btn-primary px-4" onClick={p.onSave}>
            <Save className="h-4 w-4" strokeWidth={1.75} />
            <span>{p.saveLabel}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

interface Props {
  camera: Camera
  onClose: () => void
  onSave: (camera: Camera) => void
  onNotify: (message: string) => void
}

export function RulesModal({ camera, onClose, onSave, onNotify }: Props) {
  const [enabled, setEnabled] = useState(camera.modules)
  const [zalo, setZalo] = useState<Record<Module, boolean>>({ absence: true, phone: true, ppe: true, sop: false })
  const [values, setValues] = useState(DEFAULT_VALUES)
  const [advanced, setAdvanced] = useState<Partial<Record<Module, boolean>>>({})
  const [shiftCheck, setShiftCheck] = useState(true)
  const [parts, setParts] = useState(PARTS)
  const [display, setDisplay] = useState('all')
  const [uniform, setUniform] = useState(false)
  const [skipBleach, setSkipBleach] = useState(false)
  const [drainPipe, setDrainPipe] = useState(true)
  const [openDrum, setOpenDrum] = useState<string | null>(null)
  const ref = useDialog<HTMLDivElement>(onClose)
  const points = `${camera.zone.length} điểm vùng`

  const grid = (fields: NumberField[], className: string, small = false) => (
    <div className={`grid grid-cols-1 items-end ${className}`}>
      {fields.map((f) => (
        <div key={f.id} className="space-y-1">
          <label
            htmlFor={f.id}
            className="flex items-center justify-between gap-2 text-[12px] font-medium text-content-secondary"
          >
            <span className="truncate">{f.label}</span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-content-muted">
              {f.hint(Number(values[f.id]))}
            </span>
          </label>
          <input
            id={f.id}
            type="number"
            min={f.min}
            max={f.max}
            step={f.step}
            value={values[f.id]}
            onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
            className={`form-input tabular-nums ${small ? 'h-8 text-[12px]' : 'h-9 text-[13px]'}`}
          />
        </div>
      ))}
    </div>
  )
  const ADV_GRID = 'gap-3.5 sm:grid-cols-2 lg:grid-cols-3'

  const card = (key: Module, name: string, fields: NumberField[]) => ({
    id: `rule-${key}`,
    enabled: enabled[key],
    zalo: zalo[key],
    onEnabled: (v: boolean) => setEnabled((s) => ({ ...s, [key]: v })),
    onZalo: (v: boolean) => setZalo((s) => ({ ...s, [key]: v })),
    offText: OFF_TEXT[key],
    saveLabel: `Lưu cấu hình ${name}`,
    onSave: () => {
      const invalid = fields.find(
        (f) => values[f.id] === '' || Number(values[f.id]) < f.min || Number(values[f.id]) > f.max,
      )
      if (invalid) return onNotify(`${invalid.label}: nhập giá trị từ ${invalid.min} đến ${invalid.max}`)
      onSave({ ...camera, modules: { ...camera.modules, [key]: enabled[key] } })
      onNotify(`Đã lưu cấu hình ${name} cho ${camera.name}`)
    },
    onReset: () => {
      setValues((v) => ({ ...v, ...Object.fromEntries(fields.map((f) => [f.id, String(f.value)])) }))
      onNotify(`Đã đưa thông số của ${camera.name} về mặc định`)
    },
  })
  const toggleAdvanced = (key: Module, label: string) => ({
    label,
    open: !!advanced[key],
    onToggle: () => setAdvanced((s) => ({ ...s, [key]: !s[key] })),
  })
  const setDrumStep = (id: string, step: string) => {
    const drum = camera.drums.find((d) => d.id === id)!
    onSave({
      ...camera,
      drums: camera.drums.map((d) =>
        d.id === id
          ? {
              ...d,
              step,
              label: step === 'SẴN SÀNG' ? 'Sẵn sàng' : step.split(':')[0],
              alert: false,
              batch: step === 'SẴN SÀNG' ? null : (d.batch ?? 1),
            }
          : d,
      ),
    })
    setOpenDrum(null)
    onNotify(`Đã chuyển ${drum.name} sang "${step}"`)
  }

  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-brand-ink/45 p-2 sm:p-4"
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-rules-modal-title"
        className="flex max-h-[90vh] w-[95vw] max-w-5xl flex-col overflow-hidden rounded-xl border border-line bg-surface-card shadow-xl outline-none sm:w-full"
      >
        <div className="shrink-0 space-y-2.5 border-b border-line bg-surface-card px-5 py-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Cpu className="h-5 w-5 shrink-0 text-brand-primary" strokeWidth={1.75} />
              <div className="min-w-0">
                <h2 id="ai-rules-modal-title" className="truncate text-[15px] font-semibold text-content-heading">
                  Ma trận Bài toán AI — {camera.name}
                </h2>
                <p className="truncate font-mono text-[12px] text-content-muted">
                  ch{camera.channel} · CH {camera.channel} · {points} · {camera.drums.length} cối xoay
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Đóng"
              onClick={onClose}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line text-content-secondary hover:bg-surface-subtle"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['absence', 'Vắng mặt'],
                ['phone', 'Điện thoại'],
                ['ppe', 'Đồ bảo hộ'],
                ['sop', 'Quy trình SOP'],
              ] as const
            ).map(([key, label]) => {
              const ZaloIcon = zalo[key] ? Bell : BellOff
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => document.getElementById(`rule-${key}`)?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-surface-subtle/70 px-2.5 py-1 text-[11.5px] font-medium text-content-primary transition-colors hover:bg-surface-subtle"
                >
                  <span className={`h-2 w-2 rounded-full ${enabled[key] ? 'bg-status-present' : 'bg-slate-300'}`} />
                  <span>{label}</span>
                  <span className="text-content-muted">·</span>
                  <span
                    className={`inline-flex items-center gap-1 ${zalo[key] ? 'text-emerald-700' : 'text-content-muted'}`}
                  >
                    <ZaloIcon className="h-3 w-3" strokeWidth={1.75} />
                    <span>Zalo: {zalo[key] ? 'Bật' : 'Tắt'}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          <RuleCard
            {...card('absence', 'Vắng mặt', [...F.ABSENCE_MAIN, ...F.ABSENCE_EXTRA])}
            icon={Users}
            iconColor="text-blue-600"
            title="Bài toán 1: Giám sát vắng mặt vùng / dãy cối"
            badge={points}
            footer={
              <span className="text-[12px] text-content-muted">
                Vùng đang giám sát: {camera.zone.length} điểm poly zone
              </span>
            }
          >
            <div className={BOX}>
              <Switch
                checked={shiftCheck}
                onChange={setShiftCheck}
                label="Kiểm tra vắng mặt đầu ca (06:00 & 18:00 — cảnh báo ngay khi trống)"
              />
            </div>
            {grid(F.ABSENCE_MAIN, 'gap-4 sm:grid-cols-3')}
            {grid(F.ABSENCE_EXTRA, 'gap-4 sm:grid-cols-2 lg:grid-cols-3')}
          </RuleCard>

          <RuleCard
            {...card('phone', 'Điện thoại', [...F.PHONE_MAIN, ...F.PHONE_ADVANCED])}
            icon={Smartphone}
            iconColor="text-[#E11D48]"
            title="Bài toán 2: Sử dụng điện thoại"
            badge={points}
            advanced={toggleAdvanced('phone', `Tham số nâng cao (${F.PHONE_ADVANCED.length})`)}
          >
            {grid(F.PHONE_MAIN, 'gap-4 sm:grid-cols-2 lg:grid-cols-5')}
            {advanced.phone && (
              <AdvancedPanel title={`Tham số kỹ thuật nâng cao (${F.PHONE_ADVANCED.length})`}>
                {grid(F.PHONE_ADVANCED, ADV_GRID, true)}
              </AdvancedPanel>
            )}
          </RuleCard>

          <RuleCard
            {...card('ppe', 'Bảo hộ', [...F.PPE_MAIN, ...F.PPE_ADVANCED])}
            icon={HardHat}
            iconColor="text-[#F97316]"
            title="Bài toán 3: Tuân thủ đồ bảo hộ (PPE)"
            badge={points}
            advanced={toggleAdvanced('ppe', `Tham số nâng cao (${F.PPE_ADVANCED.length})`)}
          >
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[12px] font-medium text-content-secondary">
                  <span>Bộ phận kiểm tra (tối thiểu 1)</span>
                  <span className="font-mono text-[11px] text-content-muted">
                    {parts.length}/{PARTS.length} món
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {PARTS.map((part) => {
                    const on = parts.includes(part)
                    return (
                      <button
                        key={part}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          if (!on) setParts([...parts, part])
                          else if (parts.length > 1) setParts(parts.filter((x) => x !== part))
                        }}
                        className={`cursor-pointer rounded-pill border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                          on
                            ? 'border-[#F97316]/50 bg-[#F97316]/15 text-orange-800'
                            : 'border-line bg-surface-subtle text-content-secondary'
                        }`}
                      >
                        {on && '✓ '}
                        {part}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="ppe-display-mode" className="block text-[12px] font-medium text-content-secondary">
                  Chế độ hiển thị khung trên Live View
                </label>
                <Select
                  id="ppe-display-mode"
                  value={display}
                  onChange={setDisplay}
                  className="h-10 text-[13px]"
                  options={[
                    { value: 'all', label: 'Tất cả đồ bảo hộ [Mặc định]' },
                    { value: 'violations', label: 'Chỉ món vi phạm' },
                    { value: 'person', label: 'Chỉ khung người' },
                  ]}
                />
              </div>
            </div>
            {grid(F.PPE_MAIN, 'gap-4 sm:grid-cols-2 lg:grid-cols-4')}
            <div className={BOX}>
              <Switch checked={uniform} onChange={setUniform} label="Kiểm tra màu đồng phục" />
            </div>
            {advanced.ppe && (
              <AdvancedPanel title={`Tham số kỹ thuật nâng cao (${F.PPE_ADVANCED.length})`}>
                {grid(F.PPE_ADVANCED, ADV_GRID, true)}
              </AdvancedPanel>
            )}
          </RuleCard>

          <RuleCard
            {...card('sop', 'SOP', [
              ...F.SOP_MAIN,
              ...F.DRUM_STOP,
              ...F.SOP_STEPS_ADVANCED,
              ...F.SOP_ROTATION_ADVANCED,
              ...F.SOP_MOTION_ADVANCED,
            ])}
            icon={ClipboardCheck}
            iconColor="text-indigo-600"
            title="Bài toán 4: Giám sát quy trình SOP 4 bước"
            badge={`${camera.drums.length} cối đã vẽ`}
            advanced={toggleAdvanced('sop', 'Tham số nâng cao (B2–B4, Cối & OBB tiles)')}
          >
            <div className="space-y-2.5 rounded-lg border border-line bg-surface-subtle/40 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[12.5px] font-semibold text-content-heading">
                  <RotateCw className="h-3.5 w-3.5 shrink-0 text-amber-600" strokeWidth={1.75} />
                  <span>Kiểm tra cối trong quy trình SOP</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNotify('Bản demo chưa hỗ trợ vẽ vùng cối')}
                  className="btn-subtle !min-h-[28px] !px-2.5 !text-[11.5px]"
                >
                  <Pentagon className="h-3 w-3" strokeWidth={1.75} />
                  <span>{camera.drums.length ? 'Chỉnh sửa vùng cối' : 'Vẽ vùng cối'}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 items-end gap-3.5 sm:grid-cols-2">
                {grid(F.DRUM_STOP, '')}
                <p className="text-[11.5px] leading-relaxed text-content-muted">
                  Ở B1 hoặc B2, cối đứng yên liên tục{' '}
                  <span className="font-semibold tabular-nums text-content-primary">
                    {values['sop-drum-stop-alert-min']} phút
                  </span>{' '}
                  sẽ phát sự kiện “SOP - Cảnh báo cối ngừng xoay”, nhắc lại mỗi 30 phút cho tới khi cối xoay lại, rời B2
                  hoặc được xác nhận. Thời lượng tính từ lúc cối ngừng.
                </p>
              </div>
              {camera.drums.length > 0 && (
                <div className="space-y-2 border-t border-line pt-2.5">
                  <div>
                    <p className="text-[12.5px] font-semibold text-content-heading">Bước hiện tại của từng cối</p>
                    <p className="text-[11.5px] text-content-muted">
                      Đổi bước có hiệu lực ngay, không cần bấm “Lưu cấu hình SOP”.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {camera.drums.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        aria-expanded={openDrum === d.id}
                        onClick={() => setOpenDrum(openDrum === d.id ? null : d.id)}
                        className={`btn-subtle !min-h-[30px] flex-wrap !px-3 py-1 !text-[12px] ${openDrum === d.id ? '!border-brand-primary' : ''}`}
                      >
                        <span className="font-semibold">{d.name}</span>
                        {d.batch !== null && <span className="tabular-nums text-content-muted">Mẻ {d.batch}</span>}
                        <span>{d.step}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-150 ${openDrum === d.id ? 'rotate-180' : ''}`}
                          strokeWidth={1.75}
                        />
                      </button>
                    ))}
                  </div>
                  {openDrum && (
                    <div className="flex flex-wrap gap-1.5 rounded-md border border-line bg-surface-card p-2.5">
                      {STEPS.map((step) => (
                        <button
                          key={step}
                          type="button"
                          disabled={camera.drums.find((d) => d.id === openDrum)?.step === step}
                          onClick={() => setDrumStep(openDrum, step)}
                          className="btn-subtle !min-h-[28px] !px-2.5 !text-[11.5px]"
                        >
                          {step}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            {grid(F.SOP_MAIN, 'gap-3.5 sm:grid-cols-2 lg:grid-cols-4')}
            <p className="text-[11.5px] text-content-muted">
              “Nhắc lại web” chỉ áp dụng cho cảnh báo “sai thứ tự ở bước 1” khi bước 1 còn đang chạy: đặt &gt; 0 sẽ nhắc
              lại toast/âm báo cho tới khi xác nhận. Các lỗi khác kết thúc ngay; cối ngừng xoay dùng ngưỡng ở trên.
            </p>
            {advanced.sop && (
              <AdvancedPanel title="Tham số Bước 2, 3, 4 & Ngưỡng mô hình AI">
                {grid(F.SOP_STEPS_ADVANCED, ADV_GRID, true)}
                <div className="flex flex-col items-start gap-2.5">
                  <Switch
                    checked={skipBleach}
                    onChange={setSkipBleach}
                    label="Bỏ qua kiểm tra cốc tẩy (coi như luôn có)"
                  />
                  <Switch checked={drainPipe} onChange={setDrainPipe} label="Yêu cầu kiểm tra ống hút nước" />
                </div>
                <div className="border-t border-line pt-3">
                  <p className="text-[12px] font-semibold text-content-heading">
                    Khung SAHI: mặc định (theo manifest AI)
                  </p>
                  <p className="text-[11px] text-content-muted">
                    Kéo di chuyển khung trực tiếp trong trình vẽ vùng (tab “Khung SAHI”) trên thẻ camera.
                  </p>
                </div>
                <div className="space-y-3 border-t border-line pt-3">
                  <p className={ADV_TITLE}>Cối xoay — Chống báo giả & Xác nhận xoay</p>
                  {grid(F.SOP_ROTATION_ADVANCED, ADV_GRID, true)}
                </div>
                <div className="space-y-3 border-t border-line pt-3">
                  <p className={ADV_TITLE}>Cối xoay — Độ nhạy khung hình & Mặt nạ người</p>
                  {grid(F.SOP_MOTION_ADVANCED, ADV_GRID, true)}
                </div>
              </AdvancedPanel>
            )}
          </RuleCard>
        </div>
      </div>
    </div>
  )
}
