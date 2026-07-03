import './style.css'
import { initModel, getSession, sigmoid } from './model.js'
import { loadImage, preprocess, postprocess, compose, downloadCanvas } from './image.js'
import {
  elements,
  setupDragDrop,
  showLoading,
  hideLoading,
  showUploadState,
  showPreviewState,
  showResultState,
  setupControls,
} from './ui.js'

let selectedFile = null
let currentImageSrc = null
let currentImage = null
let currentMask = null
let currentOrigW = 0
let currentOrigH = 0
let currentBgColor = 'transparent'

function reRender() {
  if (!currentImage || !currentMask) return
  const canvas = compose(currentImage, currentMask, currentOrigW, currentOrigH, currentBgColor)
  const resultCtx = elements.resultCanvas.getContext('2d')
  resultCtx.canvas.width = canvas.width
  resultCtx.canvas.height = canvas.height
  resultCtx.drawImage(canvas, 0, 0)
}

function setBgColor(color) {
  currentBgColor = color
  reRender()
}

function handleReset() {
  if (currentImageSrc) {
    URL.revokeObjectURL(currentImageSrc)
  }
  selectedFile = null
  currentImageSrc = null
  currentImage = null
  currentMask = null
  currentOrigW = 0
  currentOrigH = 0
  showUploadState()
}

function handleFile(file) {
  if (!file.type.startsWith('image/')) {
    showLoading('Please select an image file')
    setTimeout(hideLoading, 1500)
    return
  }
  
  // Revoke previous URL if any
  if (currentImageSrc) {
    URL.revokeObjectURL(currentImageSrc)
  }

  selectedFile = file
  currentImageSrc = URL.createObjectURL(file)
  showPreviewState(currentImageSrc)
}

async function handleProcess() {
  if (!selectedFile) return

  showLoading('Loading model...')

  try {
    await initModel((msg) => showLoading(msg))
  } catch (err) {
    showLoading(`Failed to load model: ${err.message}`)
    return
  }

  showLoading('Processing image...')

  try {
    const img = await loadImage(selectedFile)
    currentOrigW = img.naturalWidth
    currentOrigH = img.naturalHeight

    const tensor = await preprocess(img)
    const session = getSession()
    const feeds = { [session.inputNames[0]]: tensor }
    const results = await session.run(feeds)
    const outputName = session.outputNames[0]
    const logits = results[outputName].data

    const maskFloat = sigmoid(logits)
    currentMask = postprocess(maskFloat, currentOrigW, currentOrigH)
    currentImage = img

    const canvas = compose(img, currentMask, currentOrigW, currentOrigH, currentBgColor)
    showResultState(currentImageSrc, canvas)
  } catch (err) {
    showLoading(`Error: ${err.message}`)
  }
}

elements.downloadBtn.addEventListener('click', () => {
  if (!currentImage || !currentMask) return
  const canvas = compose(currentImage, currentMask, currentOrigW, currentOrigH, currentBgColor)
  downloadCanvas(canvas)
})

elements.processBtn.addEventListener('click', handleProcess)
elements.cancelPreviewBtn.addEventListener('click', handleReset)
elements.newImageBtn.addEventListener('click', handleReset)

setupDragDrop(handleFile)
setupControls(setBgColor)
