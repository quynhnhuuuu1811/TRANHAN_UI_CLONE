import {
  ArrowDownUp,
  Bell,
  Calendar,
  Camera as CameraIcon,
  ClipboardCheck,
  Download,
  Search,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Select, type Option } from '../../components/Select'
import type { Camera } from '../../data/cameras'
import { EVENT_LABEL, isDayShift, isSop, type FactoryEvent } from '../../data/events'
import { date, duration, time } from '../../lib/format'
import { BatchList } from './BatchList'
import { AreaCharts } from './EventCharts'
import { EventList } from './EventList'
import { KpiCards, type KpiFilter } from './KpiCards'

const DEFAULTS = {
  preset: 'today',
  type: '',
  camera: '',
  state: '',
  ack: '',
  drum: '',
  step: '',
  kind: '',
  from: '',
  to: '',
}
type Filters = typeof DEFAULTS

const asOptions = (all: string, values: string[]): Option[] => [
  { value: '', label: all },
  ...[...new Set(values)].sort((a, b) => a.localeCompare(b, 'vi')).map((v) => ({ value: v, label: v })),
]

const TYPE_OPTIONS: Option[] = [
  { value: '', label: 'Tất cả loại cảnh báo' },
  { value: 'absence', label: 'Vắng mặt quá 15 phút' },
  { value: 'shift', label: 'Vắng mặt đầu ca (06:00 / 18:00)' },
  { value: 'phone', label: 'Nhân viên sử dụng điện thoại' },
  { value: 'ppe', label: 'Thiếu đồ bảo hộ' },
  { value: 'offline', label: 'Mất kết nối Trần Hân' },
]

function presetOptions(): Option[] {
  const day = isDayShift(new Date())
  return [
    { value: 'today', label: 'Hôm nay (2 ca gần nhất)' },
    { value: 'day_shift', label: day ? 'Ca sáng hiện tại (06:00 – 18:00)' : 'Ca sáng vừa qua (06:00 – 18:00)' },
    { value: 'night_shift', label: day ? 'Ca tối vừa qua (18:00 – 06:00)' : 'Ca tối hiện tại (18:00 – 06:00)' },
    { value: '7d', label: '7 ngày qua' },
    { value: '30d', label: '30 ngày qua' },
    { value: 'custom', label: 'Tùy chọn khoảng ngày...' },
  ]
}

function inRange(e: FactoryEvent, f: Filters) {
  const age = Date.now() - e.startedAt.getTime()
  const day = 86_400_000
  switch (f.preset) {
    case 'day_shift':
      return age < day && isDayShift(e.startedAt)
    case 'night_shift':
      return age < day && !isDayShift(e.startedAt)
    case '7d':
      return age < 7 * day
    case '30d':
      return age < 30 * day
    case 'custom':
      return (
        (!f.from || e.startedAt >= new Date(`${f.from}T00:00:00`)) &&
        (!f.to || e.startedAt <= new Date(`${f.to}T23:59:59`))
      )
    default:
      return age < day
  }
}

const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()

