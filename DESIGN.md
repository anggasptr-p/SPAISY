# SPAISY design direction

Reading this as: field instrument dashboard for a school research team, in a precision-agritech
instrument language, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

## The idea

SPAISY is used outdoors, on a phone, standing next to the plot at SMAN 1 Kepanjen, sometimes in
direct sunlight. The interface is an instrument panel first: one hero reading (biopesticide tank),
comparable sensor tiles, a short trend, and a thumb-reachable actuation deck. Emerald is living crop
and biopesticide; amber and crimson only appear for a real state (low level, dry-run lock, lost link).

## Dials and why

- **ENERGY 2.** The page states its purpose once in the header, then lets large figures carry it.
  Two accent moments: the filled pump action and the tank liquid. No decorative gradients or glow.
- **RHYTHM 2.** Content has real hierarchy, so the grid is asymmetric: a hero tank tile, two compact
  sensor tiles, a wide trend, and a taller actuation deck. This is a bento only because the content
  genuinely differs in size; each cell earns its footprint.
- **MOTION 1.** Only state feedback: hover, focus, active, the liquid drift in the tank gauge, and a
  skeleton while the first frame loads. Nothing pulses to decorate. Every animation stops under
  `prefers-reduced-motion`.

## Palette (2 cores + 1 accent)

| Role | Token | Light | Dark | Reason |
| --- | --- | --- | --- | --- |
| Canvas | `--canvas` | `#F8FAFC` | `#09090B` | Off-white cuts glare outdoors; obsidian is the low-light field command view. |
| Surface | `--surface` | `#FFFFFF` | `#121216` | Cards lift by tone and a hairline border, not by shadow or blur. |
| Raised | `--raised` | `#F1F5F9` | `#1C1C22` | Nested wells: tank vessel, mode track, metric tiles. |
| Line | `--line` | `#E2E8F0` | `#27272A` | One hairline weight everywhere. |
| Ink | `--ink` | `#0F172A` | `#FAFAFA` | 17:1 on canvas; sober without pure black. |
| Muted ink | `--ink-muted` | `#64748B` | `#A1A1AC` | Secondary labels still clear 4.5:1 on both canvases. |
| Core | `--brand` | `#059669` | `#10B981` | Biopesticide green for live state, gauges, and accents. |
| Fill | `--brand-solid` | `#047857` | `#10B981` | Deeper fill under white labels so filled controls pass AA (5.3:1); dark mode pairs the bright fill with dark ink. |
| Alert | `--warn` / `--danger` | `#D97706` / `#DC2626` | `#F59E0B` / `#F87171` | Threshold and dry-run/disconnected states only. Never decorative. |

Semantic colors are stored as channel triplets so Tailwind opacity modifiers work in both themes.

## Type

- One system sans stack for labels and copy. Reason: instant paint on rural cellular, no webfont.
- System mono only for firmware-adjacent facts: sensor model, flow/relay badge, transport, timestamps.
  Reason: these are identifiers, not headings. No monospace headline.
- Every live value, timer, and level uses `tabular-nums` so digits do not jitter during updates.

## Structure and rules

- Bento is content-driven: hero tank 6/12, soil 3/12, climate 3/12, chart 8/12, deck 4/12 on desktop.
  On a phone it collapses to one column with a sticky thumb dock.
- Header holds identity, transport state, language, theme, and sign-out. Nothing else.
- The actuation deck is the only place a command can be fired; it badges the hardware truth
  (`100% MAX FLOW · RELAY 5V`) because the R385 is relay-switched, not PWM-driven.
- The tank card owns the 15% dry-run lock; when it trips, the dock disables activation and explains
  why in the same words.
- Empty, loading, offline, simulation, and locked states each say what is happening and what is next.
