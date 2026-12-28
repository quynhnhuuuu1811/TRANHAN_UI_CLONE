/** Xuất khung hình minh hoạ (SVG) thành ảnh JPG rồi tải về. */
export async function downloadFrame(svg: SVGSVGElement, filename: string) {
  const copy = svg.cloneNode(true) as SVGSVGElement
  copy.setAttribute('width', '1600')
  copy.setAttribute('height', '900')
  const image = new Image()
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
  await image.decode()

  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 900
  canvas.getContext('2d')!.drawImage(image, 0, 0)

  const link = document.createElement('a')
  link.href = canvas.toDataURL('image/jpeg', 0.92)
  link.download = filename
  link.click()
}
