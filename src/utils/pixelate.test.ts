// Runtime validation coverage for retro-poster rendering and PNG export sizing.
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PixelSettings } from '../types/image'
import { createExportCanvas, createPixelatedCanvas } from './pixelate'

interface PixelSource {
  naturalWidth: number
  naturalHeight: number
  pixels: Uint8ClampedArray
}

class MockCanvasContext {
  pixels = new Uint8ClampedArray(4)
  fillStyle = '#000000'
  globalCompositeOperation: GlobalCompositeOperation = 'source-over'
  imageSmoothingEnabled = true
  private readonly canvas: MockCanvas

  constructor(canvas: MockCanvas) {
    this.canvas = canvas
  }

  reset() {
    this.pixels = new Uint8ClampedArray(this.canvas.width * this.canvas.height * 4)
  }

  drawImage(
    source: PixelSource | MockCanvas,
    _x: number,
    _y: number,
    width: number,
    height: number,
  ) {
    const sourceWidth = source instanceof MockCanvas ? source.width : source.naturalWidth
    const sourceHeight = source instanceof MockCanvas ? source.height : source.naturalHeight
    const sourcePixels = source instanceof MockCanvas
      ? source.context.pixels
      : source.pixels

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const fromX = Math.min(sourceWidth - 1, Math.floor(((x + 0.5) * sourceWidth) / width))
        const fromY = Math.min(sourceHeight - 1, Math.floor(((y + 0.5) * sourceHeight) / height))
        const fromIndex = (fromY * sourceWidth + fromX) * 4
        const toIndex = (y * this.canvas.width + x) * 4
        this.pixels.set(sourcePixels.slice(fromIndex, fromIndex + 4), toIndex)
      }
    }
  }

  getImageData() {
    return {
      data: new Uint8ClampedArray(this.pixels),
      width: this.canvas.width,
      height: this.canvas.height,
    }
  }

  putImageData(imageData: { data: Uint8ClampedArray }) {
    this.pixels = new Uint8ClampedArray(imageData.data)
  }

  fillRect() {
    const color = this.fillStyle.startsWith('#')
      ? Number.parseInt(this.fillStyle.slice(1), 16)
      : 0
    const red = (color >> 16) & 255
    const green = (color >> 8) & 255
    const blue = color & 255

    for (let index = 0; index < this.pixels.length; index += 4) {
      if (this.globalCompositeOperation === 'destination-over' && this.pixels[index + 3] !== 0) {
        continue
      }
      this.pixels[index] = red
      this.pixels[index + 1] = green
      this.pixels[index + 2] = blue
      this.pixels[index + 3] = 255
    }
  }
}

class MockCanvas {
  private currentWidth = 1
  private currentHeight = 1
  readonly context = new MockCanvasContext(this)

  get width() {
    return this.currentWidth
  }

  set width(value: number) {
    this.currentWidth = value
    this.context.reset()
  }

  get height() {
    return this.currentHeight
  }

  set height(value: number) {
    this.currentHeight = value
    this.context.reset()
  }

  getContext() {
    return this.context as unknown as CanvasRenderingContext2D
  }
}

const settings: PixelSettings = {
  pixelDensity: 48,
  style: 'retro-poster',
  colorMode: 'full',
  contrast: 0,
  threshold: 128,
  brightness: 0,
  saturation: 0,
  dithering: false,
  posterLight: '#f2d98b',
  posterDark: '#11130d',
  background: 'transparent',
  customPalette: ['#142034', '#476788', '#e7a58d', '#f2dfba'],
}

function createSource(width: number, height: number, luminances: number[]): PixelSource {
  const pixels = new Uint8ClampedArray(width * height * 4)
  luminances.forEach((value, index) => {
    pixels[index * 4] = value
    pixels[index * 4 + 1] = value
    pixels[index * 4 + 2] = value
    pixels[index * 4 + 3] = 255
  })
  return { naturalWidth: width, naturalHeight: height, pixels }
}

function pixels(canvas: HTMLCanvasElement) {
  const result = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
  return result.data
}

function colorsOf(canvas: HTMLCanvasElement) {
  const data = pixels(canvas)
  const colors = new Set<string>()
  for (let index = 0; index < data.length; index += 4) {
    colors.add(`${data[index]},${data[index + 1]},${data[index + 2]}`)
  }
  return colors
}

function render(source: PixelSource, pixelSettings: PixelSettings = settings) {
  return createPixelatedCanvas(
    source as unknown as HTMLImageElement,
    pixelSettings,
    Math.max(source.naturalWidth, source.naturalHeight),
  )
}

describe('retro-poster image processing', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('maps thresholded grayscale pixels to the selected two-color palette', () => {
    vi.stubGlobal('document', { createElement: () => new MockCanvas() })
    const source = createSource(4, 1, [40, 100, 160, 230])
    const output = render(source)
    const data = pixels(output)

    expect(colorsOf(output)).toEqual(new Set(['17,19,13', '242,217,139']))
    expect([data[0], data[4], data[8], data[12]]).toEqual([17, 17, 242, 242])

    const differentThreshold = render(source, { ...settings, threshold: 180 })
    const differentData = pixels(differentThreshold)
    expect([differentData[0], differentData[4], differentData[8], differentData[12]])
      .toEqual([17, 17, 17, 242])

    const customPalette = render(source, {
      ...settings,
      posterLight: '#ff3344',
      posterDark: '#102030',
    })
    expect(colorsOf(customPalette)).toEqual(new Set(['16,32,48', '255,51,68']))
  })

  it('produces a visibly different texture when error-diffusion dithering is enabled', () => {
    vi.stubGlobal('document', { createElement: () => new MockCanvas() })
    const gradient = createSource(
      12,
      8,
      Array.from({ length: 96 }, (_, index) => 70 + (index % 12) * 15),
    )
    const plain = pixels(render(gradient))
    const dithered = pixels(render(gradient, { ...settings, dithering: true }))

    expect(dithered).not.toEqual(plain)
  })

  it('uses larger blocks at lower pixel density and preserves export aspect ratio', () => {
    vi.stubGlobal('document', { createElement: () => new MockCanvas() })
    const checkerboard = createSource(
      32,
      32,
      Array.from({ length: 1024 }, (_, index) => ((index % 32 + Math.floor(index / 32)) % 2) * 255),
    )
    const coarse = render(checkerboard, { ...settings, pixelDensity: 1 })
    const detailed = render(checkerboard, { ...settings, pixelDensity: 48 })

    expect(colorsOf(coarse).size).toBeLessThan(colorsOf(detailed).size)

    const portrait = createSource(16, 24, Array.from({ length: 384 }, () => 180))
    const exported = createExportCanvas(
      portrait as unknown as HTMLImageElement,
      settings,
      2,
    )
    expect([exported.width, exported.height]).toEqual([32, 48])
  })
})
