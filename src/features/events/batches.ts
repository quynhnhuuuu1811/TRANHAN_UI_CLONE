import type { FactoryEvent } from '../../data/events'

/** Các bước của một mẻ theo quy trình SOP 4 bước (B2 gồm 3 đợt thuốc). */
export const STEPS = [
  { key: 'B1', name: 'Nạp' },
  { key: 'B2 đợt 1', name: 'Thêm thuốc' },
  { key: 'B2 đợt 2', name: 'Thêm thuốc' },
  { key: 'B2 đợt 3', name: 'Thêm thuốc' },
  { key: 'B3', name: 'Ra cá' },
  { key: 'B4', name: 'Rửa cối' },
]

export interface Batch {
  id: number
  drum: string
  number: number
  /** Cảnh báo đầu tiên của mẻ. Dữ liệu chưa có giờ nạp thật nên dùng làm giờ bắt đầu. */
  startedAt: Date
  /** Bước xa nhất đã có cảnh báo, theo chỉ số trong STEPS. */
  reached: number
  /** Mẻ mới nhất của cối. */
  latest: boolean
  /** Theo thứ tự thời gian tăng dần. */
  events: FactoryEvent[]
}

/** Số mẻ được đánh lại từ đầu, nên cảnh báo cách nhau quá lâu là hai mẻ khác nhau dù trùng số. */
const MAX_GAP_MS = 12 * 3_600_000

/** Cảnh báo cối ngừng xoay không ghi bước, nên lấy bước từ trạng thái cối (B1 hoặc B2). */
export function stepIndex(e: FactoryEvent) {
  const exact = STEPS.findIndex((s) => s.key === e.sop?.step)
  if (exact >= 0) return exact
  return e.sop?.state.startsWith('B2: XONG') ? 3 : e.sop?.state.startsWith('B2') ? 1 : 0
}

/** Tên bước để hiển thị, kể cả với cảnh báo cối ngừng xoay. */
export function stepLabel(e: FactoryEvent) {
  return e.sop?.step || (e.sop?.state.startsWith('B2: XONG') ? 'B2 xong' : (e.sop?.state.slice(0, 2) ?? ''))
}

/** Ghép cảnh báo SOP thành mẻ: cùng cối, cùng số mẻ và các bước không lùi lại. */
export function toBatches(events: FactoryEvent[]): Batch[] {
  const batches: Batch[] = []
  const open = new Map<string, Batch>()
  const newest = new Map<string, Batch>()
  for (const e of [...events].sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime())) {
    if (!e.sop) continue
    const key = `${e.sop.drum}|${e.sop.batch}`
    const step = stepIndex(e)
    const current = open.get(key)
    const last = current?.events.at(-1)
    if (current && last && step >= current.reached && e.startedAt.getTime() - last.startedAt.getTime() < MAX_GAP_MS) {
      current.events.push(e)
      current.reached = step
      continue
    }
    const batch: Batch = {
      id: e.id,
      drum: e.sop.drum,
      number: e.sop.batch,
      startedAt: e.startedAt,
      reached: step,
      latest: true,
      events: [e],
    }
    const previous = newest.get(batch.drum)
    if (previous) previous.latest = false
    newest.set(batch.drum, batch)
    open.set(key, batch)
    batches.push(batch)
  }
  return batches
}
