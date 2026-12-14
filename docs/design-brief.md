# Design brief: chrisquinn.ie (redesign onto house 1.0.1)

Filled in from `~/code/house/brief.md` on 2026-12-14, before any UI code. Covers the home page (`src/`), the `/projects/` chrome (`public/projects/_shared/projects.css` and the landing pages) and the new `/projects/house/` folder. The shipped pages are graded against `~/code/house/tells.md`; scores go in section 7.

## 1. Subject

- **What it is:** Chris Quinn's personal site: one page that says who he is in two sentences and hands you a small arcade game, One More Run, plus unlinked working pages for his projects under `/projects/`.
- **Who reads it, and in what state of mind:** people Chris sent the link to (colleagues, friends, the odd recruiter) and the curious who found it. Relaxed, a minute or two, on a phone more often than not. Nobody is here to buy anything.
- **Its one job:** know it is Chris's corner of the internet, and start a run.
- **The subject's world:** a Dublin evening at a desk, a terminal on an Arch machine, side projects that mostly stay unfinished, and a football pitch: Chris runs Phibsboro FC's app and the green field with white chalk lines is as much his vernacular as the shell. The game itself is a white square dodging blocks on a field. The distinctive choices come from the pitch, not from the terminal.

## 2. Identity

- **Whose identity:** Chris's own. Palette `palettes/chris.css`, faces per `fonts.md`.
- **Three words it should feel like:** playful, plain, outdoors. **Must not feel like:** a hacker terminal.
- **A real reference that is not a website:** a freshly lined grass pitch on a Saturday morning, seen from the stand. What we take: one big flat field of green inside a white world, thin white chalk lines that only mark what the game needs (a halfway line, a centre circle, a centre spot), and the ball sitting on the spot before kick-off. Everything around the pitch is quiet.

## 3. Palette

`palettes/chris.css` as published, nothing added. Ratios measured on 2026-12-14 (WCAG 2.x relative luminance).

| Role | Hex | On paper | Job on this site |
|---|---|---|---|
| paper | `#ffffff` | 1.00 | The page. Also the player square, the chalk and the warning ticks on the field (8.64 on hue) |
| surface-2 | `#f3f6f4` | 1.09 | Quiet fills: the shell's group, the specimen's code blocks, "Today" on plans |
| ink | `#1c2620` | 15.58 | Headings, body that matters |
| ink-2 | `#48544d` | 7.92 | Lede and supporting text |
| ink-3 | `#5f6d67` | 5.43 | Metadata: the tip line, the footer's build line, dates |
| faint | `#8b958f` | 3.09 | Disabled and decorative only |
| line | `#dde4df` | 1.29 | Borders at rest: cards on `/projects/`, table rules, the footer rule |
| line-strong | `#c3cdc6` | 1.63 | Hover border on a card |
| hue (forest green) | `#245538` | 8.64 | Links, the primary button, focus, and the one large fill: the game field |
| hue-hover | `#1b4229` | 11.30 | Hover on links and buttons |
| hue-deep | `#132f1e` | 14.45 | Obstacle fill on the field; text on tint (11.70 on hue-tint) |
| hue-tint | `#dcebe0` | 1.24 | Selection, the "new best" pill and "live/done" chips, obstacle outlines on the field (6.99 on hue) |
| on-hue | `#ffffff` | | Text on the field and on the primary button (8.64) |
| danger | `#a93a3a` | 6.26 | The game's seekers (with a danger-tint outline, 7.32 on hue), error states |

The hue's job here: it is the colour of anything you can press, and the colour of the pitch. The field is the page's one large hue area; no other section, band or panel is green.

Two findings to send back to the house repo (not fixed locally; the copies stay untouched):

- `line-strong` is 1.63:1 on paper, under the grammar's own 3:1 for UI edges, and `house-shadcn.css` used it for `--input`. **Fixed in house 1.0.1:** a new `--house-line-input` (`#7a8680`, 3.78:1), `--input` points at it, and `house.css` has `--house-border-input`. The footer shell and the specimen input use it, on a `surface-2` fill.
- The header comment of `chris.css` said ink-3 is 5.1:1; measured it is 5.43. Corrected in 1.0.1.

