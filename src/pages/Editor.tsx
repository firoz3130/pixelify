import {
  ArrowLeft,
  Check,
  ChevronDown,
  Download,
  FileImage,
  ImagePlus,
  LoaderCircle,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useImageProcessor } from '../hooks/useImageProcessor'
import type {
  ArtStyle,
  ColorMode,
  ImageFileInfo,
  OutputResolution,
  PixelSettings,
} from '../types/image'
import { downloadPixelArt } from '../utils/exportImage'

interface EditorProps {
  onHome: () => void
}

const initialSettings: PixelSettings = {
  pixelDensity: 32,
  style: 'retro-poster',
  colorMode: 'full',
  contrast: 18,
  threshold: 132,
  brightness: 0,
  saturation: 0,
  dithering: true,
  posterLight: '#F2D98B',
  posterDark: '#11130D',
  background: 'transparent',
  customPalette: ['#142034', '#476788', '#e7a58d', '#f2dfba'],
}

const styles: { id: ArtStyle; title: string; caption: string; swatches: string[] }[] = [
  { id: 'retro-poster', title: 'Retro poster', caption: 'Two-tone print', swatches: ['#11130d', '#f2d98b'] },
  { id: 'classic', title: 'Classic', caption: '8-bit original', swatches: ['#e87983', '#5a6fa5', '#f1c798'] },
  { id: '16bit', title: '16-bit', caption: 'Arcade color', swatches: ['#2b2740', '#83678e', '#e4b7a5'] },
  { id: 'monochrome', title: 'Mono', caption: 'Black & white', swatches: ['#272727', '#878787', '#e1e1e1'] },
  { id: 'gameboy', title: 'Gameboy', caption: 'Pocket green', swatches: ['#173d27', '#497545', '#b5c84f'] },
  { id: 'vaporwave', title: 'Vaporwave', caption: 'After hours', swatches: ['#42316f', '#e35b9c', '#66d5d3'] },
  { id: 'custom', title: 'Custom', caption: 'Your palette', swatches: ['#142034', '#476788', '#e7a58d'] },
]

const styleColorMode: Record<ArtStyle, ColorMode> = {
  'retro-poster': 'full',
  classic: 'full',
  '16bit': 'limited',
  monochrome: 'grayscale',
  gameboy: 'full',
  vaporwave: 'full',
  custom: 'custom',
}

const validTypes = ['image/png', 'image/jpeg', 'image/webp']
const maxFileSize = 20 * 1024 * 1024
const maxImagePixels = 60_000_000

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDimensions(width: number, height: number) {
  return `${width.toLocaleString()} × ${height.toLocaleString()}`
}

