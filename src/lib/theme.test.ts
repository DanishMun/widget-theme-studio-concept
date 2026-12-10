import { describe, expect, it } from 'vitest'
import {
  contrastRatio, evaluateContrast, generateCssVariables, generateSnippet,
  normalizeHex, relativeLuminance, suggestAccessibleColor, type ThemeConfig,
} from './theme'

const theme: ThemeConfig = {
  brandColor: '#1D4ED8', accentColor: '#d97706',
  fontStack: 'system-ui, sans-serif', fontLabel: 'System sans',
  cornerRadius: 14, starStyle: 'rounded', format: 'big', mode: 'light',
}

describe('contrast calculation', () => {
  it('black on white is 21:1 and order-independent', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#000')).toBeCloseTo(21, 5)
  })
  it('identical colours are 1:1', () => {
    expect(contrastRatio('#336699', '#336699')).toBeCloseTo(1, 10)
  })
  it('matches a known WCAG pair (#767676 on white ≈ 4.54:1)', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 1)
  })
  it('luminance is 0 for black and 1 for white', () => {
    expect(relativeLuminance('#000')).toBe(0)
    expect(relativeLuminance('#fff')).toBeCloseTo(1, 10)
  })
  it('normalizes shorthand hex and rejects invalid input', () => {
    expect(normalizeHex('#AbC')).toBe('#aabbcc')
    expect(() => normalizeHex('blue')).toThrow()
    expect(() => contrastRatio('#12', '#ffffff')).toThrow()
  })
})

describe('accessible colour suggestion', () => {
  it('returns the colour unchanged when it already passes', () => {
    expect(suggestAccessibleColor('#000000', '#ffffff')).toBe('#000000')
  })
  it('darkens a pale colour on white until it reaches 4.5:1', () => {
    const fixed = suggestAccessibleColor('#fbbf24', '#ffffff', 4.5)
    expect(contrastRatio(fixed, '#ffffff')).toBeGreaterThanOrEqual(4.5)
    expect(relativeLuminance(fixed)).toBeLessThan(relativeLuminance('#fbbf24'))
  })
  it('lightens a dark colour on a dark surface until it reaches 4.5:1', () => {
    const fixed = suggestAccessibleColor('#334155', '#17191d', 4.5)
    expect(contrastRatio(fixed, '#17191d')).toBeGreaterThanOrEqual(4.5)
  })
})

describe('contrast evaluation', () => {
  it('flags a pale brand colour and offers a passing fix', () => {
    const checks = evaluateContrast({ ...theme, brandColor: '#fde68a' })
    const brand = checks.find((c) => c.id === 'brand-on-surface')!
    expect(brand.pass).toBe(false)
    expect(brand.fixColor).toBeDefined()
    expect(contrastRatio(brand.fixColor!, '#ffffff')).toBeGreaterThanOrEqual(4.5)
  })
  it('body text passes in both light and dark preview', () => {
    for (const mode of ['light', 'dark'] as const) {
      const body = evaluateContrast({ ...theme, mode }).find((c) => c.id === 'body-on-surface')!
      expect(body.pass).toBe(true)
    }
  })
})

describe('CSS variable generation', () => {
  it('emits normalized colours, font, radius, star style and format', () => {
    const css = generateCssVariables(theme)
    expect(css).toContain('--review-brand: #1d4ed8;')
    expect(css).toContain('--review-star: #d97706;')
    expect(css).toContain('--review-font: system-ui, sans-serif;')
    expect(css).toContain('--review-radius: 14px;')
    expect(css).toContain('--review-star-style: rounded;')
    expect(css).toContain('--review-format: big;')
    expect(css.startsWith(':root {')).toBe(true)
    expect(css.endsWith('}')).toBe(true)
  })
  it('uses dark surface tokens in dark mode', () => {
    expect(generateCssVariables({ ...theme, mode: 'dark' })).toContain('--review-surface: #17191d;')
  })
  it('snippet embeds the variables and compact padding when compact', () => {
    const snippet = generateSnippet({ ...theme, format: 'compact' })
    expect(snippet).toContain('--review-brand: #1d4ed8;')
    expect(snippet).toContain('padding: 12px 16px;')
    expect(snippet).toContain('unofficial demo')
  })
})
