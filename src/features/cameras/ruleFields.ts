import { hint } from '../../lib/format'

export interface NumberField {
  id: string
  label: string
  value: number
  min: number
  max: number
  step?: number
  /** Chú thích đơn vị hiển thị ở góc phải nhãn. */
  hint: (value: number) => string
}

const sec = hint
const fixed = (v: number) => v.toFixed(2)
const unit = (u: string) => (v: number) => `${v} ${u}`
const plain = String
const ratio = (v: number) => v.toFixed(3)
const orOff = (format: (v: number) => string) => (v: number) => (v > 0 ? format(v) : 'Tắt')

type Row = [
  id: string,
  label: string,
  value: number,
  min: number,
  max: number,
  hint: (v: number) => string,
  step?: number,
]
const fields = (rows: Row[]): NumberField[] =>
  rows.map(([id, label, value, min, max, hintFn, step]) => ({ id, label, value, min, max, hint: hintFn, step }))

export const ABSENCE_MAIN = fields([
  ['zp-yellow', 'Ngưỡng cảnh báo Vàng (s)', 300, 1, 7200, sec],
  ['zp-warning', 'Ngưỡng báo Đỏ (s)', 900, 1, 7200, sec],
  ['zp-repeat', 'Chu kỳ nhắc lại Đỏ (s)', 900, 0, 7200, sec],
])
export const ABSENCE_EXTRA = fields([
  ['zp-grace', 'Chờ rời vùng (s)', 5, 0, 120, sec],
  ['zp-return', 'Xác nhận quay lại (s)', 5, 0, 120, sec],
])

export const PHONE_MAIN = fields([
  ['pu-conf', 'Ngưỡng tin cậy ĐT', 0.55, 0.15, 0.95, fixed, 0.05],
  ['pu-keep-conf', 'Ngưỡng duy trì ĐT', 0.4, 0.15, 0.55, fixed, 0.05],
  ['pu-alert-threshold', 'Ngưỡng cảnh báo (s)', 60, 0, 3600, (v) => (v === 60 ? '1 phút' : hint(v))],
  ['pu-repeat', 'Chu kỳ nhắc lại (s)', 300, 0, 3600, sec],
  ['pu-occlusion', 'Giữ khi khuất (s)', 60, 10, 300, sec],
])
export const PHONE_ADVANCED = fields([
  ['pu-pre-alert-grace', 'Dung sai đếm ngầm (s)', 10, 1, 60, sec, 0.5],
  ['pu-hold-sec', 'Giữ khung ĐT (s)', 0.4, 0, 3, sec, 0.1],
  ['pu-confirm-span', 'Chống nháy (s)', 1, 0.5, 10, sec, 0.5],
  ['pu-esc-count', 'Số lần nhắc trước khi giãn', 5, 0, 50, orOff(unit('lần'))],
  ['pu-esc-sec', 'Chu kỳ sau khi giãn (s)', 900, 60, 7200, sec],
  ['pu-confirm-win', 'Cửa sổ xác nhận (s)', 3, 1, 15, sec, 0.5],
  ['pu-confirm-hits', 'Số nhịp khớp tối thiểu', 3, 1, 10, unit('hits')],
  ['pu-leave-grace', 'Chờ rời vùng (s)', 5, 0, 30, sec, 0.5],
  ['pu-ack-cooldown', 'Nghỉ sau khi xác nhận (s)', 30, 0, 300, orOff(sec)],
  ['pu-max-session', 'Tự ngưng tối đa 1 phiên (s)', 3600, 0, 14400, orOff(sec)],
])

export const PPE_MAIN = fields([
  ['ppe-wrong-conf', 'Ngưỡng tin cậy vi phạm', 0.4, 0.1, 0.95, fixed, 0.05],
  ['ppe-confirm-sec', 'Thời gian xác nhận (s)', 5, 1, 30, sec, 0.5],
  ['ppe-dedup-sec', 'Chống lặp cảnh báo (s)', 300, 0, 3600, orOff(sec)],
  ['ppe-repeat-sec', 'Chu kỳ nhắc lại (s)', 300, 0, 3600, orOff(sec)],
])
export const PPE_ADVANCED = fields([
  ['ppe-wrong-weight', 'Trọng số phạt vi phạm', 0.5, 0.1, 1, fixed, 0.05],
  ['ppe-miss-grace', 'Dung sai mất dấu xác nhận (s)', 1.5, 0.5, 5, sec, 0.25],
  ['ppe-min-hits', 'Số nhịp khớp tối thiểu', 5, 2, 20, unit('hits')],
  ['ppe-leave-grace', 'Chờ rời vùng (s)', 5, 1, 30, sec, 0.5],
  ['ppe-exit-margin', 'Biên độ rời vùng (exit margin)', 0.08, 0.02, 0.25, fixed, 0.01],
  ['ppe-interior-ttl', 'TTL tái liên kết trong vùng (s)', 60, 10, 180, sec, 5],
])

