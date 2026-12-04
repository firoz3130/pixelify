export type ArtStyle =
  | 'retro-poster'
  | 'classic'
  | '16bit'
  | 'monochrome'
  | 'gameboy'
  | 'vaporwave'
  | 'custom'

export type ColorMode = 'full' | 'grayscale' | 'limited' | 'custom'

export type OutputResolution = 'original' | '2x' | '4x'

export interface PixelSettings {
  pixelDensity: number
  style: ArtStyle
  colorMode: ColorMode
  contrast: number
  threshold: number
  brightness: number
  saturation: number
  dithering: boolean
  posterLight: string
  posterDark: string
  background: string
  customPalette: [string, string, string, string]
}

export interface ImageFileInfo {
  name: string
  size: number
  width: number
  height: number
}