## 4. Type

- **Text face:** Red Hat Text (variable), 400 body, 500 for the HUD labels and button text. Softly rounded, friendly without being childish, and not one of the faces every generated page reaches for. It replaces Inter, which the old site used by default (tell 12).
- **Display cut:** Red Hat Display (variable), 600 for the h1 and h2, 500 for h3. Same voice, slightly rounder at size. The h1 is set at the grammar's `display` size, clamp(2.75rem, 7vw, 4.25rem), line height 1.05, tracking -0.02em, ink, one colour.
- **Mono:** JetBrains Mono, only for what is genuinely code or tabular: the score digits (`tabular-nums`), the key caps in the game hints (`<kbd>`), the footer shell's input and output, and the short commit hash. Nothing else on the page is mono.
- **Departures from the grammar's scale or weights:** none. Body is `md` (17px from 640px up). The lede is `lg`. The game's h2 is `2xl`. The game-over headline is `xl` on phones and `2xl` from 640px.

## 5. Layout

**Concept:** a white page with one sentence about Chris at the top, running straight into a wide green pitch where the game waits on the centre spot; everything else is small, grey and below.

Alignment: left, everywhere, including the copy inside the field. Content column 64rem on laptops (the field takes the full column); prose capped at 40rem.

The wireframes below were drawn in round 1 with the proposed h1. As built, the h1 is "Hello, internet." (one line on both widths) and the lede opens with "I'm Chris, and this is my playground."; the field still starts at about 400 to 460px.

### Phone, 390 x 844 (16px gutters, first screen)

```
┌────────────────────────────────────┐ 0
│                                    │ 48 top (safe area)
│ I'm Chris, and this                │ h1 display 44/46, ink, 600
│ is my playground.                  │
│                                    │ 24
│ It's not a portfolio. I build      │ lede lg 20/32, ink-2, 40rem cap
│ things to find out what happens    │
│ when an idea becomes code, and     │
│ most of them stay unfinished. The  │
│ one below is a game.               │
│                                    │ 48
│ One more run                       │ h2 2xl, ink
│ Score 0000        Your best 0310   │ labels text-face ink-3, digits mono ink
│ ╭────────────────────────────────╮ │ 12; field: hue fill, radius 16, no border
│ │ You could leave. Or you could  │ │ idle copy, on-hue, top-left, 16 in
│ │ try to beat my best.           │ │
│ │ Drag anywhere to move.         │ │ ink of hue-tint, sm
│ │ ┌──────────────┐               │ │
│ │ │ Start a run  │               │ │ paper button, hue-deep text, 44 tall, 10px radius
│ │ └──────────────┘               │ │
│ │                                │ │
│ │─ ─ ─ ─ ─ ─ ╭───╮ ─ ─ ─ ─ ─ ─ ─ │ │ chalk halfway line (portrait field: horizontal)
│ │            │ ■ │               │ │ paper square settled on the centre spot
└─┴────────────╰───╯───────────────┴─┘ 844, fold
  (field runs on to min(68svh, 540px), then the tip line, then the footer)
```

Below the fold on a phone: the rest of the field, a one-line tip in ink-3 (`sm`, text face), 64 of space, then the footer.

### Laptop, 1280 x 800 (64rem column, 24px gutters, first screen)

