import * as ort from 'onnxruntime-web'

const MODEL_SIZE = 512

const MEAN = [0.485, 0.456, 0.406]
const STD = [0.229, 0.224, 0.225]

export function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to decode image'))
    img.src = URL.createObjectURL(file)
  })
}

export async function preprocess(image) {
  const canvas = document.createElement('canvas')
  canvas.width = MODEL_SIZE
  canvas.height = MODEL_SIZE
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0, MODEL_SIZE, MODEL_SIZE)

  const imageData = ctx.getImageData(0, 0, MODEL_SIZE, MODEL_SIZE)
  const { data } = imageData

  const float32Data = new Float32Array(3 * MODEL_SIZE * MODEL_SIZE)

  for (let i = 0; i < MODEL_SIZE * MODEL_SIZE; i++) {
    const r = data[i * 4] / 255
    const g = data[i * 4 + 1] / 255
    const b = data[i * 4 + 2] / 255

    float32Data[i] = (r - MEAN[0]) / STD[0]
    float32Data[MODEL_SIZE * MODEL_SIZE + i] = (g - MEAN[1]) / STD[1]
    float32Data[2 * MODEL_SIZE * MODEL_SIZE + i] = (b - MEAN[2]) / STD[2]
  }

  const tensor = new ort.Tensor('float32', float32Data, [1, 3, MODEL_SIZE, MODEL_SIZE])
  return tensor
}

export function postprocess(maskFloat, origWidth, origHeight) {
  const srcCanvas = document.createElement('canvas')
  srcCanvas.width = MODEL_SIZE
  srcCanvas.height = MODEL_SIZE
  const srcCtx = srcCanvas.getContext('2d')
  const srcImageData = srcCtx.createImageData(MODEL_SIZE, MODEL_SIZE)
  for (let i = 0; i < MODEL_SIZE * MODEL_SIZE; i++) {
    const val = Math.round(maskFloat[i] * 255)
    srcImageData.data[i * 4] = val
    srcImageData.data[i * 4 + 1] = val
    srcImageData.data[i * 4 + 2] = val
    srcImageData.data[i * 4 + 3] = 255
  }
  srcCtx.putImageData(srcImageData, 0, 0)

  const dstCanvas = document.createElement('canvas')
  dstCanvas.width = origWidth
  dstCanvas.height = origHeight
  const dstCtx = dstCanvas.getContext('2d')
  dstCtx.imageSmoothingEnabled = true
  dstCtx.imageSmoothingQuality = 'high'
  dstCtx.drawImage(srcCanvas, 0, 0, origWidth, origHeight)

  const dstImageData = dstCtx.getImageData(0, 0, origWidth, origHeight)
  const dstMask = new Uint8Array(origWidth * origHeight)
  for (let i = 0; i < origWidth * origHeight; i++) {
    dstMask[i] = dstImageData.data[i * 4]
  }

  return dstMask
}

export function compose(image, mask, w, h, bgColor) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  ctx.drawImage(image, 0, 0, w, h)
  const imageData = ctx.getImageData(0, 0, w, h)
  for (let i = 0; i < w * h; i++) {
    imageData.data[i * 4 + 3] = mask[i]
  }
  ctx.putImageData(imageData, 0, 0)

  if (bgColor && bgColor !== 'transparent') {
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
  }

  return canvas
}

export function downloadCanvas(canvas, filename = 'bg-removed.png') {
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, 'image/png')
}
