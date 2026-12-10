import { useMemo, useState, type CSSProperties } from 'react'
import {
  FONT_OPTIONS, evaluateContrast, generateSnippet, surfaceColors,
  type PreviewMode, type StarStyle, type ThemeConfig, type WidgetFormat,
} from './lib/theme'

const MOCK_REVIEWS = [
  { name: 'Ingrid M.', meta: 'Verified buyer · Oslo (mock)', rating: 5, date: '2 days ago', title: 'True to size, zero break-in', body: 'Wore them on a wet coastal hike the day they arrived. Grip was excellent and my feet stayed dry the whole way.' },
  { name: 'Jonas K.', meta: 'Verified buyer · Bergen (mock)', rating: 5, date: '1 week ago', title: 'Third pair from this shop', body: 'Delivery took two days and the sizing guide was spot on. These feel sturdier than the previous model.' },
  { name: 'Sara L.', meta: 'Verified buyer · Trondheim (mock)', rating: 4, date: '2 weeks ago', title: 'Great, runs slightly narrow', body: 'Lovely quality and fast shipping. I would size up half a step if you wear thick wool socks.' },
]
const DISTRIBUTION = [78, 15, 4, 2, 1]
const BRAND_PRESETS = ['#1d4ed8', '#0f766e', '#7c2d12', '#6d28d9', '#111827', '#be123c']
const ACCENT_PRESETS = ['#d97706', '#f59e0b', '#16a34a', '#dc2626', '#0284c7', '#111827']

