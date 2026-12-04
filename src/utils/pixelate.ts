import type { PixelSettings } from '../types/image'

type RGB = [number, number, number]
type Palette = RGB[]

const limitedPalette: Palette = [
  [20, 18, 30],
  [67, 55, 85],
  [139, 113, 142],
  [219, 180, 160],
  [250, 225, 194],
  [239, 112, 113],
  [103, 169, 164],
  [78, 111, 158],
]

const gameboyPalette: Palette = [
  [15, 56, 15],
  [48, 98, 48],
  [139, 172, 15],
  [155, 188, 15],
]

const vaporwavePalette: Palette = [
  [30, 18, 60],
  [92, 42, 139],
  [225, 75, 156],
  [60, 211, 210],
  [255, 177, 108],
]

function hexToRgb(hex: string): RGB {
  const normalized = hex.replace('#', '')
  const value = Number.parseInt(normalized, 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function luminance(red: number, green: number, blue: number) {
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function closestColor(color: RGB, palette: Palette): RGB {
  return palette.reduce((closest, candidate) => {
    const distance = color.reduce(
      (sum, channel, index) => sum + (channel - candidate[index]) ** 2,
      0,
    )
    const closestDistance = color.reduce(
      (sum, channel, index) => sum + (channel - closest[index]) ** 2,
      0,
    )
    return distance < closestDistance ? candidate : closest
  }, palette[0])
}

function getPalette(settings: PixelSettings): Palette | null {
  if (settings.style === 'retro-poster') {
    return [hexToRgb(settings.posterDark), hexToRgb(settings.posterLight)]
  }
  if (settings.style === 'gameboy') return gameboyPalette
  if (settings.style === 'vaporwave') return vaporwavePalette
  if (settings.style === '16bit') return limitedPalette
  if (settings.style === 'monochrome') return [[17, 19, 13], [245, 245, 240]]
  if (settings.colorMode === 'grayscale') return null
  if (settings.colorMode === 'limited') return limitedPalette
  if (settings.colorMode === 'custom') {
    return settings.customPalette.map(hexToRgb)
  }
  return null
}

function diffuseError(
  values: Float32Array,
  alpha: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  error: number,
) {
  const nextRow = y + 1
  const nextIndex = y * width + x

  if (x + 1 < width && alpha[(nextIndex + 1) * 4 + 3] !== 0) {
    values[nextIndex + 1] += error * (7 / 16)
  }
  if (nextRow >= height) return

  const belowIndex = nextRow * width + x
  if (x > 0 && alpha[(belowIndex - 1) * 4 + 3] !== 0) {
    values[belowIndex - 1] += error * (3 / 16)
  }
  if (alpha[belowIndex * 4 + 3] !== 0) {
    values[belowIndex] += error * (5 / 16)
  }
  if (x + 1 < width && alpha[(belowIndex + 1) * 4 + 3] !== 0) {
    values[belowIndex + 1] += error * (1 / 16)
  }
}

function transformPixels(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: PixelSettings,
) {
  const imageData = context.getImageData(0, 0, width, height)
  const { data } = imageData
  const palette = getPalette(settings)
  const contrast = Math.max(-100, Math.min(100, settings.contrast))
  const contrastFactor = (259 * (contrast + 255)) / (255 * (259 - contrast))
  const saturation = 1 + settings.saturation / 100
  const brightness = settings.brightness * 1.5
  const isTwoTone = settings.style === 'retro-poster' || settings.style === 'monochrome'
  const threshold = Math.max(0, Math.min(255, settings.threshold))
  const twoToneValues = isTwoTone ? new Float32Array(width * height) : null
  const paletteErrors = settings.dithering && palette && !isTwoTone
    ? new Float32Array(width * height)
    : null

  for (let index = 0; index < data.length; index += 4) {
    const alpha = data[index + 3]
    if (alpha === 0) continue

    let red = Math.max(0, Math.min(255, contrastFactor * (data[index] - 128) + 128 + brightness))
    let green = Math.max(0, Math.min(255, contrastFactor * (data[index + 1] - 128) + 128 + brightness))
    let blue = Math.max(0, Math.min(255, contrastFactor * (data[index + 2] - 128) + 128 + brightness))
    const gray = luminance(red, green, blue)

    if (isTwoTone && twoToneValues) {
      twoToneValues[index / 4] = gray
      continue
    }

    if (settings.colorMode === 'grayscale') {
      red = gray
      green = gray
      blue = gray
    } else {
      red = Math.max(0, Math.min(255, gray + (red - gray) * saturation))
      green = Math.max(0, Math.min(255, gray + (green - gray) * saturation))
      blue = Math.max(0, Math.min(255, gray + (blue - gray) * saturation))
    }

    if (palette && !paletteErrors) {
      const color = closestColor([red, green, blue], palette)
      data[index] = color[0]
      data[index + 1] = color[1]
      data[index + 2] = color[2]
    } else {
      data[index] = red
      data[index + 1] = green
      data[index + 2] = blue
    }
  }

  if (twoToneValues) {
    const dark = hexToRgb(
      settings.style === 'retro-poster' ? settings.posterDark : '#11130d',
    )
    const light = hexToRgb(
      settings.style === 'retro-poster' ? settings.posterLight : '#f5f5f0',
    )

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const pixelIndex = y * width + x
        const dataIndex = pixelIndex * 4
        if (data[dataIndex + 3] === 0) continue

        const current = twoToneValues[pixelIndex]
        const color = current >= threshold ? light : dark
        data[dataIndex] = color[0]
        data[dataIndex + 1] = color[1]
        data[dataIndex + 2] = color[2]

        if (settings.dithering) {
          diffuseError(
            twoToneValues,
            data,
            width,
            height,
            x,
            y,
            current - (current >= threshold ? 255 : 0),
          )
        }
      }
    }
  } else if (paletteErrors && palette) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const pixelIndex = y * width + x
        const dataIndex = pixelIndex * 4
        if (data[dataIndex + 3] === 0) continue

        const adjustment = paletteErrors[pixelIndex]
        const red = Math.max(0, Math.min(255, data[dataIndex] + adjustment))
        const green = Math.max(0, Math.min(255, data[dataIndex + 1] + adjustment))
        const blue = Math.max(0, Math.min(255, data[dataIndex + 2] + adjustment))
        const color = closestColor([red, green, blue], palette)
        data[dataIndex] = color[0]
        data[dataIndex + 1] = color[1]
        data[dataIndex + 2] = color[2]
        diffuseError(
          paletteErrors,
          data,
          width,
          height,
          x,
          y,
          luminance(red, green, blue) - luminance(...color),
        )
      }
    }
  }

  context.putImageData(imageData, 0, 0)
}

