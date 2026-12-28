export type EventType = 'phone' | 'absence' | 'shift' | 'offline' | 'ppe' | 'sop' | 'drum_stop'

export interface SopInfo {
  drum: string
  batch: number
  step: string
  detail: string
  kind: string
  /** Trạng thái cối khi phát cảnh báo. */
  state: string
  progress: string
}

export interface FactoryEvent {
  id: number
  type: EventType
  camera: string
  area: string
  startedAt: Date
  durationSec: number
  repeats: number
  read: boolean
  ongoing: boolean
  ack: { by: string; note: string } | null
  sop?: SopInfo
}

export const EVENT_LABEL: Record<EventType, string> = {
  phone: 'Nhân viên sử dụng điện thoại',
  absence: 'Vắng mặt quá 15 phút',
  shift: 'Vắng mặt đầu ca tối (18:00)',
  offline: 'Mất kết nối từ phía doanh nghiệp Trần Hân',
  ppe: 'Thiếu đồ bảo hộ',
  sop: 'Vi phạm quy trình SOP',
  drum_stop: 'SOP - Cảnh báo cối ngừng xoay',
}

export const isSop = (e: FactoryEvent) => e.type === 'sop' || e.type === 'drum_stop'
export const isDayShift = (d: Date) => d.getHours() >= 6 && d.getHours() < 18

/** Dữ liệu mẫu: [loại, camera, số phút trước, thời lượng (giây), số lần nhắc lại] */
const AREA_EVENTS: [EventType, 'T' | 'D', number, number, number][] = [
  ['phone', 'T', 95, 130, 0],
  ['absence', 'D', 160, 965, 0],
  ['offline', 'T', 300, 240, 0],
  ['offline', 'T', 312, 215, 0],
  ['absence', 'D', 345, 1590, 0],
  ['phone', 'T', 370, 118, 0],
  ['absence', 'D', 428, 940, 0],
  ['offline', 'T', 450, 6400, 9],
  ['phone', 'D', 735, 90, 0],
  ['phone', 'D', 745, 102, 0],
  ['phone', 'D', 850, 214, 0],
  ['phone', 'D', 980, 236, 0],
  ['shift', 'D', 1005, 30, 0],
  ['shift', 'T', 1006, 22, 0],
]

/** [cối, mẻ, bước, chi tiết, loại lỗi, số phút trước, thời lượng] */
const SOP_EVENTS: [number, number, string, string, string, number, number][] = [
  [2, 1, 'B2 đợt 3', 'B2 đợt 3: thiếu xả nước', 'Thiếu thao tác', 35, 920],
  [3, 1, 'B2 đợt 1', 'B2 đợt 1: thiếu hút nước ra, túi PE', 'Thiếu thao tác', 36, 915],
  [2, 1, 'B2 đợt 2', 'B2 đợt 2: thiếu túi PE', 'Thiếu thao tác', 126, 900],
  [3, 1, 'B1', 'B1 thiếu vô tẩy', 'Thiếu thao tác', 160, 1280],
  [3, 1, 'B1', 'B1 thiếu túi PE', 'Thiếu thao tác', 161, 1280],
  [4, 2, 'B4', 'Chưa rửa cối sau mẻ 2', 'Bỏ bước', 252, 3600],
  [2, 1, 'B1', 'B1 thiếu vô tẩy', 'Thiếu thao tác', 380, 1400],
  [4, 2, '', '30 phút · B2: XONG / CHỜ RA CÁ', 'Cối ngừng xoay', 616, 17200],
  [4, 2, 'B2 đợt 3', 'B2 đợt 3: thiếu túi PE', 'Thiếu thao tác', 867, 1005],
  [3, 1, 'B4', 'Chưa rửa cối sau mẻ 1', 'Bỏ bước', 891, 3600],
  [4, 2, 'B2 đợt 2', 'B2 đợt 2: thiếu túi PE', 'Thiếu thao tác', 1000, 1620],
  [1, 1, '', '30 phút · B2: XONG / CHỜ RA CÁ', 'Cối ngừng xoay', 1080, 11100],
  [4, 2, 'B2 đợt 1', 'B2 đợt 1: thiếu hút nước ra, túi PE', 'Thiếu thao tác', 1088, 910],
  [2, 1, '', '30 phút · B2: XONG / CHỜ RA CÁ', 'Cối ngừng xoay', 1092, 11700],
  [1, 1, 'B2 đợt 3', 'B2 đợt 3: quá hạn chưa bơm nước/thêm thuốc', 'Lỡ đợt', 1150, 15800],
  [3, 1, '', '30 phút · B2: XONG / CHỜ RA CÁ', 'Cối ngừng xoay', 1178, 10700],
  [4, 2, 'B1', 'B1 thiếu vô tẩy', 'Thiếu thao tác', 1196, 2020],
  [4, 2, 'B1', 'B1 thiếu túi PE', 'Thiếu thao tác', 1197, 2020],
  [1, 1, 'B2 đợt 2', 'B2 đợt 2: thiếu xả nước', 'Thiếu thao tác', 1230, 950],
  [4, 1, 'B1', 'B1 thiếu vô tẩy', 'Thiếu thao tác', 1300, 1300],
]

const now = Date.now()
const ago = (min: number) => new Date(now - min * 60_000 - ((min * 17) % 60) * 1000)

/** Lần giao ca tối gần nhất, để sự kiện "đầu ca tối" luôn rơi đúng 18:00. */
function lastEvening() {
  const d = new Date(now)
  if (d.getHours() < 18) d.setDate(d.getDate() - 1)
  d.setHours(18, 0, 0, 0)
  return d
}

export const sampleEvents: FactoryEvent[] = [
  ...AREA_EVENTS.map(([type, cam, min, durationSec, repeats]) => ({
    type,
    camera: cam === 'T' ? 'Tăng trọng 3' : 'Định hình 2',
    area: cam === 'T' ? 'Khu Tăng trọng' : 'Khu Định hình',
    startedAt: type === 'shift' ? lastEvening() : ago(min),
    durationSec,
    repeats,
  })),
  ...SOP_EVENTS.map(([drum, batch, step, detail, kind, min, durationSec]) => ({
    type: (step ? 'sop' : 'drum_stop') as EventType,
    camera: 'Định hình 2',
    area: 'Khu Định hình',
    startedAt: ago(min),
    durationSec,
    repeats: 0,
    sop: {
      drum: `Cối ${drum}`,
      batch,
      step,
      detail,
      kind,
      state: step === 'B1' ? 'B1: ĐANG NẠP' : step === 'B4' ? 'B4: CHỜ RỬA CỐI' : 'B2: XONG / CHỜ RA CÁ',
      progress: step === 'B1' ? '12/25 rổ/bao' : `22/25 rổ/bao · Đợt thuốc ${step.match(/đợt (\d)/)?.[1] ?? 3}`,
    },
  })),
]
  .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())
  .map((e, i) => ({ ...e, id: 134 - i, read: i < 3, ongoing: false, ack: null }))