```
┌──────────────────────────────────────────────────────────────────────────────────┐ 0
│            ┌─────────────────────── 64rem / 1024px ───────────────────────┐      │ 96 top
│            │ I'm Chris, and this is my                                     │      │ h1 display 68/71
│            │ playground.                                                   │      │
│            │                                                               │      │ 24
│            │ It's not a portfolio. I build things to find out what         │      │ lede lg, 40rem
│            │ happens when an idea becomes code, and most of them stay      │      │
│            │ unfinished. The one below is a game.                          │      │
│            │                                                               │      │ 48
│            │ One more run                     Score 0000   Your best 0310  │      │ h2 left, HUD right
│            │ ╭───────────────────────────────┬───────────────────────────╮ │      │ 12; field 16:9, 1024 x 576
│            │ │ You could leave. Or you could │                           │ │      │ idle copy top-left, max 22rem
│            │ │ try to beat my best.          │                           │ │      │
│            │ │ Arrow keys or WASD to move.   ╭─┴─╮                       │ │      │ kbd caps in mono on tint
│            │ │ Space to start, Esc to pause. │ ■ │                       │ │      │ square on the centre spot
│            │ │ ┌─────────────┐               ╰─┬─╯                       │ │      │
│            │ │ │ Start a run │                 │                         │ │      │
│ 800 fold ──│─│─└─────────────┘─────────────────│─────────────────────────│─│──────│
│            │ ╰─────────────────────────────────┴─────────────────────────╯ │      │ (field ends at ~1035)
│            │ The ticks on the edges show where the next block comes in.    │      │ tip, sm, ink-3
│            │                                                               │      │ 96
│            │ There's a tiny shell here too. Type help.                     │      │ label sm ink-2
│            │ ┌───────────────────────────────────────────┐                 │      │ input 40, mono, 10px radius,
│            │ │ $                                         │                 │      │ line border on surface-2 fill
│            │ └───────────────────────────────────────────┘                 │      │
│            │ ───────────────────────────────────────────────────────────── │      │ line rule
│            │ © 2026 Chris Quinn. Built because I could.             GitHub │      │ sm; GitHub a word link
│            │ No cookies and no tracking. Version 1.0.0, build 1a2b3c4.     │      │ sm, ink-3; hash in mono
│            └───────────────────────────────────────────────────────────────┘      │
```

The field's top edge lands at about 460px on both widths, so green is on the first screen of every device, with the square visible on it.

### The game, state by state

- **Idle:** the field with its chalk lines, the square on the centre spot, the copy and the Start button top-left. On phones the hint says "Drag anywhere to move"; on laptops it names the keys with `<kbd>` caps.
- **Running:** HUD digits update above the field; a small pause button (icon with `aria-label`, 40px, top-right inside the field, paper at 15% over the field, no blur) on pointer devices only.
- **Paused / over:** a hue-deep scrim at 88% over the field (no backdrop blur), content left-aligned in a 24rem block: the game-over headline from `content.ts` (display face, `xl`/`2xl`), then one sentence, "You scored 0420. Your best is 0610.", with a "New best" status pill (full radius, hue-tint fill, hue-deep text) when it is. Buttons: "Try again" (paper on field) and "Back to reality" (text button in on-hue, underlined). Then "Your best is kept in this browser only." in `sm`.
- **Canvas unavailable:** the field stays green with one sentence in on-hue: the existing "The rest of the page still works" copy.

### Canvas colours

`src/lib/palette.ts` keeps the `Palette` shape. It reads ten `--game-*` custom properties that `src/index.css` defines in the project layer, each pointing at a house token, so the renderer never holds a hex (the fallback object in `palette.ts` holds the chris values):

| Palette key | `--game-*` | Default (house token) | Used for |
|---|---|---|---|
| `bg` | `--game-bg` | `--house-hue` | The field |
| `surface` | `--game-surface` | `--house-hue-hover` | (unused by the renderer today) |
| `surface2` | `--game-surface-2` | `--house-hue-deep` | Block and bar fill |
| `fg` | `--game-fg` | `--house-hue-tint` | Block outline, impact sparks |
| `muted` | `--game-muted` | `--house-hue-tint` | Bar outline |
| `faint` | `--game-faint` | `--house-hue-tint-2` | Hazard ticks on bars |
| `line` | `--game-line` | `--house-hue-hover` | (spare) |
| `lineStrong` | `--game-line-strong` | `--house-paper` | Chalk lines, drawn at 18% alpha |
| `accent` | `--game-accent` | `--house-paper` | The player square, warning ticks, trail and burst |
| `danger` | `--game-danger` | `--house-danger` | Seekers (with a danger-tint outline so they read on green) |

