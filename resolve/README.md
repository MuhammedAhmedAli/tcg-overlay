# Using the overlay in DaVinci Resolve

There are two ways to use the overlay in Resolve:

- **Fusion title template**, recommended. Everything on the overlay is editable in Resolve's Inspector, and the clock ticks by itself.
- **PNG plus a clock.** Export a PNG from the web editor and lay a Text+ clock over it. This is described at the end.

## Fusion title templates

The templates are in `templates/`. There is one all-in-one title, `TCG Overlay (all in one).setting`, and a set of pieces you stack on separate video tracks to build the overlay up. Use one or the other, not both.

They start from the sample match. To start from your own match, open the web editor, go to **Match → Resolve templates**, pick a piece and click **Download piece**, or click **Download all pieces**. The downloaded defaults are everything currently on screen.

### The pieces

Put lower numbers on lower tracks. L is the left player, R the right.

| Piece | What it draws | Changes |
| --- | --- | --- |
| **TCG 1 Background L / R** | That side's panel, header band, boxes, divider lines and prize strip. No controls. | Never |
| **TCG 2 Match** | Event title, round and the ticking clock. | Rarely |
| **TCG 3 Player L / R** | Name, country code, record, games won and player colour. | Rarely |
| **TCG 4 Turn L / R** | Prizes left and the Energy, Supporter and Retreat used-this-turn lights. | Every turn |
| **TCG 5 Active L / R** | Active Pokémon name, HP bar, attached energy, status, tool, two attacks with cost and damage, and a plain image box. | Often |
| **TCG 6 Active Image L / R** | Just the active Pokémon's picture, from an image file (a whole card is cropped to its artwork), with zoom and up/down shift. | Often |
| **TCG 7 Bench L / R** | One bench Pokémon: name, energy, HP bar, two attacks. **Bench slot** (1 to 5) moves it to that row. Use one per occupied slot. | Often |
| **TCG 8 Bench Image L / R** | One bench picture, with its own **Bench slot**. | Often |

Each piece has a single **Controls** page in the Inspector.

### Pictures

1. Save the card image somewhere on your computer. A whole card scan is fine.
2. Put **TCG 6 Active Image** (or **TCG 8 Bench Image**, with its **Bench slot**) on a track above the matching Active or Bench piece.
3. In the Inspector, click the browse button next to **Active image file** (or **Bench image file**) and pick the file. Then tick **Show picture**. Until it's ticked the box stays plain, so a slot with no file never breaks the render.

If the picture is a whole card (taller than it is wide), only the artwork window is shown, filling the box. Untick **Full card: show only the artwork** to show the whole picture instead. An image that is already cropped (wider than tall) is used as it is. **Image zoom** and **shift up/down** fine-tune the framing.

A typical stack, bottom to top: both backgrounds, Match, both Players, both Turns, both Actives, their images, then one Bench (and Bench Image) per occupied slot. Extend the backgrounds, Match and Players over the whole game. Cut only the Turn, Active and Bench clips where the state changes.

### Install (once)

1. Install every font in `fonts/`, then restart Resolve. The text fonts are under the SIL Open Font License; TCG Energy holds the energy symbols traced from the cards.
2. Copy the `.setting` files from `templates/` into Resolve's title templates folder:
   - Windows: `%AppData%\Blackmagic Design\DaVinci Resolve\Support\Fusion\Templates\Edit\Titles\`
   - macOS: `~/Library/Application Support/Blackmagic Design/DaVinci Resolve/Fusion/Templates/Edit/Titles/`
   - Linux: `~/.local/share/DaVinciResolve/Fusion/Templates/Edit/Titles/`
3. Restart Resolve. On the Edit page they are under **Effects → Toolbox → Titles → Fusion Titles**.

### Use

- Drag a piece onto a track above your footage, then select it and open the Inspector.
- **HP:** set HP and max HP. The bar length and colour follow.
- **Energy and costs** are typed as letters separated by spaces, such as `R P` or `C C C`, and show as energy symbols: G Grass, R Fire, W Water, L Lightning, P Psychic, F Fighting, D Darkness, M Metal, C Colorless. Anything else, such as `Ability`, shows as plain text. The symbols come from the **TCG Energy** font in `fonts/`, so install it with the others. Active energy shows up to 6 icons, attack costs 4, bench energy 4 and bench costs 3.
- **Clock:** it counts from **Clock start** at the Match clip's first frame, using the timeline frame rate. Set **Clock direction** to **Stopped** to hold the time at Clock start, for example while the clock is paused: cut the Match clip where the pause starts and ends, and set the middle piece to Stopped. For a later segment, cut the Match clip and set a new start time on the second piece.
- **Changing the game state over time:** cut the clip where the state changes, such as an attack or a knockout, and edit the values on the new clip. Each clip keeps its own values.
- **All-in-one title:** the same controls on Match, Player 1 and Player 2 pages, with tick boxes for each bench slot. `TCG Overlay (all in one, with images)` adds a picture for the active Pokémon and each bench slot: on each Player page, click the browse button next to **Active image file** or **Bench N image file**, then tick that slot's **Show picture**. Whole cards are cropped to the artwork, as with the image pieces. Use the version without images if you don't want pictures.

### Known limits of this first version

I built this without being able to open Resolve, so check these first:

- **Images:** the image pieces load a file with a Fusion Loader and read its size to frame the artwork. If the framing is off or nothing shows, tell me what you see.
- **Fonts:** if a font shows the wrong weight, set it on the inner Text+ node in the Fusion page. Or tell me which name Resolve lists, and the generator can use it.
- **Text size:** it's set from the web layout (font size ÷ 1920). If all text is uniformly too big or small, use **Text size** in the Inspector.
- **Timeline size:** it's designed for 1920×1080 timelines. Blocks scale with the timeline width.

## PNG plus a clock

In the web editor, open **Match → Resolve clock** and tick **Leave clock blank in PNG export**. The exported PNG then has an empty lime box. Put a Fusion **Text+** title over it:

1. Fonts: JetBrains Mono Bold, from `fonts/`.
2. Drag **Effects → Titles → Fusion Titles → Text+** onto a track above the overlay PNG.
3. Set Color `#00082E` and Center X `0.5526`, Y `0.0206`. Start Size at about `0.0146`, which is 28 px ÷ 1920, and adjust from there.
4. Right-click the **Text** field, choose **Expression**, and paste the expression from the editor's **Copy expression** button.