function Stars({ value, style, size = 18 }: { value: number; style: StarStyle; size?: number }) {
  return (
    <span className="stars" role="img" aria-label={`Rated ${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= Math.round(value)
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
            className={filled ? 'star filled' : 'star'}>
            <polygon
              points="12,2.5 14.9,8.6 21.5,9.5 16.7,14.1 17.9,20.7 12,17.5 6.1,20.7 7.3,14.1 2.5,9.5 9.1,8.6"
              strokeLinejoin={style === 'rounded' ? 'round' : 'miter'}
              strokeWidth={style === 'rounded' ? 2.4 : style === 'outline' ? 1.8 : 0.8}
              transform={style === 'minimal' ? 'scale(0.72) translate(4.7 4.7)' : undefined}
            />
          </svg>
        )
      })}
    </span>
  )
}

function ColourControl({ id, label, value, presets, onChange }: {
  id: string; label: string; value: string; presets: string[]; onChange: (v: string) => void
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="colour-row">
        <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        <input aria-label={`${label} hex value`} className="hex" value={value} spellCheck={false}
          onChange={(e) => { if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onChange(e.target.value) }}
          onBlur={(e) => { e.target.value = value }} />
      </div>
      <div className="swatches" role="group" aria-label={`${label} presets`}>
        {presets.map((p) => (
          <button key={p} type="button" className="swatch" style={{ background: p }}
            aria-label={`Use ${p} for ${label.toLowerCase()}`} aria-pressed={value === p}
            onClick={() => onChange(p)} />
        ))}
      </div>
    </div>
  )
}

function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void
}) {
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="segmented">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value}
            className={value === o.value ? 'seg active' : 'seg'} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export default function App() {
  const [brandColor, setBrandColor] = useState('#1d4ed8')
  const [accentColor, setAccentColor] = useState('#d97706')
  const [fontId, setFontId] = useState<string>('system')
  const [cornerRadius, setCornerRadius] = useState(14)
  const [starStyle, setStarStyle] = useState<StarStyle>('rounded')
  const [format, setFormat] = useState<WidgetFormat>('big')
  const [mode, setMode] = useState<PreviewMode>('light')
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')
  const [copied, setCopied] = useState(false)

  const font = FONT_OPTIONS.find((f) => f.id === fontId) ?? FONT_OPTIONS[0]
  const theme: ThemeConfig = {
    brandColor, accentColor, fontStack: font.stack, fontLabel: font.label,
    cornerRadius, starStyle, format, mode,
  }
  const checks = useMemo(() => evaluateContrast(theme), [brandColor, accentColor, mode]) // eslint-disable-line
  const snippet = useMemo(() => generateSnippet(theme), [brandColor, accentColor, fontId, cornerRadius, starStyle, format, mode]) // eslint-disable-line
  const s = surfaceColors(mode)
  const failing = checks.filter((c) => !c.pass)

  const widgetVars = {
    '--w-brand': brandColor, '--w-accent': accentColor, '--w-surface': s.surface,
    '--w-page': s.page, '--w-text': s.text, '--w-muted': s.muted, '--w-border': s.border,
    '--w-font': font.stack, '--w-radius': `${cornerRadius}px`,
  } as CSSProperties

  async function copySnippet() {
    try { await navigator.clipboard.writeText(snippet); setCopied(true) }
    catch { setCopied(false) }
    window.setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="app">
      <a className="skip" href="#preview">Skip to preview</a>
      <p className="disclaimer" role="note">
        Independent, unofficial concept demo by <strong>Danish Munawar</strong> — not affiliated with,
        endorsed by, or built for Lipscore. No Lipscore logos, assets, or data are used; every product,
        review, and rating below is mock data.
      </p>

      <header className="hero">
        <p className="eyebrow">Widget Theme Studio · concept</p>
        <h1>Style review widgets visually — no hand-written CSS.</h1>
        <p className="lede">
          Today, basic widget customisation in review platforms can stop at a couple of formats, a few
          colours, and a few star shapes — anything further means writing CSS by hand or paying for
          support time. This concept explores the missing middle: a visual studio with live preview,
          automatic accessibility checks, and a copy-ready CSS export.
        </p>
      </header>

      <main className="layout">
        <section className="panel controls" aria-labelledby="controls-h">
          <h2 id="controls-h">1 · Design your widget</h2>
          <ColourControl id="brand" label="Brand colour" value={brandColor} presets={BRAND_PRESETS} onChange={setBrandColor} />
          <ColourControl id="accent" label="Accent / star colour" value={accentColor} presets={ACCENT_PRESETS} onChange={setAccentColor} />

          <div className="field">
            <label htmlFor="font">Font (system stacks only)</label>
            <select id="font" value={fontId} onChange={(e) => setFontId(e.target.value)}>
              {FONT_OPTIONS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="radius">Corner radius: <output htmlFor="radius">{cornerRadius}px</output></label>
            <input id="radius" type="range" min={0} max={32} step={1} value={cornerRadius}
              onChange={(e) => setCornerRadius(Number(e.target.value))} />
            <div className="range-scale" aria-hidden="true"><span>Square</span><span>Pill</span></div>
          </div>

          <Segmented label="Star style" value={starStyle} onChange={setStarStyle} options={[
            { value: 'classic', label: 'Classic' }, { value: 'rounded', label: 'Rounded' },
            { value: 'outline', label: 'Outline' }, { value: 'minimal', label: 'Minimal' },
          ]} />
          <Segmented label="Widget format" value={format} onChange={setFormat} options={[
            { value: 'compact', label: 'Compact' }, { value: 'big', label: 'Big' },
          ]} />
          <Segmented label="Preview background" value={mode} onChange={setMode} options={[
            { value: 'light', label: 'Light store' }, { value: 'dark', label: 'Dark store' },
          ]} />

          <section className="a11y" aria-labelledby="a11y-h">
            <h3 id="a11y-h">Accessibility check</h3>
            <p className="hint" role="status">
              {failing.length === 0
                ? 'All checks pass WCAG contrast targets for this preview.'
                : `${failing.length} check${failing.length > 1 ? 's' : ''} below target — one-click fixes available.`}
            </p>
            <ul className="checks">
              {checks.map((c) => (
                <li key={c.id}>
                  <span className="check-main">
                    <span className="chip" style={{ background: c.foreground }} aria-hidden="true" />
                    <span>{c.label}<br /><small>{c.ratio.toFixed(2)}:1 · target {c.target}:1</small></span>
                  </span>
                  <span className={c.pass ? 'badge pass' : 'badge fail'}>{c.pass ? 'Pass' : 'Fail'}</span>
                  {!c.pass && c.fixColor && c.fixTarget && (
                    <button type="button" className="fix"
                      onClick={() => (c.fixTarget === 'brandColor' ? setBrandColor(c.fixColor!) : setAccentColor(c.fixColor!))}>
                      Fix to {c.fixColor}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </section>

        <section className="panel preview-panel" id="preview" aria-labelledby="preview-h">
          <div className="preview-head">
            <h2 id="preview-h">2 · Live preview</h2>
            <Segmented label="Preview width" value={viewport} onChange={setViewport} options={[
              { value: 'desktop', label: 'Desktop' }, { value: 'mobile', label: 'Mobile' },
            ]} />
          </div>
          <p className="hint">Mock product page for a fictional store. Changes apply instantly.</p>

          <div className={`store ${viewport} ${format}`} style={widgetVars}>
            <div className="store-bar" aria-hidden="true"><span>Fjell &amp; Form (fictional)</span><span>Cart · 0</span></div>
            <div className="product">
              <div className="product-art" aria-hidden="true"><span>Mock<br />product<br />photo</span></div>
              <div className="product-info">
                <h3>Nordlys Trail Shoes</h3>
                <p className="price">1 499 kr <span>· mock price</span></p>
                {/* Rating summary widget */}
                <div className="widget summary" aria-label="Rating summary widget preview">
                  <strong className="score">4.7</strong>
                  <span>
                    <Stars value={5} style={starStyle} size={format === 'big' ? 20 : 15} />
                    <span className="widget-meta">1 284 mock reviews</span>
                  </span>
                  {format === 'big' && (
                    <span className="bars" aria-hidden="true">
                      {DISTRIBUTION.map((pct, i) => (
                        <span className="bar-row" key={i}><span>{5 - i}★</span>
                          <span className="bar"><span style={{ width: `${pct}%` }} /></span><span>{pct}%</span></span>
                      ))}
                    </span>
                  )}
                </div>
                <button type="button" className="cta">Add to cart (mock)</button>
                {/* Service-review badge */}
                <div className="widget badge-widget" aria-label="Service review badge preview">
                  <Stars value={5} style={starStyle} size={15} />
                  <span><strong>Excellent service</strong><br /><small>4.8 / 5 from 3 902 mock service reviews</small></span>
                </div>
              </div>
            </div>

            {/* Review list widget */}
            <div className="widget reviews" aria-label="Review list widget preview">
              <div className="reviews-head">
                <h4>Customer reviews</h4>
                <button type="button" className="write">Write a review</button>
              </div>
              {MOCK_REVIEWS.slice(0, format === 'big' ? 3 : 2).map((r) => (
                <article className="review" key={r.name}>
                  <header>
                    <span className="avatar" aria-hidden="true">{r.name[0]}</span>
                    <span><strong>{r.name}</strong><br /><small>{r.meta} · {r.date}</small></span>
                    <Stars value={r.rating} style={starStyle} size={14} />
                  </header>
                  <h5>{r.title}</h5>
                  <p>{r.body}</p>
                </article>
              ))}
              <p className="widget-meta">All reviews above are invented for this demo.</p>
            </div>
          </div>
        </section>
      </main>

      <section className="panel export" aria-labelledby="export-h">
        <div className="preview-head">
          <div>
            <h2 id="export-h">3 · Export</h2>
            <p className="hint">Generated CSS variables plus a ready-to-paste snippet. Updates as you design.</p>
          </div>
          <button type="button" className="copy" onClick={copySnippet}>
            {copied ? 'Copied ✓' : 'Copy CSS snippet'}
          </button>
        </div>
        <p className="sr-status" role="status" aria-live="polite">{copied ? 'CSS snippet copied to clipboard.' : ''}</p>
        <pre tabIndex={0} aria-label="Generated CSS snippet"><code>{snippet}</code></pre>
      </section>

      <footer>
        <p>Widget Theme Studio — an independent concept by Danish Munawar. Not affiliated with Lipscore.
          Mock data only; no external images or fonts. Built with React, TypeScript, and Vite.</p>
      </footer>
    </div>
  )
}