export const SOP_MAIN = fields([
  ['sop-target-baskets', 'Mục tiêu bao (B1)', 50, 1, 500, unit('bao')],
  ['sop-basket-target', 'Mục tiêu rổ (B1)', 25, 1, 500, unit('rổ')],
  ['sop-step1-idle-end', 'B1: Tự kết thúc (s)', 900, 60, 7200, sec],
  ['sop-repeat-sec', 'Nhắc lại web (s)', 0, 0, 3600, (v) => (v ? hint(v) : '1 lần')],
])
export const SOP_STEPS_ADVANCED = fields([
  ['sop-dose1-min-sec', 'B2: Đợt 1 sớm nhất (s)', 5400, 60, 86400, sec],
  ['sop-dose1-max-sec', 'B2: Đợt 1 muộn nhất (s)', 12600, 60, 86400, sec],
  ['sop-next-min-sec', 'B2: Đợt 2–3 sớm nhất (s)', 3600, 60, 86400, sec],
  ['sop-next-max-sec', 'B2: Đợt 2–3 muộn nhất (s)', 9000, 60, 86400, sec],
  ['sop-unload-grace-sec', 'B3: Rời thùng ra cá (s)', 10, 1, 120, sec, 0.5],
  ['sop-clean-confirm-sec', 'B4: Xác nhận đang rửa cối (s)', 5, 1, 60, sec, 0.5],
  ['sop-clean-end-sec', 'B4: Kết thúc rửa cối (s)', 15, 1, 120, sec, 0.5],
  ['sop-hbb-conf', 'Ngưỡng HBB (cá/thùng)', 0.5, 0.15, 0.95, fixed, 0.05],
  ['sop-obb-conf', 'Ngưỡng OBB (rổ/ống/vòi)', 0.5, 0.15, 0.95, fixed, 0.05],
])
export const SOP_ROTATION_ADVANCED = fields([
  ['sop-drum-start-confirm', 'Xác nhận xoay (Xám → Xanh)', 10, 1, 600, sec],
  ['sop-drum-resume-confirm', 'Xác nhận quay lại (→ Xanh)', 5, 1, 600, sec],
  ['sop-drum-confirm-stop', 'Xác nhận cối dừng (Xanh → Vàng)', 5, 0.1, 60, sec, 0.1],
  ['sop-drum-miss-grace', 'Dung sai đứt nhịp đếm xoay (s)', 2, 0, 30, sec, 0.5],
  ['sop-drum-pause-occlude', 'Giữ đếm xoay khi bị che (s)', 20, 0, 120, sec],
  ['sop-drum-start-occl', 'Ngưỡng người che chặn Xanh', 0.35, 0.05, 0.95, fixed, 0.05],
  ['sop-drum-quadrants', 'Góc phần tư 2×2 tối thiểu', 2, 1, 4, (v) => `${v}/4`],
])
export const SOP_MOTION_ADVANCED = fields([
  ['sop-drum-frame-lag', 'Độ trễ so sánh khung hình (s)', 0.75, 0.25, 10, sec, 0.05],
  ['sop-drum-diff-thresh', 'Chênh lệch độ sáng pixel', 18, 1, 100, plain],
  ['sop-drum-start-motion', 'Tỷ lệ chuyển động bắt đầu xoay', 0.031, 0.001, 1, ratio, 0.005],
  ['sop-drum-stop-motion', 'Tỷ lệ chuyển động xác nhận dừng', 0.013, 0.001, 1, ratio, 0.002],
  ['sop-drum-ema', 'Hệ số làm mượt (EMA)', 0.31, 0.01, 1, fixed, 0.05],
  ['sop-drum-max-occl', 'Ngưỡng che khóa trạng thái', 0.6, 0.05, 0.99, fixed, 0.05],
  ['sop-drum-person-pad', 'Mở rộng mặt nạ người (px)', 8, 0, 64, (v) => `${v}px`],
])

export const DRUM_STOP = fields([
  ['sop-drum-stop-alert-min', 'Ngưỡng cối ngừng xoay khi chạy SOP (phút)', 30, 1, 240, unit('phút')],
])
