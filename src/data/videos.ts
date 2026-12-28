export interface VideoFile {
  name: string
  meta: string
}
export interface FrameSet {
  name: string
  skip: number
  size: string
  frames: number
}

/** Dữ liệu mẫu. */
export const sampleVideos: VideoFile[] = [
  { name: 'ch21_demo_600m_part02.mp4', meta: '1920×1080 · 58:21 · 1.2 GB · 12:51 28-12' },
  { name: 'ch21_demo_600m_part01.mp4', meta: '1920×1080 · 60:00 · 1.5 GB · 11:53 28-12' },
  { name: 'ch21_demo_20m_b.mp4', meta: '1920×1080 · 20:00 · 1.5 GB · 10:30 28-12' },
  { name: 'ch21_demo_20m_a.mp4', meta: '1920×1080 · 20:00 · 1.3 GB · 09:46 28-12' },
  { name: 'ch18_demo_5m_b.mp4', meta: '1920×1080 · 05:00 · 316.8 MB · 09:31 16-12' },
  { name: 'ch18_demo_5m_a.mp4', meta: '1920×1080 · 05:00 · 344.0 MB · 14:15 15-12' },
]

export const sampleFrameSets: FrameSet[] = [
  { name: 'ch21_demo_20m_b_skip5', skip: 5, size: '1.3 GB', frames: 2000 },
  { name: 'ch21_demo_20m_a_skip5', skip: 5, size: '1.3 GB', frames: 2000 },
]
