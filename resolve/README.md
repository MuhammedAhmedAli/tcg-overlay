# Ticking clock in DaVinci Resolve

In the overlay's editor, open **Match → Resolve clock** and tick **Leave clock blank in PNG export**. The exported PNG then has an empty lime box, and a Fusion Text+ title above it in Resolve does the counting.

1. Install `JetBrainsMono-Bold.ttf` from this folder (SIL Open Font License), then restart Resolve.
2. On the Edit page, drag **Effects → Titles → Fusion Titles → Text+** onto a track above the overlay PNG. Make it as long as the match segment. The clock starts at the clip's first frame.
3. In the Inspector, set:
   - Font: JetBrains Mono, Bold
   - Color: `#00082E`
   - Center: X `0.5526`, Y `0.0206` (the middle of the lime box in a 1920×1080 timeline)
   - Size: start at about `0.02`, then nudge it until the digits fill the box the way the preview does.
4. Right-click the **Text** field, choose **Expression**, and paste the expression from the editor's **Copy expression** button. It looks like this (countdown from 19:20 at 25 fps):

```lua
:local fps = 25
local start = 1160 -- 19:20
local t = math.floor(time / fps)
local s = math.max(0, start - t)
return Text(string.format("%d:%02d", math.floor(s / 60), s % 60))
```

Set the frame rate in the editor to match your timeline before copying. To resume the clock in a later segment, set the overlay's timer to the new start time and copy the expression again for that clip.
