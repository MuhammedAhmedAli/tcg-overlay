# tcg-overlay

An editable 1920×1080 broadcast overlay for trading card game matches. The two player panels hold each player's active Pokémon and bench, and the centre is left empty for gameplay video.

- Open `index.html` in a browser. It is fully self-contained and works offline.
- Edit everything in the right-hand drawer. The state is saved in localStorage.
- **Export PNG** renders a 1920×1080 PNG with a transparent centre, ready to layer over footage in DaVinci Resolve. Use Snapshots to save each game state and export one PNG per state.
- For DaVinci Resolve there are Fusion title templates in [resolve/templates](resolve/templates/): an all-in-one title, or pieces (backgrounds, match, players, turn, active, bench, images) you stack on tracks. Every field is editable in the Inspector and the clock ticks. The web editor can export them with your current match. See [resolve/README.md](resolve/README.md).
- Pokémon images are remembered by name. Upload a file or paste a link once, and typing that name on any active or bench slot reuses the image. The Saved tab lists them.
- For OBS, add `index.html#broadcast` as a browser source at 1920×1080.

## Build

`src/template.html` is the source. `python3 build.py` inlines the fonts from `fonts/` (Google Fonts, OFL) and `vendor/html-to-image.js` (MIT) to produce `index.html`.

## Deploy on Vercel

Import the repo in Vercel with no build step and no framework preset. `index.html` is served as is, and `api/img.js` becomes `/api/img?url=…`. That endpoint re-serves image links from sites that block cross-origin access, so the overlay can cache them and include them in PNG exports. It accepts only public http(s) image URLs up to 8 MB.

Saved state, snapshots and images live in each browser's localStorage, so they don't move between domains or browsers.
