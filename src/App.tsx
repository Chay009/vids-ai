import { useMemo, useRef, useState, type CSSProperties } from 'react'
import './App.css'
import { videoLibrary } from './data/videos'
import type { OverlayElement, OverlayKind, VideoAsset } from './types'

type DragState = {
  id: string
  offsetX: number
  offsetY: number
}

interface OverlayTemplate {
  id: string
  kind: OverlayKind
  label: string
  description: string
  preset: Partial<OverlayElement>
}

const overlayTemplates: OverlayTemplate[] = [
  {
    id: 'hero-heading',
    kind: 'heading',
    label: 'Hero Heading',
    description: 'Bold title for opening moments or key slides.',
    preset: {
      text: 'Tell a story worth remembering',
      fontSize: 48,
      fontWeight: 700,
      color: '#ffffff',
      maxWidth: 0.7,
    },
  },
  {
    id: 'supporting-subheading',
    kind: 'subheading',
    label: 'Supporting Subtitle',
    description: 'Secondary line that complements your hero message.',
    preset: {
      text: 'Give context, highlight value or expand on your headline.',
      fontSize: 28,
      fontWeight: 600,
      color: '#e2e8f0',
      maxWidth: 0.65,
    },
  },
  {
    id: 'body-copy',
    kind: 'body',
    label: 'Body Copy',
    description: 'Detailed caption or slide notes with high legibility.',
    preset: {
      text: 'Layer in supporting detail, speaker notes or key talking points. You can style and reposition it in the inspector.',
      fontSize: 20,
      fontWeight: 500,
      color: '#f8fafc',
      maxWidth: 0.55,
    },
  },
  {
    id: 'accent-shape',
    kind: 'shape',
    label: 'Accent Shape',
    description: 'Rounded rectangle backdrop to anchor typography.',
    preset: {
      width: 0.48,
      height: 0.22,
      background: '#0ea5e9',
      opacity: 0.88,
      borderRadius: 28,
    },
  },
]

const defaultTextByKind: Record<Exclude<OverlayKind, 'shape'>, string> = {
  heading: 'Bring your narrative to life',
  subheading: 'Add supporting context or a memorable tagline.',
  body: 'Use the inspector to tweak typography, colors and placement.',
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const getOverlayStyle = (overlay: OverlayElement): CSSProperties => {
  const base: CSSProperties = {
    left: `${overlay.x * 100}%`,
    top: `${overlay.y * 100}%`,
    transform: 'translate(-50%, -50%)',
  }

  if (overlay.kind === 'shape') {
    const widthRatio = overlay.width ?? 0.45
    const heightRatio = overlay.height ?? 0.18

    base.width = `${(widthRatio * 100).toFixed(2)}%`
    base.height = `${(heightRatio * 100).toFixed(2)}%`
    base.background = overlay.background ?? '#0ea5e9'
    base.opacity = overlay.opacity ?? 0.9
    base.borderRadius = `${overlay.borderRadius ?? 24}px`
    base.boxShadow = '0 18px 45px rgba(15, 23, 42, 0.35)'
  } else {
    const fontSize = overlay.fontSize ?? (overlay.kind === 'heading' ? 48 : overlay.kind === 'subheading' ? 28 : 20)
    const fontWeight = overlay.fontWeight ?? (overlay.kind === 'heading' ? 700 : overlay.kind === 'subheading' ? 600 : 400)

    base.maxWidth = `${((overlay.maxWidth ?? 0.7) * 100).toFixed(2)}%`
    base.fontSize = `${fontSize}px`
    base.fontWeight = fontWeight
    base.lineHeight = overlay.kind === 'body' ? 1.4 : 1.1
    base.letterSpacing = overlay.kind === 'heading' ? '-0.02em' : '-0.01em'
    base.color = overlay.color ?? '#ffffff'
    base.textAlign = 'left'
    base.whiteSpace = 'pre-wrap'
    base.textShadow = '0 18px 30px rgba(15, 23, 42, 0.45)'
  }

  return base
}

const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return Math.random().toString(36).slice(2, 10)
}