export default function Editor({ onHome }: EditorProps) {
  const [settings, setSettings] = useState<PixelSettings>(initialSettings)
  const [source, setSource] = useState<HTMLImageElement | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [imageInfo, setImageInfo] = useState<ImageFileInfo | null>(null)
  const [resolution, setResolution] = useState<OutputResolution>('original')
  const [loadingImage, setLoadingImage] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'compare' | 'original' | 'result'>('compare')
  const [comparePosition, setComparePosition] = useState(50)
  const [zoom, setZoom] = useState(1)
  const [renderVersion, setRenderVersion] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const previewRef = useRef<HTMLCanvasElement>(null)
  const { canvas, isProcessing, error: processingError } = useImageProcessor(
    source,
    settings,
    renderVersion,
  )

  useEffect(() => {
    if (!imageUrl) return
    return () => URL.revokeObjectURL(imageUrl)
  }, [imageUrl])

  useEffect(() => {
    const preview = previewRef.current
    if (!canvas || !preview) return
    preview.width = canvas.width
    preview.height = canvas.height
    const context = preview.getContext('2d')
    if (context) context.drawImage(canvas, 0, 0)
  }, [canvas])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const loadFile = useCallback((file: File) => {
    setFileError(null)
    if (!validTypes.includes(file.type)) {
      setFileError('That format is not supported. Choose a PNG, JPG, or WebP image.')
      return
    }
    if (file.size > maxFileSize) {
      setFileError('This image is over 20 MB. Choose a smaller file to continue.')
      return
    }

    setLoadingImage(true)
    const url = URL.createObjectURL(file)
    const image = new window.Image()
    image.onload = () => {
      if (image.naturalWidth * image.naturalHeight > maxImagePixels) {
        URL.revokeObjectURL(url)
        setLoadingImage(false)
        setFileError('This image has too many pixels to process safely. Try a smaller image.')
        return
      }
      setSource(image)
      setImageUrl(url)
      setImageInfo({
        name: file.name,
        size: file.size,
        width: image.naturalWidth,
        height: image.naturalHeight,
      })
      setResolution('original')
      setViewMode('compare')
      setComparePosition(50)
      setZoom(1)
      setLoadingImage(false)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      setLoadingImage(false)
      setFileError('We couldn’t read that image. It may be damaged or unsupported.')
    }
    image.src = url
  }, [])

  const updateSetting = <K extends keyof PixelSettings>(key: K, value: PixelSettings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }))
  }

  const selectStyle = (style: ArtStyle) => {
    setSettings((current) => ({
      ...current,
      style,
      colorMode: styleColorMode[style],
    }))
  }

  const selectColorMode = (colorMode: ColorMode) => {
    setSettings((current) => ({
      ...current,
      colorMode,
      style: colorMode === 'grayscale' ? 'monochrome' : 'custom',
    }))
  }

  const reset = () => {
    setSettings(initialSettings)
    setResolution('original')
    setComparePosition(50)
    setViewMode('compare')
    setToast('Settings reset to the original look.')
  }

  const applyChanges = () => {
    setRenderVersion((version) => version + 1)
    setToast('Your changes are ready in the preview.')
  }

  const download = async () => {
    if (!source) return
    const baseName = imageInfo?.name.replace(/\.[^.]+$/, '') || 'portrait'
    try {
      await downloadPixelArt(
        source,
        settings,
        resolution,
        `pixelify-${settings.style}-${baseName}.png`,
      )
      setToast('Your pixel art PNG is on its way.')
    } catch (downloadError) {
      setFileError(
        downloadError instanceof Error ? downloadError.message : 'The PNG could not be exported.',
      )
    }
  }

  const hasImage = Boolean(source && imageUrl)

  return (
    <main className="editor-page">
      <header className="editor-header">
        <div className="editor-header-left">
          <button className="icon-button back-button" onClick={onHome} aria-label="Back to home">
            <ArrowLeft size={17} />
          </button>
          <a className="brand" href="#" onClick={(event) => { event.preventDefault(); onHome() }}>
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /><span /></span>
            <span>pixelify</span>
          </a>
          <span className="editor-divider" />
          <span className="studio-title">THE STUDIO</span>
        </div>
        <div className="editor-header-right">
          <span className="local-badge"><ShieldCheck size={14} /> SAVED LOCALLY</span>
          <button className="button button-dark export-top" disabled={!hasImage} onClick={download}>
            <Download size={15} /> Export PNG
          </button>
        </div>
      </header>

      <div className="editor-layout">
        <aside className="editor-sidebar">
          <div className="panel-title-row">
            <div>
              <span className="panel-overline">01 / YOUR CANVAS</span>
              <h2>Start with a photo</h2>
            </div>
            {hasImage && (
              <button className="icon-button small-icon" onClick={() => fileInput.current?.click()} aria-label="Replace image">
                <ImagePlus size={16} />
              </button>
            )}
          </div>

          <input
            ref={fileInput}
            className="visually-hidden"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) loadFile(file)
              event.target.value = ''
            }}
          />

          <button
            className={`upload-zone ${dragging ? 'is-dragging' : ''} ${hasImage ? 'has-image' : ''}`}
            onClick={() => fileInput.current?.click()}
            onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              const file = event.dataTransfer.files[0]
              if (file) loadFile(file)
            }}
            type="button"
          >
            <span className="upload-icon">{loadingImage ? <LoaderCircle className="spin" size={20} /> : hasImage ? <FileImage size={20} /> : <Upload size={19} />}</span>
            <span className="upload-title">{loadingImage ? 'Opening your photo…' : hasImage ? 'Replace your photo' : 'Drop a photo here'}</span>
            <span className="upload-hint">{hasImage ? 'or click to choose another' : 'or click to browse your files'}</span>
            <span className="format-pills"><span>PNG</span><span>JPG</span><span>WEBP</span></span>
          </button>

          {fileError && (
            <div className="error-message" role="alert">
              <span>{fileError}</span>
              <button className="icon-button small-icon" onClick={() => setFileError(null)} aria-label="Dismiss error"><X size={14} /></button>
            </div>
          )}

          {imageInfo ? (
            <div className="file-card">
              <div className="file-thumb"><img src={imageUrl ?? undefined} alt="" /></div>
              <div className="file-meta">
                <span className="file-name" title={imageInfo.name}>{imageInfo.name}</span>
                <span>{formatBytes(imageInfo.size)} <i /> {formatDimensions(imageInfo.width, imageInfo.height)}</span>
              </div>
              <button className="icon-button small-icon file-remove" onClick={() => {
                setSource(null)
                setImageUrl(null)
                setImageInfo(null)
                setFileError(null)
              }} aria-label="Remove image"><X size={15} /></button>
            </div>
          ) : (
            <div className="upload-tip">
              <span className="tip-star">✳</span>
              <p>Good things come in all sizes.<br /><span>Files up to 20 MB · kept on your device</span></p>
            </div>
          )}

          <div className="sidebar-bottom">
            <ShieldCheck size={15} />
            <span>PRIVATE BY DESIGN</span>
            <span className="sidebar-bottom-dot" />
            <span>NOTHING UPLOADED</span>
          </div>
        </aside>

        <section className="preview-panel">
          <div className="preview-toolbar">
            <div className="preview-heading">
              <span className="panel-overline">02 / LIVE PREVIEW</span>
              <span className="preview-name">{imageInfo?.name ?? 'Your canvas is waiting'}</span>
            </div>
            <div className="preview-actions">
              <div className="view-switch" role="group" aria-label="Preview mode">
                <button className={viewMode === 'original' ? 'selected' : ''} onClick={() => setViewMode('original')} disabled={!hasImage}>Original</button>
                <button className={viewMode === 'compare' ? 'selected' : ''} onClick={() => setViewMode('compare')} disabled={!hasImage}>Compare</button>
                <button className={viewMode === 'result' ? 'selected' : ''} onClick={() => setViewMode('result')} disabled={!hasImage}>Pixel art</button>
              </div>
              <span className="toolbar-divider" />
              <button className="icon-button zoom-button" onClick={() => setZoom((current) => Math.max(0.6, +(current - 0.2).toFixed(1)))} disabled={!hasImage || zoom <= 0.6} aria-label="Zoom out"><Minus size={15} /></button>
              <span className="zoom-value">{Math.round(zoom * 100)}%</span>
              <button className="icon-button zoom-button" onClick={() => setZoom((current) => Math.min(1.8, +(current + 0.2).toFixed(1)))} disabled={!hasImage || zoom >= 1.8} aria-label="Zoom in"><Plus size={15} /></button>
            </div>
          </div>

          <div className="preview-workspace">
            {hasImage ? (
              <>
                <div className="preview-stage-scroll">
                  <div
                    className={`preview-stage ${!canvas || isProcessing ? 'processing' : ''}`}
                    style={{
                      aspectRatio: `${source!.naturalWidth} / ${source!.naturalHeight}`,
                      transform: `scale(${zoom})`,
                    }}
                  >
                    {canvas && <canvas ref={previewRef} className="processed-image" />}
                    {imageUrl && (
                      <img
                        className={`original-image ${viewMode === 'original' ? 'show-original' : ''}`}
                        src={imageUrl}
                        alt="Original photo"
                        style={{
                          clipPath:
                            viewMode === 'original'
                              ? 'inset(0 0 0 0)'
                              : viewMode === 'compare'
                                ? `inset(0 ${100 - comparePosition}% 0 0)`
                                : 'inset(0 100% 0 0)',
                        }}
                      />
                    )}
                    {viewMode === 'compare' && (
                      <div className="comparison-line" style={{ left: `${comparePosition}%` }}>
                        <span className="comparison-handle"><span>‹</span><span>›</span></span>
                      </div>
                    )}
                    {(!canvas || isProcessing) && (
                      <div className="preview-loading"><LoaderCircle className="spin" size={22} /><span>Making pixels…</span></div>
                    )}
                  </div>
                </div>
                {viewMode === 'compare' && (
                  <input
                    className="comparison-slider"
                    aria-label="Before and after comparison"
                    type="range"
                    min="0"
                    max="100"
                    value={comparePosition}
                    onChange={(event) => setComparePosition(Number(event.target.value))}
                  />
                )}
                <div className="preview-footnote">
                  <span><span className="status-dot" /> {processingError ? 'PROCESSING ISSUE' : isProcessing ? 'UPDATING PREVIEW' : 'LIVE PREVIEW'}</span>
                  {processingError ? <span className="preview-error">{processingError}</span> : <span>NEAREST-NEIGHBOR · {canvas ? formatDimensions(canvas.width, canvas.height) : '—'}</span>}
                </div>
              </>
            ) : (
              <div className="empty-preview">
                <div className="empty-art">
                  <div className="empty-art-sun" />
                  <div className="empty-art-mountain mountain-one" />
                  <div className="empty-art-mountain mountain-two" />
                  <div className="empty-art-water" />
                  <span className="empty-art-pixel pixel-one" />
                  <span className="empty-art-pixel pixel-two" />
                  <span className="empty-art-pixel pixel-three" />
                </div>
                <span className="empty-kicker">A LITTLE SPACE FOR YOUR NEXT BIG IDEA</span>
                <h2>Your masterpiece<br />starts with a photo.</h2>
                <p>Drop in a favorite and watch it find a whole new personality.</p>
                <button className="button button-outline" onClick={() => fileInput.current?.click()}><Upload size={15} /> Choose a photo</button>
              </div>
            )}
          </div>
        </section>

        <aside className="settings-panel">
          <div className="settings-heading">
            <div><span className="panel-overline">03 / MAKE IT YOURS</span><h2>The details</h2></div>
            <span className="settings-sparkle">✳</span>
          </div>

          <div className="control-section pixel-size-control">
            <div className="control-label-row">
              <label htmlFor="pixel-density">Pixel density</label>
              <span className="value-tag">{settings.pixelDensity}<small>/ 48</small></span>
            </div>
            <input id="pixel-density" className="range-input" type="range" min="1" max="48" value={settings.pixelDensity} onChange={(event) => updateSetting('pixelDensity', Number(event.target.value))} disabled={!hasImage} />
            <div className="range-caption"><span>Big blocks</span><span>Fine detail</span></div>
          </div>

          <div className="control-section style-section" id="style-presets">
            <div className="control-label-row"><span className="control-title">Art style</span><span className="muted-tiny">PICK A MOOD</span></div>
            <div className="style-grid">
              {styles.map((style) => (
                <button key={style.id} className={`style-card ${style.id === 'retro-poster' ? 'style-card-poster' : ''} ${settings.style === style.id ? 'active' : ''}`} onClick={() => selectStyle(style.id)} disabled={!hasImage}>
                  <span className={`style-swatch style-${style.id}`}>
                    {style.swatches.map((color) => <i key={color} style={{ backgroundColor: color }} />)}
                  </span>
                  <span className="style-card-title">{style.title}</span>
                  <span className="style-card-caption">{style.caption}</span>
                  {settings.style === style.id && <span className="style-selected"><Check size={10} /></span>}
                </button>
              ))}
            </div>
          </div>

          {(settings.style === 'retro-poster' ||
            settings.style === 'monochrome' ||
            settings.style === 'gameboy') && (
            <div className="control-section poster-section">
              {(settings.style === 'retro-poster' || settings.style === 'monochrome') && (
                <>
                  <div className="control-label-row">
                    <label htmlFor="threshold">Threshold</label>
                    <span className="value-tag">{settings.threshold}</span>
                  </div>
                  <input
                    id="threshold"
                    className="range-input"
                    type="range"
                    min="48"
                    max="208"
                    value={settings.threshold}
                    onChange={(event) => updateSetting('threshold', Number(event.target.value))}
                    disabled={!hasImage}
                  />
                  <div className="range-caption"><span>More light</span><span>More dark</span></div>
                </>
              )}
              {settings.style === 'retro-poster' && (
                <div className="poster-palette">
                  <label className="poster-color-control">
                    <span><i className="poster-color-dot light-dot" />Light tone</span>
                    <input
                      type="color"
                      aria-label="Retro poster light color"
                      value={settings.posterLight}
                      onChange={(event) => updateSetting('posterLight', event.target.value)}
                      disabled={!hasImage}
                    />
                  </label>
                  <label className="poster-color-control">
                    <span><i className="poster-color-dot dark-dot" />Dark tone</span>
                    <input
                      type="color"
                      aria-label="Retro poster dark color"
                      value={settings.posterDark}
                      onChange={(event) => updateSetting('posterDark', event.target.value)}
                      disabled={!hasImage}
                    />
                  </label>
                </div>
              )}
              <label className="dither-toggle">
                <span>
                  <strong>Dither details</strong>
                  <small>Bring back subtle photo texture</small>
                </span>
                <input
                  type="checkbox"
                  checked={settings.dithering}
                  onChange={(event) => updateSetting('dithering', event.target.checked)}
                  disabled={!hasImage}
                />
                <i className="toggle-track" />
              </label>
            </div>
          )}

          <div className="control-section">
            <div className="control-label-row"><label htmlFor="color-mode">Color settings</label></div>
            <div className="select-wrap">
              <select id="color-mode" value={settings.colorMode} onChange={(event) => selectColorMode(event.target.value as ColorMode)} disabled={!hasImage}>
                <option value="full">Full color</option>
                <option value="grayscale">Grayscale</option>
                <option value="limited">Limited color palette</option>
                <option value="custom">Custom palette</option>
              </select>
              <ChevronDown size={15} />
            </div>
            {settings.colorMode === 'custom' && (
              <div className="palette-colors" aria-label="Custom palette colors">
                {settings.customPalette.map((color, index) => (
                  <label className="palette-color" key={index} style={{ backgroundColor: color }}>
                    <input type="color" value={color} aria-label={`Custom palette color ${index + 1}`} onChange={(event) => {
                      const next = [...settings.customPalette] as PixelSettings['customPalette']
                      next[index] = event.target.value
                      updateSetting('customPalette', next)
                    }} disabled={!hasImage} />
                  </label>
                ))}
                <span>Edit palette</span>
              </div>
            )}
          </div>

          <div className="control-section adjustment-section">
            <div className="control-label-row"><span className="control-title">Fine-tune</span><span className="muted-tiny">MAKE IT POP</span></div>
            {([
              ['contrast', 'Contrast'],
              ['brightness', 'Brightness'],
              ['saturation', 'Saturation'],
            ] as const).map(([key, label]) => (
              <div className="mini-adjustment" key={key}>
                <div className="mini-adjustment-label"><label htmlFor={key}>{label}</label><span>{settings[key] > 0 ? '+' : ''}{settings[key]}</span></div>
                <input id={key} className="range-input" type="range" min="-100" max="100" value={settings[key]} onChange={(event) => updateSetting(key, Number(event.target.value))} disabled={!hasImage} />
              </div>
            ))}
          </div>

          <div className="control-section output-section">
            <div className="control-label-row"><span className="control-title">Export size</span><span className="muted-tiny">PNG</span></div>
            <div className="resolution-options" role="group" aria-label="Export resolution">
              {([
                ['original', '1×', 'Original'],
                ['2x', '2×', 'Double'],
                ['4x', '4×', 'Quad'],
              ] as const).map(([value, title, caption]) => (
                <button className={resolution === value ? 'active' : ''} key={value} onClick={() => setResolution(value)} disabled={!hasImage}>
                  <strong>{title}</strong><span>{caption}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="settings-footer">
            <div className="background-setting">
              <label htmlFor="background-color">Background</label>
              <span className="background-value">{settings.background === 'transparent' ? 'Transparent' : 'Custom'}</span>
              <label className="background-color-input" htmlFor="background-color" style={{ backgroundColor: settings.background }}>
                <input id="background-color" type="color" value={settings.background === 'transparent' ? '#ffffff' : settings.background} onChange={(event) => updateSetting('background', event.target.value)} disabled={!hasImage} />
              </label>
            </div>
            <div className="settings-footer-actions">
              <button className="reset-button" onClick={reset}><RotateCcw size={14} /> Reset</button>
              <button className="button button-primary apply-button" onClick={applyChanges} disabled={!hasImage || isProcessing}>
                <Check size={15} />
                Apply changes
              </button>
            </div>
            <button className="button button-download" onClick={download} disabled={!hasImage || isProcessing || Boolean(processingError)}>
              <Download size={16} /> Download PNG
            </button>
          </div>
        </aside>
      </div>

      {toast && <div className="toast-message" role="status"><Check size={15} />{toast}</div>}
      <span className="visually-hidden"><ChevronDown /><Minus /><Plus /><RotateCcw /><Download /></span>
    </main>
  )
}