Renderer changes that follow (`src/game/render.ts`): the cached dot grid becomes the chalk markings (halfway line across the short axis, centre circle, centre spot); the radial vignette is removed (a gradient wash, tell 5); the death flash uses `accent` instead of a hard-coded rgba; the glow behind the player is dropped (a halo is a glow, tell 20, and on green it muddies the square); the idle square no longer breathes, see "one moment of motion" below. The engine, collisions and difficulty are untouched.

### Retro mode (Konami) stays, as the one dark moment

`:root[data-theme='retro']` in `src/index.css` overrides the `--house-*` tokens (paper becomes a phosphor near-black, ink a pale amber, hue amber) and the `--game-*` tokens (field near-black, player amber), and keeps the scanlines. It is opt-in, behind the Konami code or `theme retro` in the shell. Ruled (round 1): it is no longer restored on the next visit, so the first load is always the light page; it lasts one visit. Copy on the field reads `--field-ink`, `--field-ink-2` and `--field-scrim`, which retro remaps, so the idle copy stays legible in amber.

### The one bold element

**The game field as a pitch.** A full-column, 16px-radius block of forest green with thin chalk lines and a white square waiting on the centre spot, directly under the headline. It is the page's one large hue fill, the one thing in colour you see on arrival, and it is the thing you came to do. It is Chris's because it joins his two worlds: the code that draws it and the pitch it is drawn as.

**One moment of motion:** on load, the square settles onto the centre spot (it drops 8px and fades in, 360ms, ease-out, once). Nothing else on the page animates at load, the headline and lede included. Toasts slide in 240ms because the person caused them (an achievement). Reduced motion: the square is simply there, toasts appear.

### What stays quiet

- The headline and lede: ink and ink-2 on white, no entrance, no accent word, no eyebrow.
- The HUD: one line of small text, labels beside values, no boxes.
- The footer: the shell as a plain input, two short lines of grey text, one word link.
- Buttons outside the field: one primary in hue only inside `/projects/`; on the home page the only buttons are inside the field.
- Toasts: paper, `shadow-float`, no border, 20px radius, the title in ink, the detail in ink-2. An achievement shows the Trophy icon in hue (it says what kind of message it is); other toasts show no icon and no label.
- No background texture anywhere: the hero dot grid goes.

### What is removed from the home page

The "System online" eyebrow and its pulsing dot; the blinking caret and the `➜ ~/chrisquinn/playground` prompt line; "there's a game" with its arrow icon; the hero dot grid; the `README.md` window chrome with its three dots; the Build / Break / Ship cards with icons, `$ make` lines, hover lift and rotating icons; the "A small distraction" eyebrow; the three-box HUD with uppercase mono labels above values and "LVL"; the gamepad and keyboard icons in the overlays; the `[ Start game ]` uppercase mono button and every glow shadow; `backdrop-blur` on overlays, the pause button and toasts; "Achievement unlocked" and "System message" labels; the footer's mono `static · no tracking · v · sha` line and its green dot; icon-only social links; `class="dark"`, `color-scheme: dark` and the dark `theme-color`.

### Copy

- `<title>` and `og:title`: "Chris Quinn's playground" (the old title used a spaced em dash).
- h1: "Hello, internet." Ruled (round 1): it is Chris's own line and what people know the site by; a greeting in his voice is a statement, not a label.
- Lede: "I'm Chris, and this is my playground. It's not a portfolio. I build things to find out what happens when an idea becomes code, and most of them stay unfinished. The one below is a game."
- Game h2: "One more run". Idle: "You could leave. Or you could try to beat my best." Tip lines kept from today, in sentence case.
- Footer: "© 2026 Chris Quinn. Built because I could." and "No cookies and no tracking. Version x, build `sha`."
- Retro toast: "Retro mode is on" / "30 extra lives granted. (Not really.)"; off: "Back to the future" / "Modern mode restored." Sentence case, no shouting.
- The shell's commands and answers stay as they are (it is an easter egg in the vernacular of a shell). The console greeting moves from lime to the hue.
- noscript: the h1 and lede in the text face on white, with "The game needs JavaScript. Everything else you have just read."

