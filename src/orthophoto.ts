import { addProtocol } from 'maplibre-gl'

export const orthophotoProtocol = 'asig'
const firstRequest = orthophotoProtocol + '://'

// The WMS mosaic has a white matte immediately around transparent no-data areas.
// Remove only connected white pixels so bright rooftops keep their original color.
async function removeWhiteMatte(data: ArrayBuffer, signal: AbortSignal): Promise<ArrayBuffer> {
  if (typeof OffscreenCanvas === 'undefined') return data

  const image = await createImageBitmap(new Blob([data], { type: 'image/png' }))
  const { width, height } = image
  const canvas = new OffscreenCanvas(width, height)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) {
    image.close()
    return data
  }
  context.drawImage(image, 0, 0)
  image.close()
  signal.throwIfAborted()

  const frame = context.getImageData(0, 0, width, height)
  const pixels = frame.data
  const queue: number[] = []

  function clearMatte(next: number) {
    const i = next * 4
    if (!pixels[i + 3]) return
    const low = Math.min(pixels[i], pixels[i + 1], pixels[i + 2])
    const high = Math.max(pixels[i], pixels[i + 1], pixels[i + 2])
    if (low < 222 || high - low > 20) return
    pixels[i + 3] = 0
    queue.push(next)
  }

  function clearNeighbors(index: number) {
    if (index % width > 0) clearMatte(index - 1)
    if (index % width < width - 1) clearMatte(index + 1)
    if (index >= width) clearMatte(index - width)
    if (index < width * (height - 1)) clearMatte(index + width)
  }

  for (let index = 0; index < width * height; index += 1) {
    if (pixels[index * 4 + 3] === 0) clearNeighbors(index)
  }
  if (queue.length === 0) return data

  for (let cursor = 0; cursor < queue.length; cursor += 1) clearNeighbors(queue[cursor])
  context.putImageData(frame, 0, 0)
  return (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer()
}

addProtocol(orthophotoProtocol, async ({ url }, controller) => {
  const address = url.slice(firstRequest.length)
  const signal = controller.signal
  let response = await fetch(address, { signal })
  // The public WMS occasionally returns 404 for an otherwise valid tile.
  if (response.status === 404 || response.status >= 500) {
    await response.body?.cancel()
    response = await fetch(address, { signal, cache: 'reload' })
  }
  if (!response.ok) throw new Error(`ASIG orthophoto returned HTTP ${response.status}`)
  const data = await removeWhiteMatte(await response.arrayBuffer(), signal)
  return { data, cacheControl: response.headers.get('cache-control') ?? undefined }
})
