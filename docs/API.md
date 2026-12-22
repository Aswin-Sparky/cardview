# API Reference

## `GET /api`

Renders a profile card as `image/svg+xml`. Supports both **Cardview 2.0** parameters and all **Cardview 1.0** legacy parameters.

### Profile Parameters

| Parameter | Aliases | Type | Description |
| :--- | :--- | :--- | :--- |
| `name` | — | string | Display name (defaults to `Developer`) |
| `username` | `handle` | string | Handle shown as `@username` |
| `description` | `bio`, `desc` | string | Profile bio text (auto-wrapped) |
| `avatar` | `image`, `img` | URL | Safe `http(s)://` image URL (monogram fallback if omitted/blocked) |
| `location` | `loc` | string | Location label |
| `website` | `site`, `url` | string | Personal website URL |
| `company` | `org` | string | Organization or company name |
| `jobTitle` | `role`, `title` | string | Job title or role |
| `availability` | — | enum | `available`, `open`, `busy`, `offline`, `none` |
| `status` | — | string | Custom text inside availability pill |
| `verified` | — | boolean | Display verification badge |
| `label` | `tag` | string | Optional kicker/eyebrow label |
| `skills` | `tech`, `tags` | CSV | Comma-separated tags (e.g. `TS,Rust,SVG`) |
| `stats` | — | CSV | `label:value` pairs (e.g. `Stars:4.2k,Repos:38`) |
| `qr` | `qrValue` | string | Encode value as scannable SVG QR code |

### Social Parameters

Pass any platform name as a query parameter with the username/handle:

`github`, `gitlab`, `linkedin`, `instagram`, `x` (alias `twitter`), `youtube`, `twitch`, `discord`, `telegram`, `reddit`, `facebook`, `tiktok`, `website`, `email` (alias `mail`), `spotify`, `stackoverflow` (`stack-overflow`), `devto` (`dev.to`), `medium`.

### Design & Customization Parameters

| Parameter | Aliases | Type | Description |
| :--- | :--- | :--- | :--- |
| `theme` | — | string | Theme ID or alias (64 themes) |
| `layout` | — | string | Layout ID or alias (16 layouts) |
| `animation` | `anim` | string | Animation preset ID or `none` |
| `speed` | `animSpeed` | enum | `slow`, `normal`, `fast` |
| `duration` | `animDuration` | number | Custom animation duration (ms) |
| `delay` | `animDelay` | number | Entrance delay (ms) |
| `stagger` | — | boolean | Stagger child element entrances |
| `loop` | — | boolean | Loop or play once |
| `reducedMotion` | — | boolean | Wrap CSS in `prefers-reduced-motion` |
| `disableAnimation` | `noAnimation` | boolean | Completely disable animations |
| `backgroundColor` | `bgColor`, `bg` | color | Override background color |
| `fontColor` | `textColor`, `color` | color | Override heading/primary text color |
| `mutedColor` | `subColor` | color | Override secondary/bio text color |
| `accentColor` | `accent` | color | Override primary accent color |
| `iconColor` | — | color | Override social icon color |
| `borderColor` | — | color | Override card border color |
| `borderWidth` | — | number | Border thickness (`0`–`10`) |
| `radius` | `borderRadius` | number | Corner radius (`0`–`60`) |
| `borderStyle` | — | enum | `solid`, `dashed`, `double`, `glow` |
| `shadow` | — | boolean | Enable/disable drop shadow |
| `bgType` | `backgroundType` | enum | `solid`, `linear-gradient`, `radial-gradient`, `mesh-gradient`, `animated-gradient`, `pattern`, `grid`, `dots`, `noise`, `orbits`, `glow`, `waves`, `particles`, `mountains`, `aurora`, `horizon` |
| `bgColors` | `gradient` | CSV | Gradient stop colors |
| `bgAngle` | `angle` | number | Linear gradient angle (`0`–`360`) |
| `pattern` | — | string | Native SVG pattern ID (e.g. `grid`, `hexGrid`, `polkaDots`/`polkadots`) |
| `colorPattern` | `patternColor` | color | Pattern stroke/fill color |
| `opacity` | `patternOpacity` | number | Pattern opacity (`0`–`1`) |
| `font` | `fontFamily` | enum | `sans`, `mono`, `serif`, `display`, `embedded` |
| `nameSize` | — | number | Preferred heading size |
| `descriptionSize` | `descSize` | number | Bio text size |
| `uppercase` | `uppercaseName` | boolean | Uppercase heading |
| `width` / `height` | `w` / `h` | number | Card dimensions (clamped to layout bounds) |
| `padding` | `p` | number | Inner padding |
| `gap` | — | number | Element spacing |
| `align` | `alignment` | enum | `left`, `center`, `right` |
| `avatarSize` | — | number | Avatar size (`32`–`240`) |
| `avatarShape` | — | enum | `circle`, `rounded`, `squircle`, `square`, `hexagon` |
| `avatarBorder` | — | boolean | Show ring around avatar |
| `avatarGlow` | — | boolean | Show radial glow behind avatar |
| `socialStyle` | — | enum | `icon-label`, `icon-only`, `pill`, `circle`, `square`, `minimal` |
| `embedFonts` | — | boolean | Embed local Montserrat WOFF2 font subset |
| `optimize` | — | boolean | Minify SVG whitespace |
| `format` | — | enum | `svg` (default) or `json` |

### Component Visibility Toggles

`showAvatar`, `showName`, `showUsername`, `showDescription`, `showLocation`, `showWebsite`, `showCompany`, `showJobTitle`, `showStatus`, `showAvailability`, `showSocials`, `showSkills`, `showStats`, `showDivider`, `showQr`, `showChrome` (all accept `true`/`false`/`1`/`0`).

---

## `POST /api/render`

Accepts a structured JSON `CardConfig` body and returns SVG (or JSON metadata when `?format=json` or `Accept: application/json`).

```json
{
  "profile": {
    "name": "Developer",
    "description": "Building the future",
    "avatar": "https://example.com/avatar.png",
    "skills": ["TypeScript", "Hono", "SVG"],
    "socials": [{ "platform": "github", "handle": "developer" }]
  },
  "design": {
    "theme": "liquid-glass",
    "layout": "bento",
    "animation": { "preset": "shimmer", "speed": "normal" },
    "background": { "type": "mesh-gradient", "animated": true }
  },
  "components": {
    "socials": true,
    "skills": true,
    "location": false
  }
}
```
