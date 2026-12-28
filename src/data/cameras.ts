export interface Point {
  x: number
  y: number
}

export interface Drum {
  id: string
  name: string
  points: Point[]
  rotating: boolean
  batch: number | null
  /** Nhãn ngắn hiển thị trên khung hình. */
  label: string
  /** Tên bước hiển thị trong cấu hình AI. */
  step: string
  alert: boolean
}

export interface PersonBox {
  id: number
  x1: number
  y1: number
  x2: number
  y2: number
}

export interface Camera {
  id: string
  channel: number
  name: string
  area: string
  note: string
  zone: Point[]
  drums: Drum[]
  persons: PersonBox[]
  recording: boolean
  alerting: boolean
  modules: { absence: boolean; phone: boolean; ppe: boolean; sop: boolean }
  alertSeconds: number
  alertCount: number
  latency: number
}

const poly = (...pairs: [number, number][]): Point[] => pairs.map(([x, y]) => ({ x, y }))

/** Dữ liệu mẫu — không phải số liệu thật của nhà máy. */
export const sampleCameras: Camera[] = [
  {
    id: 'ch18',
    channel: 18,
    name: 'Tăng trọng 3',
    area: 'Khu Tăng trọng',
    note: 'Khu vực máy tăng trọng 3',
    zone: poly(
      [0.78, 0.05],
      [0.81, 0.09],
      [0.92, 0.14],
      [0.96, 0.16],
      [0.17, 0.98],
      [0.15, 0.87],
      [0.21, 0.8],
      [0.14, 0.57],
      [0.1, 0.33],
    ),
    drums: [],
    persons: [
      { id: 101, x1: 0.62, y1: 0.24, x2: 0.67, y2: 0.44 },
      { id: 102, x1: 0.36, y1: 0.42, x2: 0.42, y2: 0.68 },
    ],
    recording: false,
    alerting: false,
    modules: { absence: true, phone: true, ppe: true, sop: false },
    alertSeconds: 0,
    alertCount: 0,
    latency: 41,
  },
  {
    id: 'ch21',
    channel: 21,
    name: 'Định hình 2',
    area: 'Khu Định hình',
    note: 'Khu vực định hình 2',
    zone: poly(
      [0.37, 0.01],
      [0.4, 0.14],
      [0.68, 0.14],
      [0.72, 0.04],
      [0.99, 0.66],
      [0.98, 0.98],
      [0.02, 0.98],
      [0.01, 0.66],
    ),
    drums: [
      {
        id: 'd2',
        name: 'Cối 2',
        points: poly(
          [0.115, 0.52],
          [0.14, 0.47],
          [0.17, 0.49],
          [0.186, 0.55],
          [0.186, 0.62],
          [0.165, 0.67],
          [0.13, 0.66],
          [0.114, 0.59],
        ),
        rotating: true,
        batch: 1,
        label: 'B2 Xong',
        step: 'B2: XONG / CHỜ RA CÁ',
        alert: true,
      },
      {
        id: 'd3',
        name: 'Cối 3',
        points: poly(
          [0.886, 0.59],
          [0.912, 0.65],
          [0.906, 0.76],
          [0.876, 0.84],
          [0.833, 0.85],
          [0.827, 0.76],
          [0.837, 0.67],
          [0.856, 0.6],
        ),
        rotating: true,
        batch: 1,
        label: 'B2 Đợt 1/3',
        step: 'B2: CHỜ THÊM THUỐC',
        alert: true,
      },
      {
        id: 'd4',
        name: 'Cối 4',
        points: poly(
          [0.817, 0.36],
          [0.841, 0.4],
          [0.841, 0.48],
          [0.826, 0.55],
          [0.796, 0.58],
          [0.78, 0.53],
          [0.783, 0.47],
          [0.795, 0.41],
        ),
        rotating: true,
        batch: 1,
        label: 'B2 Đợt 1/3',
        step: 'B2: CHỜ THÊM THUỐC',
        alert: true,
      },
      {
        id: 'd1',
        name: 'Cối 1',
        points: poly(
          [0.03, 0.75],
          [0.055, 0.7],
          [0.09, 0.7],
          [0.106, 0.74],
          [0.119, 0.81],
          [0.112, 0.88],
          [0.09, 0.92],
          [0.057, 0.91],
          [0.033, 0.85],
        ),
        rotating: false,
        batch: null,
        label: 'Sẵn sàng',
        step: 'SẴN SÀNG',
        alert: false,
      },
    ],
    persons: [],
    recording: true,
    alerting: true,
    modules: { absence: true, phone: true, ppe: true, sop: true },
    alertSeconds: 77,
    alertCount: 1,
    latency: 36,
  },
]

export const areaOptions = [
  { value: '', label: 'Tất cả khu vực' },
  { value: 'Khu Tăng trọng', label: 'Khu Tăng trọng' },
  { value: 'Khu Định hình', label: 'Khu Định hình' },
]
