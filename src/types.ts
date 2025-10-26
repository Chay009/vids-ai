export type OverlayKind = 'heading' | 'subheading' | 'body' | 'shape'

export interface VideoAsset {
  id: string
  title: string
  description: string
  duration: number
  tags: string[]
  thumbnail: string
  url: string
  attribution?: string
}

export interface OverlayElement {
  id: string
  kind: OverlayKind
  x: number
  y: number
  text?: string
  color?: string
  fontSize?: number
  fontWeight?: number
  maxWidth?: number
  background?: string
  width?: number
  height?: number
  opacity?: number
  borderRadius?: number
}
