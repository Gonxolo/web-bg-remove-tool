import * as ort from 'onnxruntime-web'

let session = null

export async function initModel(onProgress) {
  if (session) return session

  onProgress?.('Loading model...')

  const modelUrl = `${import.meta.env.BASE_URL}model.onnx`

  session = await ort.InferenceSession.create(modelUrl, {
    executionProviders: ['webgpu', 'webgl', 'wasm'],
  })

  onProgress?.('Ready')
  return session
}

export function getSession() {
  return session
}

export function sigmoid(arr) {
  const len = arr.length
  const out = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    out[i] = 1 / (1 + Math.exp(-arr[i]))
  }
  return out
}
