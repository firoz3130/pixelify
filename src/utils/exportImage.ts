import type { OutputResolution, PixelSettings } from '../types/image'
import { createExportCanvas } from './pixelate'

const resolutionMultipliers: Record<OutputResolution, number> = {
  original: 1,
  '2x': 2,
  '4x': 4,
}

export function downloadPixelArt(
  source: HTMLImageElement,
  settings: PixelSettings,
  resolution: OutputResolution,
  filename: string,
): Promise<void> {
  const canvas = createExportCanvas(source, settings, resolutionMultipliers[resolution])
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('The image could not be exported as PNG.'))
        return
      }

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      resolve()
    }, 'image/png')
  })
}
