# Face Generator

Faces for game characters as SVG, rendered locally. No avatar API is called, so it works offline and
the same input always gives the same face.

Three kinds of faces:

- **Player face**: an editable portrait (hair, hair colour, beard, skin tone, clothing, background) with
  a head crop and a bust crop for kit portraits. Style: DiceBear Personas.
- **Faces from a seed**: one stable face per id, for agents, coaches, rivals. Style: DiceBear Toon Head.
- **Staff silhouettes**: anonymous figures in club colours. Style: DiceBear Shadows.

Comes with a browser editor (React) that you can start locally or embed.

## Start the editor

```bash
npm install
```

```bash
npm run dev
```

Open the address that Vite prints. The editor has three tabs: the face editor with SVG, PNG and JSON
export, a gallery of faces from seeds, and the staff silhouettes.

`npm run build` writes a static site to `dist/` that runs from any folder.

## Use the generator

```js
import {
  createDefaultConfig,
  createPlayerAvatarConfig,
  createPersonasAvatar,
  randomizeConfig,
  seedPortraitDataUri,
  staffSilhouetteDataUri,
} from "face-generator";

// Player face: a config is plain JSON, save it with your character
const config = createPlayerAvatarConfig("player-10"); // stable for the seed
const { svg, svgDataUri } = createPersonasAvatar(config, { size: 256 });

// Head only (transparent, for a shirt below) or bust (head and neck)
const head = createPersonasAvatar(config, { size: 96, mode: "jersey" });
const bust = createPersonasAvatar(config, { size: 96, mode: "bust" });

// A random face
const other = randomizeConfig();

// One face per id
img.src = seedPortraitDataUri("agent-vogel");

// A silhouette in club colours
img.src = staffSilhouetteDataUri("harbour-united|coach", { primary: "#1D4ED8", secondary: "#FFFFFF" });
```

### Functions

| Function | What it does |
| --- | --- |
| `createPersonasAvatar(config, { size, mode })` | `{ svg, svgDataUri }`; `mode` is `"default"`, `"jersey"` (head) or `"bust"`. Cached. |
| `createDefaultConfig(seed)` / `createPlayerAvatarConfig(seed)` | A start config; the player config picks hair and skin from the seed. |
| `randomizeConfig()` / `randomizePlayerConfig(config)` | Random face; the player variant keeps the clothing. |
| `isAvatarConfig(value)` / `normalizeAvatarConfig(value)` | Check and clean a saved config. |
| `getPersonasEditorOptions()` | All choices of the editor. |
| `seedPortraitSvg(seed, { size })` / `seedPortraitDataUri(seed, { size })` | A face from a seed. |
| `staffSilhouetteDataUri(seed, colors, { size })` / `staffPalette(colors)` | A silhouette in club colours. |
| `downloadSvg(svg, name)` / `downloadPng(svgDataUri, name)` | Browser downloads. |

## Embed the editor

```jsx
import FaceEditor from "face-generator/editor";
import "face-generator/editor.css";

<FaceEditor config={config} onChange={setConfig} tx={(text) => text} />
```

`tx` translates the English labels. The styles read a few CSS variables (`--app-border`, `--app-card`,
`--app-muted`, `--app-accent`, `--type-ui`, `--radius-pill`); `editor/app.css` shows a set for light and
dark.

## Tests

```bash
npm test
```

## Licence

Code: MIT, see [LICENSE](LICENSE).

Artwork: the faces are drawn from DiceBear styles with their own licences. Personas (Draftbit) and
Toon Head (Johan Melin) are CC BY 4.0 and need a credit where you show them; Shadows is CC0. See
[NOTICE.md](NOTICE.md).

The generator comes from the football career game NEXTICON FC.
