import { useEffect, useState } from 'react'
import type { PixelSettings } from '../types/image'
import { createPixelatedCanvas } from '../utils/pixelate'

export function useImageProcessor(
  source: HTMLImageElement | null,
  settings: PixelSettings,
  renderVersion = 0,
) {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!source) return

    let cancelled = false
    let frame = 0
    const timeout = window.setTimeout(() => {
      setIsProcessing(true)
      frame = window.requestAnimationFrame(() => {
        try {
          const result = createPixelatedCanvas(source, settings, 1600)
          if (!cancelled) {
            setCanvas(result)
            setError(null)
            setIsProcessing(false)
          }
        } catch (processingError) {
          if (!cancelled) {
            setError(
              processingError instanceof Error
                ? processingError.message
                : 'The image could not be processed.',
            )
            setIsProcessing(false)
          }
        }
      })
    }, 20)

    return () => {
      cancelled = true
      window.clearTimeout(timeout)
      window.cancelAnimationFrame(frame)
    }
  }, [source, settings, renderVersion])

  return {
    canvas: source ? canvas : null,
    isProcessing: source ? isProcessing : false,
    error: source ? error : null,
  }
}
