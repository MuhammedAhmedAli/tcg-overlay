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


## OBS (live, from the browser)

The editor drives OBS browser sources live, with no app to install.

1. In OBS: **View → Docks → Custom Browser Docks**. Add a dock named *TCG editor* with your site's link (for example `https://your-app.vercel.app/`).
2. Add **Browser Sources** at 1920×1080, one per output, with these links:
   - `/?out=full`: the whole overlay
   - `/?out=left`, `/?out=right`: one player's panel and prizes
   - `/?out=match`: title, round and clock
3. Edit in the dock. Every change, including the running clock and pictures, shows on the sources straight away.

The outputs are transparent and line up exactly, so you can use the full overlay or stack the pieces and move them in OBS. The Match tab lists the links with copy buttons.

How it syncs: the editor posts each change on a `BroadcastChannel`, which reaches every page of the same site inside the same browser. OBS's docks and browser sources share one browser, so the dock reaches the sources; a newly opened source asks the editor for the current state. Nothing goes through a server, so it works on Vercel as a static site. The editor must run inside OBS (as the dock). A normal Chrome tab can't reach OBS this way.

## Producer layout

The editor shows both players side by side with a small live preview in the middle. Click a Pokémon in the preview, or its row, to pick it. The picked Pokémon gets quick controls: damage and heal buttons, energy to attach or remove, special conditions, evolve, knock out (the opponent's prize count drops by 1, 2 for ex/V/GX/VSTAR, 3 for VMAX and Mega ex) and promote. Prizes are the ball buttons, and Ctrl+Z undoes the last click. Full editing (attacks, picture framing, card search) is under **Edit details**; match, OBS, Resolve and saved states are in the side panel from the top bar.

## Deck lists

**Decks** takes a list pasted from Limitless or Pokémon TCG Live (`4 Dreepy TWM 128`). Each Pokémon is looked up on TCGdex by set code and number, so its HP, attacks, abilities, their text and picture are ready before the match. Give a deck to a player and their Pokémon appear as one-click buttons, most copies first; clicking an evolution puts it on the Pokémon it evolves from. **From Limitless** lists recent online tournaments on play.limitlesstcg.com (public API, no key), loads any top decklist, or saves the most-played Pokémon as a list. `api/limitless.js` relays it if the browser can't reach it directly.

## Card search

Each Pokémon in the editor has **Find card**: type a name, press Enter and pick a printing. It fills the name, HP, abilities, attacks (with energy costs) and the picture. Card data comes from the free [TCGdex](https://tcgdex.dev) API, with no key. If the browser can't reach it directly, the editor goes through `api/cards.js` on your Vercel site. Pictures are cached and remembered by name, like uploaded ones.