### `/projects/` chrome (B)

Section 1 of `projects.css` becomes the chris palette and house tokens copied in with `house 1.0.0` in the header, plus `@font-face` for the three self-hosted `latin-wght-normal.woff2` files in `public/fonts/`. The `--pj-*` names stay as aliases onto `--house-*` so `hub.css` and `projects.js` keep working. The `prefers-color-scheme: dark` block goes. Then, keeping every `.pj-*` class:

- Type: `.pj-h1` display face 600 at `3xl`; `.pj-h2` 600 at `2xl`; `.pj-h3`/`.pj-h4` 500/600 at `xl`/`base`; `.pj-lede` `lg` ink-2; sizes snap to the scale. `.pj-eyebrow`, `.pj-part-no`, `.pj-item-date` and the carousel position leave the mono for the text face (dates get `tabular-nums`). `.pj-toc-title` and `.pj-comp-notes h5` lose uppercase and tracking.
- Edges: `.pj-card` keeps its border and loses its shadow (a card at rest); radius 16. `--pj-shadow` becomes `none` (its role was "card at rest", so `hub.css` cards lose theirs too, which the grammar wants), and floating things (`.pj-status`, the dialog, comment pins) take `--house-shadow-float` or `--house-shadow-modal`. `.pj-today` and `.pj-note` become `surface-2` fills with no border and no coloured side stripe. `.pj-shot` loses its shadow and takes a 1px line border and the 12px media radius. The sticky `.pj-top` loses `backdrop-filter` and becomes solid paper with its bottom line.
- Controls: `.pj-btn` 10px radius, 40px (32 small); primary is hue with on-hue text, hover hue-hover; no lime anywhere. `.pj-input` 40px, 10px radius. Chips are full-radius status pills: live/done hue-tint with hue-deep text; doing outlined in hue. The dialog takes the 20px sheet radius.
- Comment pins: open is `warning`, picked up is `hue`, done is `ink-3` (they were orange, blue and grey hex values).
- Layout: `.pj-shell` max 64rem; `.pj-shell--narrow` 40rem.
- Markup: delete the `~/projects…` eyebrow paragraph on all seven pages that have one, and the `Open →` / `Open the plan →` spans on `index.html` and `q3/index.html` (the heading link already says where it goes). "Part 1/2/3" stays: the parts are a real sequence.
- `62lower/hub.css` keeps reading the aliases and should read correctly with no edit. It carries tells of its own (uppercase letter-spaced section heads and gate labels, a border plus shadow on decisions until `--pj-shadow` goes to none, mono gate numbers) and `62lower/index.html` has five `→` in its tile feet. They are 62 Lower's own page, so per the brief I leave them unless the orchestrator says to remove the five arrows and the uppercase there too.

### `/projects/house/` (C)

`index.html` (what the house system is, who uses which palette, a link to github.com/chris-88/house), `plan.html` (house 1.0.0 released, this retrofit in flight, what comes next, the two findings above as open questions) and `design.html`: the palette swatches with their ratios, the type scale set in the real faces, the spacing steps drawn as bars, the shape table drawn, the three edge rules as three examples, buttons, an input, chips, a status pill, links, and the tells list. Its own styles go in `house-specimen.css`, scoped under `.hs`, reading the `--house-*` tokens from `projects.css`. `data-project="house"`, no backend, `noindex`, not in the sitemap. A card for it on `/projects/`.

### Meta and assets

