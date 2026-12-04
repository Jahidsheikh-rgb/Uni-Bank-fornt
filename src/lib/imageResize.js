/**
 * Centre-crops an image file to a square and re-encodes it as JPEG (≤ maxBytes).
 * Re-encoding also strips EXIF/location metadata from the photo before it leaves the device.
 */
export async function squareAvatar(file, { size = 256, maxBytes = 300 * 1024 } = {}) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('decode'))
      i.src = url
    })
    const side = Math.min(img.naturalWidth, img.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, size, size)
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size)
    for (const q of [0.88, 0.78, 0.66, 0.5]) {
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', q))
      if (blob && blob.size <= maxBytes) return blob
    }
    throw new Error('too-large')
  } finally {
    URL.revokeObjectURL(url)
  }
}
