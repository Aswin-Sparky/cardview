# Animation Engine & Renderer Compatibility

Cardview 2.0 animations are **100% pure CSS keyframes & SVG-native primitives** — zero JavaScript executes inside generated SVGs.

## Presets (23 + `none`)

- **Entrance:** `fade-in`, `slide-in`, `slide-up`, `slide-down`, `zoom-in`, `scale-reveal`, `blur-reveal`, `typewriter`
- **Background:** `gradient-flow`, `rotating-gradient`, `aurora-motion`, `background-parallax`, `wave-motion`
- **Ambient:** `floating`, `particles`, `orbiting`
- **Accent:** `border-glow`, `neon-pulse`, `breathing-glow`
- **Effect:** `shimmer`, `spotlight`, `scanline`, `glitch`

## Renderer Compatibility Notes

| Environment | Support | Notes |
| :--- | :--- | :--- |
| Modern Browsers (Chrome, Safari, Firefox, Edge) | Full | All 23 presets + `prefers-reduced-motion` |
| GitHub README (`camo.githubusercontent.com`) | High | Standard transform/opacity/stroke keyframes work reliably. `blur-reveal`, `typewriter` (`clip-path`), and `glitch` degrade gracefully to clean static/opacity rendering on older proxies. |
| GitLab / Static Markdown | Full | Standard SVG/CSS support |
| Raster Screenshot / PDF Exporters | Static | Displays initial/final state cleanly |
| Reduced Motion Users | Respected | Wrapped in `@media (prefers-reduced-motion: no-preference)` by default (`?reducedMotion=false` to override) |

## Controls

- `?animation=shimmer` — Select preset
- `?speed=slow|normal|fast` — Adjust playback multiplier
- `?duration=2400` — Custom duration in ms (`150`–`30000`)
- `?delay=200` — Start delay in ms
- `?stagger=true|false` — Stagger entrance slots
- `?loop=true|false` — Override looping behavior
- `?reducedMotion=true|false` — Toggle `prefers-reduced-motion` wrapper
- `?disableAnimation=true` — Strip all animation CSS and overlays
