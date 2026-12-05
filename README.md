# tcg-overlay

An editable 1920×1080 broadcast overlay for trading card game matches. The two player panels hold each player's active Pokémon and bench, and the centre is left empty for gameplay video.

- Open `index.html` in a browser. It is fully self-contained and works offline.
- Edit everything in the right-hand drawer. The state is saved in localStorage.
- **Export PNG** renders a 1920×1080 PNG with a transparent centre, ready to layer over footage in DaVinci Resolve. Use Snapshots to save each game state and export one PNG per state.
- For a ticking clock in DaVinci Resolve, see [resolve/README.md](resolve/README.md).
- For OBS, add `index.html#broadcast` as a browser source at 1920×1080.

## Build

`src/template.html` is the source. `python3 build.py` inlines the fonts from `fonts/` (Google Fonts, OFL) and `vendor/html-to-image.js` (MIT) to produce `index.html`.