function pixelate(
  source: HTMLImageElement,
  settings: PixelSettings,
  width: number,
  height: number,
): HTMLCanvasElement {
  const pixelScale = Math.max(width, height) / 1000
  const blockSize = Math.max(1, Math.round((49 - settings.pixelDensity) * pixelScale))
  const pixelWidth = Math.max(1, Math.ceil(width / blockSize))
  const pixelHeight = Math.max(1, Math.ceil(height / blockSize))

  const workingCanvas = document.createElement('canvas')
  workingCanvas.width = pixelWidth
  workingCanvas.height = pixelHeight
  const workingContext = workingCanvas.getContext('2d', { willReadFrequently: true })
  if (!workingContext) throw new Error('Your browser could not start the image processor.')

  workingContext.imageSmoothingEnabled = true
  workingContext.drawImage(source, 0, 0, pixelWidth, pixelHeight)
  transformPixels(workingContext, pixelWidth, pixelHeight, settings)

  const outputCanvas = document.createElement('canvas')
  outputCanvas.width = width
  outputCanvas.height = height
  const outputContext = outputCanvas.getContext('2d')
  if (!outputContext) throw new Error('Your browser could not create the image preview.')

  outputContext.imageSmoothingEnabled = false
  outputContext.drawImage(workingCanvas, 0, 0, width, height)

  const background = settings.background !== 'transparent'
    ? settings.background
    : settings.style === 'retro-poster'
      ? settings.posterLight
      : settings.style === 'monochrome'
        ? '#f5f5f0'
        : 'transparent'

  if (background !== 'transparent') {
    outputContext.globalCompositeOperation = 'destination-over'
    outputContext.fillStyle = background
    outputContext.fillRect(0, 0, width, height)
  }

  return outputCanvas
}

export function createPixelatedCanvas(
  source: HTMLImageElement,
  settings: PixelSettings,
  maxOutputEdge: number,
): HTMLCanvasElement {
  const scale = Math.min(1, maxOutputEdge / Math.max(source.naturalWidth, source.naturalHeight))
  const width = Math.max(1, Math.round(source.naturalWidth * scale))
  const height = Math.max(1, Math.round(source.naturalHeight * scale))
  return pixelate(source, settings, width, height)
}

export function createExportCanvas(
  source: HTMLImageElement,
  settings: PixelSettings,
  resolutionMultiplier: number,
): HTMLCanvasElement {
  const outputWidth = source.naturalWidth * resolutionMultiplier
  const outputHeight = source.naturalHeight * resolutionMultiplier
  const edgeScale = Math.min(1, 8192 / Math.max(outputWidth, outputHeight))
  const areaScale = Math.min(
    1,
    Math.sqrt(32_000_000 / (outputWidth * outputHeight)),
  )
  const outputScale = Math.min(edgeScale, areaScale)
  const width = Math.max(1, Math.round(outputWidth * outputScale))
  const height = Math.max(1, Math.round(outputHeight * outputScale))
  return pixelate(source, settings, width, height)
}
