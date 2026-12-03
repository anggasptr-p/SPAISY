# SPAISY design direction

Reading this as: field instrument dashboard for a school research team, in a printed field-notebook language, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

## The idea

SPAISY is used outdoors, on a phone, standing next to the plot at SMAN 1 Kepanjen. So the interface
behaves like a field notebook and an instrument panel, not a spaceship HUD: warm paper surfaces, dark
ink, one leaf green for "go", one harvest amber for "check this", and a serif voice for headings.

## Dials and why

- **ENERGY 1.** Someone is holding a phone in sunlight, sometimes with gloves. The page says hello
  once (the field photo band) and then stays quiet so the numbers win.
- **RHYTHM 2.** The dashboard has real hierarchy (reading, then action, then trend, then schematic),
  so sections vary, but the tiles stay comparable because sensor values are meant to be compared.
- **MOTION 1.** Only state feedback: hover, focus, active, chart redraw, and the pump motor and flow
  dashes that spin only while the pump is actually running. Nothing loops to decorate.

## Palette (2 cores + 1 accent)

| Role | Token | Value | Reason |
| --- | --- | --- | --- |
| Base | `paper-100` | `#F6F1E3` | Warm paper reads clearly in daylight and is less glare than white. |
| Surface | `paper-50` | `#FFFDF7` | Cards lift off the page by tone, not by shadow or blur. |
| Text | `ink` | `#16281F` | Deep green-black: over 12:1 on paper, softer than pure black. |
| Core | `leaf-600` | `#1F6F4A` | The biopesticide/leaf subject, used for the pump action and live state. |
| Accent | `harvest-500/700` | `#C67328` / `#8A4A12` | Sunset amber from the SIKAP photo; reserved for offline, simulation and warnings. |

## Type

- Headings: system serif stack (Iowan Old Style / Palatino / Georgia). Reason: a field log and a
  school research report have a voice; also zero webfont request on a rural connection.
- Body: system UI sans. Reason: maximum legibility at 11 to 14px on a phone.
- Numbers and plot tags: system mono with tabular figures. Reason: sensor values must align in a
  column and not jitter as they update every 5 seconds.

## Mobile rules

- Photo band is art-directed per breakpoint (`object-position`), so the login and dashboard keep the
  sun and horizon in frame instead of showing a flat golden strip on a phone.
- The pump switch is the first control and is a full-width 52px target, because "turn the pump on"
  is the one action the screen exists for.
- Metric tiles are a 2 x 2 grid on phones, one row of four from `lg`.
- Tap targets are at least 44 x 44. The slider's 44px band is the target, the track is 8px.
- No fixed bottom bar, so nothing covers the last row of content.

## Motif

Research plot markers: numbered tags (`01 · DHT11`) on each reading, monospace, stamped small. It ties
the UI to an actual school field plot rather than a generic dashboard.