`index.html`: `lang="en-IE"`, no `class="dark"`, `color-scheme` light, `theme-color` `#ffffff`, OG alt "A white card with forest green: I'm Chris, and this is my playground, beside a green game field with a white square on the centre spot." `site.webmanifest`: theme and background `#ffffff`. `favicon.svg`: a 64px forest-green rounded square (the field) with a white rounded square in the middle (the player). `scripts/og-image.mjs`: white card, the h1 in Red Hat Display ink at left, the lede line in ink-2, `chrisquinn.ie` in ink-3, and the field at right with chalk lines, the square and two blocks. Red Hat is not installed on this machine, so the script will point a temporary fontconfig file at the fontsource `woff2` files in `node_modules` for the `rsvg-convert` run instead of installing fonts system-wide; I will check the rendered PNG by eye.

## 6. Review against the brief

**Would I have landed somewhere like this from a similar prompt with no brief?** My first pass, before writing this, was the default shadcn landing in green: a centred "Hello, internet." with a green "Play the game" button, the intro kept as three light cards with icons, the game in a bordered grey box with three stat tiles above it, the whole hero fading up on load. Every part of that is a default:

- Centred hero with a CTA button: replaced by a left-aligned statement headline that runs straight into the field. The field's own Start button is the only call to action, and it is on the first screen on both widths, so the hero button is cut.
- "Hello, internet." as the h1: I proposed replacing it with "I'm Chris, and this is my playground." The orchestrator kept "Hello, internet." (Chris's own line, a statement in his voice) and moved my sentence to the start of the lede, so the name and the site's one idea are still in the first two lines.
- Build / Break / Ship as cards: removed outright, not restyled. Its one useful sentence ("a playground, not a portfolio") moved into the h1 and lede.
- A grey canvas in a bordered box: replaced by the field as the one hue fill. Green carries meaning here because the green thing is the thing you press and play.
- A dot grid as texture: a generic "tech" background. Replaced inside the field by chalk lines that come from Chris's world. This is the riskiest choice in the plan; the fallback, if it reads as a gimmick in the screenshots, is a plain field with the centre spot only.
- Three stat tiles: replaced by one line of text, labels beside values.
- A fade-up entrance on the headline: replaced by the square settling on its spot, the only load motion.

**Which tells is this plan closest to, and what keeps it clear?**

- 1 and 4 (near-black page with one bright accent): retro mode is exactly this. It is kept only as an opt-in easter egg, never the first load, mapped onto the new tokens. Named here as the one exception.
- 7, 8, 10, 11 (card kit, three cards, bento, border plus shadow): the home page has no cards at all. On `/projects/` the cards hold projects and documents (objects you choose between), with a border and no shadow; the hover changes only the border.
- 9 (big-number hero): the score digits are the nearest thing; they live in one small line above the field, not in the hero.
- 13, 16, 18 (eyebrows, decorative mono, labels above values): eyebrows gone on both surfaces; mono kept only for scores, keys, the shell and the commit hash; labels sit inline.
- 15 (middle dots, spaced dashes): the footer line, `<title>` and OG title rewritten as sentences. The `/projects/` `<title>`s ("Q3 Interiors · Projects") keep their dot: they are browser tab titles, not page copy, and changing them means touching every product page. Flagged, not changed.
- 19, 20, 21 (scroll reveals, hover lift and glow, blinking caret): none. Hover is colour and border only; the caret and pulse dot are gone.
- 22, 23 (arrows, "Get started"): no arrows; buttons say what happens ("Start a run", "Try again").
- 24 (triplets): "Build. Break. Ship." is gone, and the lede was rewritten to avoid the original "building things, figuring out how stuff works, and seeing what happens" triplet.
- 25 (an icon beside everything): icons survive only on the pause button (with a label) and the achievement toast.

**Which grammar rules does the brief bend, and why?**

- "Light only": retro mode is a dark scheme. Kept because it is an easter egg the visitor triggers, not a design of the page, and Chris asked to keep the easter eggs.
- "One moment of motion": the running game is continuous motion. It is motion the person caused, which the grammar welcomes; at idle the canvas is now still apart from the one entrance, where before it breathed forever.
- No other rule is bent. The field is the one large hue area; the 16px radius treats it as a panel; the inputs follow the default control size.

**What changed as a result of this review:** the hero lost its button and its fade; the h1 changed from "Hello, internet." to a sentence with a name and a verb; the intro section was cut rather than restyled; the stat tiles became one line; the idle breathing animation and the player glow were cut; the dot grid became chalk lines with a stated fallback; retro mode was named as the single exception and its persistence put to the orchestrator; the `--pj-shadow` alias was set to `none` instead of restyled, which also clears the card shadows on the 62 Lower hub without touching its file; and two palette findings (line-strong contrast, the ink-3 header ratio) were written up for the house repo instead of patched locally.

## 7. Before shipping

Builder's self-grade, round 2 (the orchestrator grades). Screenshots of the built preview at 390 x 844 and 1280 x 800, full page, in `/home/chris/.claude/jobs/f8cb0263/tmp/shots/`: home idle, running and game over; `/projects/`; `/projects/house/` (landing, plan, design); `/projects/q3/plan.html` and its landing; `/projects/62lower/`; plus home in retro mode at 1280. No horizontal scroll at 390 on any of them.

**Tells walk.**

| Page | Tells hit | Notes |
|---|---|---|
| Home (idle, running, over) | none | Mono only on scores, keys, the shell and the build hash. No eyebrow, caret, arrow, glow or lift. One hue fill (the field). |
| `/projects/` | none | Three cards, each a project, a border and no shadow, no icon, no arrow. h1 is now a statement ("What I'm working on"). |
| `/projects/house/` landing, plan, design | none | Swatch hex values are mono because they are code. "Next, in order" and the tells list are numbered because they are sequences or are referred to by number. |
| `/projects/q3/plan.html` | none | Round 3: "Today, Friday 11 December 2026" and "Website at q3interiors.ie" replace the middle dots in the page's own copy. |
| `/projects/62lower/` | none | Round 3: "Gate 1: Calculator"; the hub's decision meta and counts read as sentences. The arrows, uppercase heads and gate labels and mono gate numbers went in round 2. |
| Retro mode | 1 and 4, by design | The named exception: an opt-in easter egg for one visit. |

**Rubric (0 fails, 1 partly, 2 yes).**

| Line | Home | `/projects/` chrome and house pages |
|---|---|---|
| Must: zero tells | 2 | 2 |
| Must: palette is the brief's, hue only where it means something, one large fill | 2 | 2 |
| Must: faces, scale and weights; sentence case | 2 | 2 (62 Lower's step names and some Q3 content keep 600 weights from their own markup) |
| Must: radii, edges, no prose in cards | 2 | 2 (the hub's decision cards keep a coloured left edge for "open"; no shadow now) |
| Must: one entrance, nothing on scroll, reduced motion | 2 | 2 |
| Must: 390, no scroll, 16px gutters, 40px targets | 2 | 2 (crumbs and contents links padded to 40px; inline prose links are exempt) |
| Must: AA contrast, visible focus | 2 | 2 (focus turns white on the field) |
| Should: identity without the logo | 2 | 1 (calm and consistent, but the chrome is quieter than the home page by design) |
| Should: one memorable element, seen first | 2 | 1 (the chrome has none of its own; the projects are the content) |
| Should: hierarchy by type and space | 2 | 2 |
| Should: copy reads as one person | 2 | 2 |
| Should: something removed | 2 | 2 |

Middle dots left after round 3: the five `/projects/` tab titles (ruled to stay), and 21 on the Q3 design page that show the product as it is: 17 inside product mocks in `.q3-stage` (choices, step heads, list groups, due chips, the price line, the quote line) and 4 in prose that quotes a product label word for word ("Book call · Fri 27 Nov, 10:30", "Draft ·"). `q3-components.js` keeps its 2, which are product UI.

**Removed before shipping:** the hero's "Play" button (the field's own Start button is on the first screen), and the HUD's speed and level readout (it changes nothing a player decides; the score and the best are what matter). The intro section with its three cards was removed outright in section 6.
