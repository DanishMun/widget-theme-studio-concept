export type StarStyle = 'classic' | 'rounded' | 'outline' | 'minimal'
export type WidgetFormat = 'compact' | 'big'
export type PreviewMode = 'light' | 'dark'

export interface ThemeConfig {
  brandColor: string
  accentColor: string
  fontStack: string
  fontLabel: string
  cornerRadius: number
  starStyle: StarStyle
  format: WidgetFormat
  mode: PreviewMode
}

export const FONT_OPTIONS = [
  { id: 'system', label: 'System sans', stack: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
  { id: 'humanist', label: 'Humanist sans', stack: '"Segoe UI", "Trebuchet MS", Verdana, system-ui, sans-serif' },
  { id: 'serif', label: 'Editorial serif', stack: 'Georgia, "Times New Roman", Times, serif' },
  { id: 'mono', label: 'Mono accent', stack: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' },
] as const

export function normalizeHex(hex: string): string {
  const raw = hex.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(raw)) return '#' + raw.split('').map((c) => c + c).join('').toLowerCase()
  if (/^[0-9a-fA-F]{6}$/.test(raw)) return '#' + raw.toLowerCase()
  throw new Error(`Invalid hex colour: ${hex}`)
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = normalizeHex(hex).slice(1)
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }
}

function rgbToHex(r: number, g: number, b: number): string {
  const part = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return `#${part(r)}${part(g)}${part(b)}`
}

/** WCAG 2.1 relative luminance. */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex)
  const channel = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** WCAG contrast ratio, 1 (none) to 21 (black on white). Order-independent. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

export interface ContrastCheck {
  id: string
  label: string
  foreground: string
  background: string
  ratio: number
  target: number
  pass: boolean
  /** Which theme colour a fix would change, if any. */
  fixTarget?: 'brandColor' | 'accentColor'
  fixColor?: string
}

/**
 * Nudge `color` toward black or white (whichever direction helps against
 * `against`) in small steps until it meets `target`, preserving hue as far
 * as a straight RGB interpolation allows. Returns the original colour if it
 * already passes.
 */
export function suggestAccessibleColor(color: string, against: string, target = 4.5): string {
  const start = normalizeHex(color)
  if (contrastRatio(start, against) >= target) return start
  const { r, g, b } = hexToRgb(start)
  // Move away from the background's luminance: darken on light bg, lighten on dark bg.
  const darken = relativeLuminance(against) > relativeLuminance(start) || relativeLuminance(against) > 0.18
  const end = darken ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 }
  for (let t = 0.02; t <= 1.0001; t += 0.02) {
    const candidate = rgbToHex(r + (end.r - r) * t, g + (end.g - g) * t, b + (end.b - b) * t)
    if (contrastRatio(candidate, against) >= target) return candidate
  }
  return rgbToHex(end.r, end.g, end.b)
}

export function surfaceColors(mode: PreviewMode) {
  return mode === 'light'
    ? { surface: '#ffffff', page: '#f4f4f2', text: '#1c1e21', muted: '#5b6068', border: '#e3e3de' }
    : { surface: '#17191d', page: '#0f1114', text: '#f2f3f5', muted: '#a7adb8', border: '#2c3038' }
}

export function evaluateContrast(theme: ThemeConfig): ContrastCheck[] {
  const s = surfaceColors(theme.mode)
  const make = (
    id: string, label: string, fg: string, bg: string, target: number,
    fixTarget?: ContrastCheck['fixTarget'],
  ): ContrastCheck => {
    const ratio = contrastRatio(fg, bg)
    const pass = ratio >= target
    return {
      id, label, foreground: fg, background: bg, ratio, target, pass, fixTarget,
      // For white-on-brand, the colour to change is the background (brand), not the white text.
      fixColor: !pass && fixTarget
        ? id === 'text-on-brand'
          ? suggestAccessibleColor(bg, fg, target)
          : suggestAccessibleColor(fg, bg, target)
        : undefined,
    }
  }
  return [
    make('brand-on-surface', 'Brand colour on widget surface (text / links)', theme.brandColor, s.surface, 4.5, 'brandColor'),
    make('stars-on-surface', 'Star / accent colour on widget surface (graphics)', theme.accentColor, s.surface, 3, 'accentColor'),
    make('text-on-brand', 'White button text on brand colour', '#ffffff', theme.brandColor, 4.5, 'brandColor'),
    make('body-on-surface', 'Body text on widget surface', s.text, s.surface, 4.5),
  ]
}

export function generateCssVariables(theme: ThemeConfig): string {
  const s = surfaceColors(theme.mode)
  return [
    ':root {',
    `  --review-brand: ${normalizeHex(theme.brandColor)};`,
    `  --review-accent: ${normalizeHex(theme.accentColor)};`,
    `  --review-star: ${normalizeHex(theme.accentColor)};`,
    `  --review-surface: ${s.surface};`,
    `  --review-text: ${s.text};`,
    `  --review-muted: ${s.muted};`,
    `  --review-border: ${s.border};`,
    `  --review-font: ${theme.fontStack};`,
    `  --review-radius: ${theme.cornerRadius}px;`,
    `  --review-star-style: ${theme.starStyle};`,
    `  --review-format: ${theme.format};`,
    '}',
  ].join('\n')
}

export function generateSnippet(theme: ThemeConfig): string {
  return [
    '<!-- Widget Theme Studio concept export (unofficial demo, mock data) -->',
    '<style>',
    generateCssVariables(theme),
    '',
    '.review-widget {',
    '  font-family: var(--review-font);',
    '  background: var(--review-surface);',
    '  color: var(--review-text);',
    '  border: 1px solid var(--review-border);',
    '  border-radius: var(--review-radius);',
    theme.format === 'compact' ? '  padding: 12px 16px;' : '  padding: 24px 28px;',
    '}',
    '.review-widget .stars { color: var(--review-star); }',
    '.review-widget .cta {',
    '  background: var(--review-brand);',
    '  color: #fff;',
    '  border-radius: var(--review-radius);',
    '}',
    '</style>',
  ].join('\n')
}
