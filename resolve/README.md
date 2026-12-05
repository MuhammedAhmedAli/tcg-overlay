# Using the overlay in DaVinci Resolve

There are two ways to use the overlay in Resolve:

- **Fusion title template**, recommended. Everything on the overlay is editable in Resolve's Inspector, and the clock ticks by itself.
- **PNG plus a clock.** Export a PNG from the web editor and lay a Text+ clock over it. This is described at the end.

## Fusion title template

`TCG Overlay.setting` is a Fusion title. It starts from the sample match. To start from your own match, open the web editor, go to **Match → Resolve template**, and click **Download template**. That gives you a template whose defaults are everything currently on screen.

### Install (once)

1. Install every font in `fonts/` (SIL Open Font License), then restart Resolve.
2. Copy `TCG Overlay.setting` into Resolve's title templates folder:
   - Windows: `%AppData%\Blackmagic Design\DaVinci Resolve\Support\Fusion\Templates\Edit\Titles\`
   - macOS: `~/Library/Application Support/Blackmagic Design/DaVinci Resolve/Fusion/Templates/Edit/Titles/`
   - Linux: `~/.local/share/DaVinciResolve/Fusion/Templates/Edit/Titles/`
3. Restart Resolve. On the Edit page the template is under **Effects → Titles → Fusion Titles → TCG Overlay**.

### Use

- Drag **TCG Overlay** onto a track above your footage. The centre is transparent.
- Select the title and open the Inspector. The controls are grouped into pages:
  - **Match:** event title, round, clock start in seconds, clock direction, and an overall text size.
  - **Player 1 and Player 2:** name, country code, record, games won, prizes left, player colour, and the Energy, Supporter and Retreat used-this-turn toggles.
  - **Active Pokémon and each bench slot:** name, image, image zoom and up/down shift, HP and max HP (the bar and its colour follow), status, tool, attached energy, and attacks with cost and damage.
  - Tick boxes show or hide each bench slot, the second attack, the status and the tool.
- **Images:** the template in the repo has no image slots, so it never shows Media Offline. The image boxes are plain panels. For pictures, tick **Include Pokémon image slots** in the web editor before downloading. Then every slot needs a Media Pool clip picked under that slot's **image (Media Pool clip)** control, because an empty slot shows Media Offline. Each picture fills its box, and you can adjust it with zoom and shift.
- **Energy and costs** are typed as letters separated by spaces, such as `R P` or `C C C`. They show as letters, not coloured icons.
- **Clock:** it counts from **Clock start** at the title's first frame, using the timeline frame rate. For a later segment, cut the title and set a new start time on the second piece.
- **Changing the game state over time:** cut the title where the state changes, such as an attack or a knockout, and edit the values on the new piece. Each piece keeps its own values.

### Known limits of this first version

I built this without being able to open Resolve, so check these first:

- **Images:** an empty Media Pool image slot shows Media Offline, which is why images are opt-in.
- **Fonts:** if a font shows the wrong weight, set it on the inner Text+ node in the Fusion page. Or tell me which name Resolve lists, and the generator can use it.
- **Text size:** it's set from the web layout (font size ÷ 1920). If all text is uniformly too big or small, use **Text size** on the Match page.
- **Timeline size:** it's designed for 1920×1080 timelines. Blocks scale with the timeline width.

## PNG plus a clock

In the web editor, open **Match → Resolve clock** and tick **Leave clock blank in PNG export**. The exported PNG then has an empty lime box. Put a Fusion **Text+** title over it:

1. Fonts: JetBrains Mono Bold, from `fonts/`.
2. Drag **Effects → Titles → Fusion Titles → Text+** onto a track above the overlay PNG.
3. Set Color `#00082E` and Center X `0.5526`, Y `0.0206`. Start Size at about `0.0146`, which is 28 px ÷ 1920, and adjust from there.
4. Right-click the **Text** field, choose **Expression**, and paste the expression from the editor's **Copy expression** button.