function App() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [selectedVideo, setSelectedVideo] = useState<VideoAsset | null>(videoLibrary[0] ?? null)
  const [overlays, setOverlays] = useState<OverlayElement[]>([])
  const [activeOverlayId, setActiveOverlayId] = useState<string | null>(null)
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [isStageDragActive, setIsStageDragActive] = useState(false)

  const filteredVideos = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return videoLibrary

    return videoLibrary.filter((video) => {
      const haystack = [video.title, video.description, ...video.tags].join(' ').toLowerCase()
      return haystack.includes(term)
    })
  }, [query])

  const activeOverlay = activeOverlayId ? overlays.find((overlay) => overlay.id === activeOverlayId) ?? null : null

  const handleVideoDragStart = (event: React.DragEvent<HTMLElement>, video: VideoAsset) => {
    event.dataTransfer.setData('application/x-video-id', video.id)
    event.dataTransfer.effectAllowed = 'copy'
  }

  const handleTemplateDragStart = (event: React.DragEvent<HTMLElement>, template: OverlayTemplate) => {
    event.dataTransfer.setData('application/x-overlay-template-id', template.id)
    event.dataTransfer.effectAllowed = 'copy'
  }

  const addOverlayFromTemplate = (template: OverlayTemplate, position?: { x: number; y: number }) => {
    if (!template) return

    const id = generateId()
    const x = clamp(position?.x ?? 0.5, 0.05, 0.95)
    const y = clamp(position?.y ?? 0.5, 0.05, 0.95)

    const baseOverlay: OverlayElement = {
      id,
      kind: template.kind,
      x,
      y,
      ...template.preset,
    }

    if (template.kind !== 'shape') {
      baseOverlay.text = template.preset.text ?? defaultTextByKind[template.kind]
      baseOverlay.color = template.preset.color ?? '#ffffff'
      baseOverlay.fontSize = template.preset.fontSize ?? (template.kind === 'heading' ? 48 : template.kind === 'subheading' ? 28 : 20)
      baseOverlay.fontWeight = template.preset.fontWeight ?? (template.kind === 'heading' ? 700 : template.kind === 'subheading' ? 600 : 500)
      baseOverlay.maxWidth = template.preset.maxWidth ?? 0.7
    } else {
      baseOverlay.width = template.preset.width ?? 0.45
      baseOverlay.height = template.preset.height ?? 0.18
      baseOverlay.background = template.preset.background ?? '#0ea5e9'
      baseOverlay.opacity = template.preset.opacity ?? 0.88
      baseOverlay.borderRadius = template.preset.borderRadius ?? 28
    }

    setOverlays((prev) => [...prev, baseOverlay])
    setActiveOverlayId(id)
  }

  const handleStageDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsStageDragActive(false)

    const bounds = stageRef.current?.getBoundingClientRect()
    if (!bounds) return

    const x = clamp((event.clientX - bounds.left) / bounds.width, 0, 1)
    const y = clamp((event.clientY - bounds.top) / bounds.height, 0, 1)

    const incomingVideoId = event.dataTransfer.getData('application/x-video-id')
    if (incomingVideoId) {
      const match = videoLibrary.find((video) => video.id === incomingVideoId)
      if (match) {
        setSelectedVideo(match)
      }
    }

    const templateId = event.dataTransfer.getData('application/x-overlay-template-id')
    if (templateId) {
      const template = overlayTemplates.find((item) => item.id === templateId)
      if (template) {
        addOverlayFromTemplate(template, { x, y })
      }
    }
  }

  const handleStageDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  const handleStageDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsStageDragActive(true)
  }

  const handleStageDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    const currentTarget = event.currentTarget
    const nextTarget = event.relatedTarget as Node | null

    if (!nextTarget || !currentTarget.contains(nextTarget)) {
      setIsStageDragActive(false)
    }
  }

  const handleOverlayPointerDown = (event: React.PointerEvent<HTMLDivElement>, id: string) => {
    event.stopPropagation()
    const overlay = overlays.find((item) => item.id === id)
    const stageBounds = stageRef.current?.getBoundingClientRect()
    if (!overlay || !stageBounds) return

    const centerX = overlay.x * stageBounds.width + stageBounds.left
    const centerY = overlay.y * stageBounds.height + stageBounds.top

    setDragState({
      id,
      offsetX: event.clientX - centerX,
      offsetY: event.clientY - centerY,
    })
    setActiveOverlayId(id)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handleOverlayPointerMove = (event: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (!dragState || dragState.id !== id) return
    const stageBounds = stageRef.current?.getBoundingClientRect()
    if (!stageBounds) return

    const overlay = overlays.find((item) => item.id === id)
    if (!overlay) return

    const rawX = (event.clientX - stageBounds.left - dragState.offsetX) / stageBounds.width
    const rawY = (event.clientY - stageBounds.top - dragState.offsetY) / stageBounds.height

    const halfWidth = overlay.kind === 'shape' ? (overlay.width ?? 0.45) / 2 : 0.05
    const halfHeight = overlay.kind === 'shape' ? (overlay.height ?? 0.18) / 2 : 0.05

    const x = clamp(rawX, halfWidth, 1 - halfWidth)
    const y = clamp(rawY, halfHeight, 1 - halfHeight)

    setOverlays((prev) => prev.map((item) => (item.id === id ? { ...item, x, y } : item)))
  }

  const endOverlayDrag = (event: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (dragState?.id === id) {
      setDragState(null)
    }
  }

  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>, id: string) => {
    event.stopPropagation()
    setActiveOverlayId(id)
  }

  const updateOverlay = (id: string, attributes: Partial<OverlayElement>) => {
    setOverlays((prev) => prev.map((item) => (item.id === id ? { ...item, ...attributes } : item)))
  }

  const removeOverlay = (id: string) => {
    setOverlays((prev) => prev.filter((item) => item.id !== id))
    setActiveOverlayId((current) => (current === id ? null : current))
  }

  const handleLoadVideo = (video: VideoAsset) => {
    setSelectedVideo(video)
  }

  const handleResetCanvas = () => {
    setSelectedVideo(videoLibrary[0] ?? null)
    setOverlays([])
    setActiveOverlayId(null)
  }

  const handleClearOverlays = () => {
    setOverlays([])
    setActiveOverlayId(null)
  }

  const handleRemoveVideo = () => {
    setSelectedVideo(null)
    setOverlays([])
    setActiveOverlayId(null)
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-meta">
          <div>
            <h1>Canvas Studio</h1>
            <p>Create video-first slides by mixing stock footage, typography and motion shapes — no timeline required.</p>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary" type="button" onClick={handleResetCanvas}>
              Reset to First Clip
            </button>
            <button className="btn btn-ghost" type="button" onClick={handleRemoveVideo}>
              Start from Blank Canvas
            </button>
          </div>
        </div>
      </header>

      <main className="workspace">
        <section className="panel library-panel">
          <div className="panel-heading">
            <h2>Footage Library</h2>
            <p>Re-like video search across curated motion clips. Drag a card into the canvas to swap footage.</p>
          </div>

          <label className="search-bar" htmlFor="video-search">
            <span>Search clips</span>
            <input
              id="video-search"
              type="search"
              placeholder="Try “city”, “mountains”, “event"..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          <div className="video-grid">
            {filteredVideos.length === 0 ? (
              <div className="empty-state">
                <h3>No clips found</h3>
                <p>Try a different phrase or clear your search to explore all footage.</p>
                <button className="btn btn-secondary" type="button" onClick={() => setQuery('')}>
                  Clear search
                </button>
              </div>
            ) : (
              filteredVideos.map((video) => (
                <article
                  key={video.id}
                  className={`video-card${selectedVideo?.id === video.id ? ' video-card--active' : ''}`}
                  draggable
                  onDragStart={(event) => handleVideoDragStart(event, video)}
                >
                  <img className="video-thumb" src={video.thumbnail} alt="Video thumbnail" />
                  <div className="video-card-body">
                    <div className="video-card-header">
                      <h3>{video.title}</h3>
                      <span className="video-duration">{formatDuration(video.duration)}</span>
                    </div>
                    <p className="video-description">{video.description}</p>
                    <div className="video-tags">
                      {video.tags.map((tag) => (
                        <span key={tag} className="tag-chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="video-card-actions">
                      <button className="btn btn-secondary" type="button" onClick={() => handleLoadVideo(video)}>
                        Load in Canvas
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <section className="canvas-panel">
          <div className="stage-toolbar">
            <div className="stage-toolbar-text">
              <h2>Canvas & Live Preview</h2>
              <p>Drag footage and overlays into the 16:9 frame. Everything updates in real time.</p>
            </div>
            <div className="stage-toolbar-actions">
              <button className="btn btn-secondary" type="button" onClick={handleClearOverlays} disabled={overlays.length === 0}>
                Clear overlays
              </button>
              <button className="btn btn-secondary" type="button" onClick={handleResetCanvas}>
                Reset canvas
              </button>
            </div>
          </div>

          <div
            ref={stageRef}
            className={`stage${isStageDragActive ? ' stage--dragging' : ''}${!selectedVideo ? ' stage--empty' : ''}`}
            onDragEnter={handleStageDragEnter}
            onDragLeave={handleStageDragLeave}
            onDragOver={handleStageDragOver}
            onDrop={handleStageDrop}
            onClick={() => setActiveOverlayId(null)}
          >
            {selectedVideo ? (
              <>
                <video
                  key={selectedVideo.id}
                  src={selectedVideo.url}
                  controls
                  muted
                  loop
                  playsInline
                  className="stage-video"
                />
                <div className="stage-overlays">
                  {overlays.map((overlay) => (
                    <div
                      key={overlay.id}
                      className={`overlay overlay--${overlay.kind}${overlay.id === activeOverlayId ? ' overlay--active' : ''}`}
                      style={getOverlayStyle(overlay)}
                      role="button"
                      tabIndex={0}
                      onClick={(event) => handleOverlayClick(event, overlay.id)}
                      onPointerDown={(event) => handleOverlayPointerDown(event, overlay.id)}
                      onPointerMove={(event) => handleOverlayPointerMove(event, overlay.id)}
                      onPointerUp={(event) => endOverlayDrag(event, overlay.id)}
                      onPointerCancel={(event) => endOverlayDrag(event, overlay.id)}
                    >
                      {overlay.kind === 'shape' ? null : overlay.text}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="stage-empty-state">
                <h3>Drop video clips here</h3>
                <p>Drag any footage card from the library or start by adding text overlays first.</p>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => setSelectedVideo(videoLibrary[0] ?? null)}
                  disabled={!videoLibrary.length}
                >
                  Load sample clip
                </button>
              </div>
            )}
          </div>

          {selectedVideo && (
            <footer className="stage-footer">
              <div className="stage-meta">
                <h3>{selectedVideo.title}</h3>
                <p>{selectedVideo.description}</p>
              </div>
              <div className="stage-meta-aside">
                <span className="stage-duration">{formatDuration(selectedVideo.duration)}</span>
                <div className="stage-tags">
                  {selectedVideo.tags.map((tag) => (
                    <span key={tag} className="tag-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </footer>
          )}
        </section>

        <aside className="panel inspector-panel">
          <div className="panel-heading">
            <h2>Elements</h2>
            <p>Drag & drop typography, accent shapes or click to add them to the canvas center.</p>
          </div>
          <div className="elements-list">
            {overlayTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                className={`element-card element-card--${template.kind}`}
                draggable
                onDragStart={(event) => handleTemplateDragStart(event, template)}
                onClick={() => addOverlayFromTemplate(template)}
              >
                <div className="element-card-content">
                  <div>
                    <h3>{template.label}</h3>
                    <p>{template.description}</p>
                  </div>
                  <span className="element-card-kind">{template.kind === 'shape' ? 'Shape' : 'Text'}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="inspector">
            <div className="inspector-header">
              <h3>Inspector</h3>
              {activeOverlay && (
                <button className="btn btn-ghost" type="button" onClick={() => removeOverlay(activeOverlay.id)}>
                  Remove element
                </button>
              )}
            </div>

            {activeOverlay ? (
              <form className="inspector-form" onSubmit={(event) => event.preventDefault()}>
                {activeOverlay.kind === 'shape' ? (
                  <>
                    <label className="form-control">
                      <span>Fill color</span>
                      <input
                        type="color"
                        value={activeOverlay.background ?? '#0ea5e9'}
                        onChange={(event) => updateOverlay(activeOverlay.id, { background: event.target.value })}
                      />
                    </label>
                    <label className="form-control">
                      <span>Opacity</span>
                      <input
                        type="range"
                        min={0.2}
                        max={1}
                        step={0.02}
                        value={activeOverlay.opacity ?? 0.88}
                        onChange={(event) => updateOverlay(activeOverlay.id, { opacity: Number(event.target.value) })}
                      />
                    </label>
                    <label className="form-control">
                      <span>Width</span>
                      <input
                        type="range"
                        min={0.2}
                        max={0.9}
                        step={0.01}
                        value={activeOverlay.width ?? 0.45}
                        onChange={(event) => updateOverlay(activeOverlay.id, { width: Number(event.target.value) })}
                      />
                    </label>
                    <label className="form-control">
                      <span>Height</span>
                      <input
                        type="range"
                        min={0.1}
                        max={0.6}
                        step={0.01}
                        value={activeOverlay.height ?? 0.18}
                        onChange={(event) => updateOverlay(activeOverlay.id, { height: Number(event.target.value) })}
                      />
                    </label>
                    <label className="form-control">
                      <span>Border radius</span>
                      <input
                        type="range"
                        min={0}
                        max={80}
                        step={1}
                        value={activeOverlay.borderRadius ?? 28}
                        onChange={(event) => updateOverlay(activeOverlay.id, { borderRadius: Number(event.target.value) })}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <label className="form-control">
                      <span>Text content</span>
                      <textarea
                        value={activeOverlay.text ?? ''}
                        onChange={(event) => updateOverlay(activeOverlay.id, { text: event.target.value })}
                      />
                    </label>
                    <label className="form-control">
                      <span>Text color</span>
                      <input
                        type="color"
                        value={activeOverlay.color ?? '#ffffff'}
                        onChange={(event) => updateOverlay(activeOverlay.id, { color: event.target.value })}
                      />
                    </label>
                    <label className="form-control">
                      <span>Font size</span>
                      <input
                        type="range"
                        min={12}
                        max={96}
                        step={1}
                        value={activeOverlay.fontSize ?? 32}
                        onChange={(event) => updateOverlay(activeOverlay.id, { fontSize: Number(event.target.value) })}
                      />
                    </label>
                    <label className="form-control">
                      <span>Font weight</span>
                      <input
                        type="range"
                        min={200}
                        max={900}
                        step={100}
                        value={activeOverlay.fontWeight ?? 500}
                        onChange={(event) => updateOverlay(activeOverlay.id, { fontWeight: Number(event.target.value) })}
                      />
                    </label>
                    <label className="form-control">
                      <span>Max width</span>
                      <input
                        type="range"
                        min={0.3}
                        max={0.95}
                        step={0.01}
                        value={activeOverlay.maxWidth ?? 0.7}
                        onChange={(event) => updateOverlay(activeOverlay.id, { maxWidth: Number(event.target.value) })}
                      />
                    </label>
                  </>
                )}
              </form>
            ) : (
              <div className="inspector-empty">
                <h4>Select an element to edit</h4>
                <p>Click or drag on any overlay in the canvas to adjust copy, colors, sizing and layout.</p>
              </div>
            )}
          </div>

          <div className="live-preview">
            <h3>Live Thumbnail</h3>
            <div className="mini-stage">
              {selectedVideo ? (
                <>
                  <video
                    key={`${selectedVideo.id}-preview`}
                    src={selectedVideo.url}
                    muted
                    loop
                    playsInline
                  />
                  <div className="mini-stage-overlays">
                    {overlays.map((overlay) => (
                      <div
                        key={`preview-${overlay.id}`}
                        className={`overlay overlay--${overlay.kind}`}
                        style={{ ...getOverlayStyle(overlay), pointerEvents: 'none' }}
                      >
                        {overlay.kind === 'shape' ? null : overlay.text}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="mini-stage-empty">
                  <p>No footage selected yet.</p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}

export default App