function exportCsv(rows: FactoryEvent[]) {
  const cells = rows.map((e, i) => [
    i + 1,
    time(e.startedAt),
    date(e.startedAt),
    EVENT_LABEL[e.type],
    e.sop ? `${e.sop.drum} · ${e.sop.detail}` : '',
    e.camera,
    e.area,
    duration(e.durationSec),
    e.ack ? 'Đã xác nhận' : 'Chưa xác nhận',
  ])
  const csv = [
    ['STT', 'Giờ', 'Ngày', 'Loại cảnh báo', 'Chi tiết', 'Camera', 'Khu vực', 'Thời lượng', 'Xác nhận'],
    ...cells,
  ]
    .map((row) => row.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'su-kien.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

interface Props {
  events: FactoryEvent[]
  cameras: Camera[]
  onOpen: (event: FactoryEvent) => void
  onAcknowledge: (ids: number[], note: string) => void
}

export function EventsPage({ events, cameras, onOpen, onAcknowledge }: Props) {
  const [sop, setSop] = useState(false)
  const [filters, setFilters] = useState(DEFAULTS)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState('20')
  const [selected, setSelected] = useState<number[]>([])
  const [note, setNote] = useState('')

  const patch = (next: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...next }))
    setPage(1)
    setSelected([])
  }
  const switchTab = (next: boolean) => {
    setSop(next)
    setQuery('')
    patch(DEFAULTS)
  }

  const inTab = useMemo(() => events.filter((e) => isSop(e) === sop), [events, sop])
  const inPeriod = useMemo(() => inTab.filter((e) => inRange(e, filters)), [inTab, filters])
  const rows = useMemo(() => {
    const q = normalize(query.trim())
    const list = inPeriod.filter(
      (e) =>
        (!filters.type || e.type === filters.type) &&
        (!filters.camera || e.camera === filters.camera) &&
        (!filters.state || e.ongoing === (filters.state === 'ongoing')) &&
        (!filters.ack || !!e.ack === (filters.ack === 'acknowledged')) &&
        (!filters.drum || e.sop?.drum === filters.drum) &&
        (!filters.step || e.sop?.step === filters.step) &&
        (!filters.kind || e.sop?.kind === filters.kind) &&
        (!q ||
          normalize(
            `${e.camera} ${e.area} ${EVENT_LABEL[e.type]} ${e.sop?.drum ?? ''} ${e.sop?.detail ?? ''}`,
          ).includes(q)),
    )
    return list.sort((a, b) =>
      sort === 'longest'
        ? b.durationSec - a.durationSec
        : (b.startedAt.getTime() - a.startedAt.getTime()) * (sort === 'newest' ? 1 : -1),
    )
  }, [inPeriod, filters, query, sort])

  const size = Number(pageSize)
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const current = Math.min(page, pages)
  const visible = rows.slice((current - 1) * size, current * size)
  const invalidRange = filters.preset === 'custom' && !!filters.from && !!filters.to && filters.from > filters.to
  const isDefault =
    query === '' && (Object.keys(DEFAULTS) as (keyof Filters)[]).every((k) => filters[k] === DEFAULTS[k])
  // Tình trạng và xác nhận được lọc bằng các thẻ KPI phía trên, không lặp lại trong bộ lọc.
  const kpi: KpiFilter = filters.state === 'ongoing' ? 'ongoing' : (filters.ack as KpiFilter)

  const field = (key: keyof Filters, label: string, icon: LucideIcon, options: Option[]) => ({
    key,
    label,
    icon,
    options,
  })
  const camera = field(
    'camera',
    'Camera',
    CameraIcon,
    asOptions(
      'Tất cả camera',
      cameras.map((c) => c.name),
    ),
  )
  const fields = [
    field('preset', 'Thời gian / Ca', Calendar, presetOptions()),
    ...(sop
      ? [
          field(
            'drum',
            'Cối',
            ClipboardCheck,
            asOptions(
              'Tất cả cối',
              inTab.map((e) => e.sop!.drum),
            ),
          ),
          field(
            'step',
            'Bước',
            ClipboardCheck,
            asOptions('Tất cả bước', inTab.map((e) => e.sop!.step).filter(Boolean)),
          ),
          field(
            'kind',
            'Loại lỗi',
            ClipboardCheck,
            asOptions(
              'Tất cả loại lỗi',
              inTab.map((e) => e.sop!.kind),
            ),
          ),
        ]
      : [field('type', 'Loại cảnh báo', Bell, TYPE_OPTIONS), camera]),
  ]

  const selectionBar = selected.length > 0 && (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-brand-primary/20 bg-brand-primary/[0.06] px-3 py-2.5 sm:px-4">
      <div className="flex items-center gap-3 text-[13px]">
        <span className="font-semibold tabular-nums text-content-heading">
          Đã chọn {selected.length} sự kiện chưa xác nhận
        </span>
        <button
          type="button"
          onClick={() => setSelected([])}
          className="cursor-pointer text-[12.5px] font-medium text-brand-primary hover:underline"
        >
          Bỏ chọn
        </button>
      </div>
      <div className="flex w-full flex-1 flex-wrap items-center justify-end gap-2 sm:w-auto">
        <input
          type="text"
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-label="Ghi chú xác nhận chung"
          placeholder="Ghi chú xác nhận chung (tùy chọn)..."
          className="form-input h-9 w-full text-[12.5px] sm:h-8 sm:max-w-[300px]"
        />
        <button
          type="button"
          onClick={() => {
            onAcknowledge(selected, note)
            setSelected([])
            setNote('')
          }}
          className="btn-primary min-h-[36px] w-full px-3 text-[12.5px] sm:min-h-[32px] sm:w-auto"
        >
          Xác nhận hàng loạt ({selected.length})
        </button>
      </div>
    </div>
  )

  return (
    <section aria-label="Cảnh báo và sự kiện" className="w-full min-w-0">
      <div className="w-full min-w-0 space-y-3.5 sm:space-y-4">
        <div className="segmented-track w-full sm:w-auto" role="tablist" aria-label="Nhóm sự kiện">
          {[false, true].map((tab) => (
            <button
              key={String(tab)}
              type="button"
              role="tab"
              aria-selected={sop === tab}
              onClick={() => switchTab(tab)}
              className={`segmented-tab flex-1 gap-1.5 text-[12.5px] sm:flex-initial ${sop === tab ? 'segmented-tab-active' : ''}`}
            >
              <span>{tab ? 'Quy trình SOP' : 'Vi phạm nhân sự & khu vực'}</span>
              <span className="rounded-pill bg-status-alert/10 px-1.5 text-[11px] font-semibold tabular-nums text-status-alert">
                {events.filter((e) => isSop(e) === tab && !e.ack).length}
              </span>
            </button>
          ))}
        </div>

        <KpiCards
          events={inPeriod}
          sop={sop}
          active={kpi}
          onSelect={(k) => patch({ state: k === 'ongoing' ? k : '', ack: k === 'ongoing' ? '' : k })}
        />

        {!sop && (
          <AreaCharts events={inPeriod} camera={filters.camera} onCamera={(name) => patch({ camera: name })} />
        )}

        <section
          aria-label="Bộ lọc sự kiện"
          className="w-full min-w-0 space-y-3 rounded-lg border border-line bg-surface-card p-3 shadow-card sm:p-4"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:min-w-[220px] sm:flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted"
                strokeWidth={1.75}
              />
              <input
                type="text"
                maxLength={120}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                  setSelected([])
                }}
                aria-label="Tìm tên camera, khu vực, loại cảnh báo"
                placeholder="Tìm tên camera, khu vực, loại cảnh báo..."
                className="form-input h-9 pl-9 text-[13px]"
              />
            </div>
            <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto sm:flex-wrap">
              <div className="w-full sm:w-auto sm:min-w-[172px]">
                <Select
                  label="Sắp xếp danh sách"
                  icon={<ArrowDownUp className="h-3.5 w-3.5" strokeWidth={1.75} />}
                  className="h-[38px] text-[13px] sm:h-9"
                  value={sort}
                  onChange={setSort}
                  options={[
                    { value: 'newest', label: 'Mới nhất' },
                    { value: 'oldest', label: 'Cũ nhất' },
                    { value: 'longest', label: 'Thời lượng lâu nhất' },
                  ]}
                />
              </div>
              <button
                type="button"
                disabled={!rows.length}
                onClick={() => exportCsv(rows)}
                className="btn-subtle min-h-[38px] px-3 text-[12.5px] sm:min-h-[36px]"
              >
                <Download className="h-4 w-4" strokeWidth={1.75} />
                <span>Xuất Excel</span>
              </button>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 ${sop ? 'lg:grid-cols-4' : 'md:grid-cols-3'}`}
          >
            {fields.map(({ key, label, icon: Icon, options }) => (
              <div key={key} className="min-w-0 space-y-1">
                <label
                  htmlFor={`filter-${key}`}
                  className="flex items-center gap-1.5 text-[11.5px] font-medium text-content-secondary"
                >
                  <Icon className="h-3.5 w-3.5 text-content-muted" strokeWidth={1.75} />
                  <span>{label}</span>
                </label>
                <Select
                  id={`filter-${key}`}
                  options={options}
                  value={filters[key]}
                  onChange={(value) => patch({ [key]: value })}
                  className="h-9 text-[13px]"
                />
              </div>
            ))}
          </div>

          {!isDefault && (
            <div className="flex flex-wrap items-start justify-between gap-3 pt-1 sm:items-center">
              {filters.preset === 'custom' ? (
                <div className="w-full space-y-1.5 sm:w-auto">
                  <div className="grid w-full grid-cols-1 items-center gap-2 text-[12.5px] sm:flex sm:w-auto sm:flex-wrap">
                    {(['from', 'to'] as const).map((key) => (
                      <label key={key} className="contents font-medium text-content-secondary">
                        {key === 'from' ? 'Từ ngày:' : 'Đến ngày:'}
                        <input
                          type="date"
                          max="9999-12-31"
                          value={filters[key]}
                          aria-invalid={invalidRange}
                          onChange={(e) => patch({ [key]: e.target.value })}
                          className={`form-input h-8 w-full text-[12.5px] sm:w-auto ${invalidRange ? '!border-status-alert' : ''}`}
                        />
                      </label>
                    ))}
                  </div>
                  {invalidRange && (
                    <p
                      role="alert"
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-status-alert"
                    >
                      <TriangleAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                      <span>Ngày bắt đầu không được lớn hơn ngày kết thúc</span>
                    </p>
                  )}
                </div>
              ) : (
                <div />
              )}
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  patch(DEFAULTS)
                }}
                className="cursor-pointer text-[12.5px] font-medium text-brand-primary hover:underline"
              >
                Xóa bộ lọc
              </button>
            </div>
          )}
        </section>

        {sop ? (
          <section aria-label="Danh sách cảnh báo theo mẻ" className="w-full min-w-0 space-y-3.5 sm:space-y-4">
            {selectionBar && (
              <div className="sticky top-16 z-10 overflow-hidden rounded-lg border border-line bg-surface-card shadow-card">
                {selectionBar}
              </div>
            )}
            <BatchList
              all={inTab}
              rows={rows}
              sort={sort}
              selected={selected}
              onSelected={setSelected}
              onOpen={onOpen}
            />
          </section>
        ) : (
          <section
            aria-label="Danh sách sự kiện cảnh báo"
            className="w-full min-w-0 overflow-hidden rounded-lg border border-line bg-surface-card shadow-card"
          >
            {selectionBar}
            <EventList
              events={visible}
              offset={(current - 1) * size}
              selected={selected}
              onSelected={setSelected}
              onOpen={onOpen}
            />
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line-muted px-3 py-3 text-[12.5px] sm:px-4">
              <div className="flex flex-wrap items-center gap-2 tabular-nums text-content-secondary sm:gap-3">
                <span>
                  Hiển thị {rows.length ? (current - 1) * size + 1 : 0}–{Math.min(current * size, rows.length)} trên tổng{' '}
                  {rows.length} sự kiện
                </span>
                <Select
                  label="Số dòng mỗi trang"
                  className="h-8 text-[13px]"
                  value={pageSize}
                  onChange={(v) => {
                    setPageSize(v)
                    setPage(1)
                  }}
                  options={[
                    { value: '10', label: '10 / trang' },
                    { value: '20', label: '20 / trang' },
                    { value: '50', label: '50 / trang' },
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  disabled={current === 1}
                  onClick={() => setPage(current - 1)}
                  className="btn-subtle min-h-[32px] px-2.5 text-[12px]"
                >
                  ← Trước
                </button>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-current={n === current ? 'page' : undefined}
                    onClick={() => setPage(n)}
                    className={`h-8 min-w-[32px] cursor-pointer rounded-md px-2 text-[12px] font-medium tabular-nums transition-colors ${
                      n === current ? 'bg-brand-primary text-white' : 'text-content-secondary hover:bg-surface-subtle'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={current === pages}
                  onClick={() => setPage(current + 1)}
                  className="btn-subtle min-h-[32px] px-2.5 text-[12px]"
                >
                  Sau →
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </section>
  )
}
