const $ = (sel) => document.querySelector(sel)
const $$ = (sel) => document.querySelectorAll(sel)

export const elements = {
  dropZone: $('#drop-zone'),
  dropContent: $('#drop-content'),
  fileInput: $('#file-input'),
  loadingOverlay: $('#loading-overlay'),
  statusText: $('#status-text'),
  previewSection: $('#preview-section'),
  uploadPreview: $('#upload-preview'),
  processBtn: $('#process-btn'),
  cancelPreviewBtn: $('#cancel-preview-btn'),
  resultSection: $('#result-section'),
  originalPreview: $('#original-preview'),
  resultCanvas: $('#result-canvas'),
  bgPicker: $('#bg-picker'),
  bgCustom: $('#bg-custom'),
  downloadBtn: $('#download-btn'),
  newImageBtn: $('#new-image-btn'),
}

export function setupDragDrop(onFile) {
  let dragCounter = 0

  elements.dropZone.addEventListener('click', () => {
    elements.fileInput.click()
  })

  elements.fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0]
    if (file) onFile(file)
    e.target.value = ''
  })

  elements.dropZone.addEventListener('dragenter', (e) => {
    e.preventDefault()
    dragCounter++
    if (dragCounter === 1) {
      elements.dropZone.classList.add('drag-over')
    }
  })

  elements.dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault()
    dragCounter--
    if (dragCounter === 0) {
      elements.dropZone.classList.remove('drag-over')
    }
  })

  elements.dropZone.addEventListener('dragover', (e) => {
    e.preventDefault()
  })

  elements.dropZone.addEventListener('drop', (e) => {
    e.preventDefault()
    dragCounter = 0
    elements.dropZone.classList.remove('drag-over')
    const file = e.dataTransfer?.files?.[0]
    if (file && file.type.startsWith('image/')) {
      onFile(file)
    }
  })
}

export function showLoading(status) {
  elements.loadingOverlay.classList.remove('hidden')
  elements.statusText.textContent = status
}

export function hideLoading() {
  elements.loadingOverlay.classList.add('hidden')
}

export function showUploadState() {
  elements.resultSection.classList.add('hidden')
  elements.previewSection.classList.add('hidden')
  elements.dropContent.classList.remove('hidden')
  hideLoading()
}

export function showPreviewState(imageSrc) {
  elements.uploadPreview.src = imageSrc
  elements.previewSection.classList.remove('hidden')
  elements.dropContent.classList.add('hidden')
  elements.resultSection.classList.add('hidden')
  hideLoading()
}

export function showResultState(originalSrc, resultCanvas) {
  elements.originalPreview.src = originalSrc
  const resultCtx = elements.resultCanvas.getContext('2d')
  resultCtx.canvas.width = resultCanvas.width
  resultCtx.canvas.height = resultCanvas.height
  resultCtx.drawImage(resultCanvas, 0, 0)

  elements.resultSection.classList.remove('hidden')
  elements.previewSection.classList.add('hidden')
  elements.dropContent.classList.add('hidden')
  hideLoading()
}

export function setupControls(onChange) {
  elements.bgPicker.addEventListener('change', () => {
    const val = elements.bgPicker.value
    if (val === 'custom') {
      elements.bgCustom.classList.remove('hidden')
      onChange(elements.bgCustom.value)
    } else {
      elements.bgCustom.classList.add('hidden')
      onChange(val)
    }
  })

  elements.bgCustom.addEventListener('input', () => {
    onChange(elements.bgCustom.value)
  })
}

