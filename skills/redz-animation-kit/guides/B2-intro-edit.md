## B2. Intro edit

### What it does
Turns a 20 to 75 s on-camera intro read into a remembered opening: small, clean animated graphics beside the
speaker that show each idea (cards, chips, counters, bars, a real waveform), landing on stressed words, with a
light camera zoom and a sound-effects pass keyed to every move. Inputs: the intro clip, optional brief and accent
colour. Output: `out/final.mp4` with voice + effects mixed, `storyboard.json`, a cue table.

### Numbers
| Property | Value |
|---|---|
| Canvas | 1920x1080 (or 3840x2160 for 4K sources; every px below doubles); source fps (30 default, 60 max) |
| Read clean-up | splice only false starts and dead air: keep 0.08 s before a kept range's first word and 0.15 s after its last; 20 ms equal-power crossfades; ranges >= 0.1 s |
| Safe zone | measured per clip from 8 stills; typical centred face + gestures x 675 to 1175, y 175 to 800 |
| Columns (1080p) | left x 130 to 650; right x 1280 to 1810; vertical anchor y 520 (eye line); chest band top y 860 |
| Edge margin | >= 100 px from every edge at maximum zoom |
| Type | Inter (any similar open-licence grotesque): headline 86 px 700, tracking -0.02 em, line-height 1.0; h2 66 px; sub 34 px 500 `#E5E5EA`; label 24 px 500 `#8E8E93`; big stat 150 px 700, tracking -0.04 em, tabular |
| Text shadow over footage | `0 3px 12px rgba(0,0,0,.45)`; none inside cards; no glow; sentence case |
| Palette | `#FFFFFF` text, `#E5E5EA` secondary, `#8E8E93` muted, `#3A3A3C` subtle UI, `#1C1C1E` dark card, accents `#007AFF` blue, `#34C759` green, `#FF9500` orange, `#FF3B30` red; ONE accent per video (warm light: orange, cool or neutral: blue) |
| Glass card | radius 20 px, fill `rgba(28,28,30,.78)` (or top-light gradient white .15 to .03 over `rgba(18,18,20,.34)`), backdrop blur 20 px, 1.5 px inner stroke `rgba(255,255,255,.18)`, shadow `0 12px 30px rgba(0,0,0,.35)`, padding 24/28, row gap >= 14 px; panels 25 to 75 % of frame width |
| Pill | radius 999, 36 px 700 text, leading 13 px accent dot |
| Ease: snapOut (every entrance) | cubic-bezier(0.08, 0.98, 0.18, 1) |
| Ease: mid (repositions, zoom-outs) | cubic-bezier(0.70, 0.00, 0.30, 1) |
| Ease: exitIn (every exit) | cubic-bezier(0.70, 0.00, 0.84, 0.00) |
| Ease: drift (holds) | cubic-bezier(0.30, 0.00, 0.70, 1) or linear |
| Durations (30 fps) | entrance 20 to 40 f (0.67 to 1.33 s); opacity helper 5 f (0.17 s) inside the move; reaction 10 f; exit 12 to 18 f (0.4 to 0.6 s); punch 12 to 15 f; zoom-out 20 to 24 f |
| Word ramp | per word y +0.9 em, opacity 0, blur 0.12 em to rest; 0.5 s, stagger 0.085 s; optional line scale 1.06 to 1.0 over 0.6 s |
| Card entrance | from x +-110 px, y +30 px, rotation +-3 deg, scale 0.96, opacity 0; 0.8 s snapOut; then drift 12 px along travel |
| Mask slide-up | y 115 % to 0, 0.7 s; mask side padding 200 px so sideways exits are not clipped |
| Exits | slide away 0.45 s exitIn, or scale 1.0 to 1.08 + fade 0.4 s for centred items |
| Overlap rule | next movement starts at the midpoint of the previous one: at = prevStart + 0.5 x prevDur |
| Hold rule | anything on screen > 1.5 s drifts (20 to 40 px at 4K, or +-1 % scale) |
| Zooms | punch 1.05 to 1.09 in 0.45 to 0.5 s, then drift to +1.5 to 2 % linearly over 2 to 3 s; zoom-out 0.7 to 0.8 s mid; opening push 1.00 to 1.03; final push to 1.12 into the cut; origin between face and active column |
| Peak travel | <= 7 px per frame at 1080p (no motion blur available; never fake it with big blurs) |
| Sync | entrance start = stressed word start - 0.08 s; rows on their own words; counters run the length of their phrase |
| Pace | one card per thought: about 5 s for dense reads, 8 to 12 s for reflective; >= 5 cards; empty frames on personal lines |
| SFX levels | whooshes -22 to -31 dB, clicks -20 to -28, ticks -28 to -32, blips -20 to -24; SFX median 12 to 20 dB under the voice |
| SFX density | <= 8 cues per 5 s; never the same sound twice within 1.5 s; pan left column -0.35, right +0.35 |
| Mix | voice + effects about -14 LUFS (K5) |

### Method
1. Make the project (K1) at the source size and fps, duration = clip length. Copy the clip; never modify the original.
2. Transcribe the read to `words.json` (K3/K4). If it has false starts or long dead air, splice them out first
   with ffmpeg (ranges and padding from the table, 20 ms crossfades) and transcribe again; never trim a good read.
3. Frame study: 8 stills across the clip into one sheet. Write `safeZone`, `columns` and `accent` into
   `storyboard.json`.
4. Plate: extract the clip's frames into `assets/plate/` at the project fps (snippet below). The page draws frame
   round(t x fps) + 1 into the `film` canvas, so glass blur and soft shadows composite correctly (the tools have no
   alpha output). Wait for the first plate image in `FILM.ready`.
5. Storyboard one card per spoken thought: id, start/end, column, content (kicker, headline <= 5 words per line,
   <= 2 lines, rows, pills, bars, counter), motion in/hold/out, zoom. Visualise, do not caption: a card is a small
   piece of UI that shows the idea, text is its label. A card that is only a kicker for more than 0.5 s is a bug.
6. Build `shots.js`: one table of named times at the top (from `words.json`), every element's transform a pure
   function of t through the four eases. Each moving thing gets its own wrapper per movement (entrance, drift,
   exit never fight over one transform). The camera zoom scales the plate and the graphics layer together.
7. Preview stills at every landing, every mid-transition and every zoom peak; fix collisions with the safe zone,
   clipped exits, crowding at zoom; re-preview. Then a 12-frame sheet.
8. Sound: write `cues.json` from the same named times. Whoosh on the fastest part of a move (start of an entrance,
   middle of a slide, end of an exit), click/blip on the landing frame, ticks for counters and rows, one `thud` or
   `riser` at most for the biggest moment. Silence on clean-footage moments and slow zooms. Mix voice + cues (K5).
9. Render with the mix as audio; probe; report a table time / card / motion / zoom / sound.

Plate extraction and the storyboard card shape:
```bash
ffmpeg -i intro.mp4 -vf fps=30,scale=1920:1080 -q:v 3 my-intro/assets/plate/%05d.jpg
```
```json
{ "id": "c3", "start": 7.37, "end": 13.10, "stressedWord": "nine", "column": "right",
  "content": { "kicker": "Last season", "counter": { "from": 0, "to": 9, "unit": "beds" } },
  "motion": { "in": ["cardIn", "count"], "hold": "drift y-12", "out": ["cardOut"] },
  "zoom": { "at": 7.45, "scale": 1.06, "origin": "40% 42%", "driftTo": 1.02, "outAt": 12.2 } }
```
Ease helper (cubic-bezier solved per frame, pure function of t):
```js
const bez = (x1, y1, x2, y2) => (p) => { let lo = 0, hi = 1, s = p;
  for (let i = 0; i < 24; i++) { s = (lo + hi) / 2; const x = 3*(1-s)*(1-s)*s*x1 + 3*(1-s)*s*s*x2 + s*s*s; x < p ? lo = s : hi = s; }
  return 3*(1-s)*(1-s)*s*y1 + 3*(1-s)*s*s*y2 + s*s*s; };
const snapOut = bez(.08,.98,.18,1), mid = bez(.7,0,.3,1), exitIn = bez(.7,0,.84,0);
const k = (t, t0, dur, ease) => ease(Math.min(1, Math.max(0, (t - t0) / dur)));
```

### Shot cards

#### P67 Full intro with glass cards
- Makes: a 30 to 45 s on-camera intro with 6 to 8 glass UI cards, one zoom per beat and a keyed sound pass
- Route: ffmpeg + overlay page
- Settings: 1920x1080, source fps, clip length, plate drawn in page, one accent, no music

~~~text
Make a finished intro from my on-camera read [FILE: intro_take3.mp4] for a video about [TOPIC: how I cut my grocery bill in half in three months].
What to make: the same length as the read (splice out false starts only, 20 ms crossfades), 1920x1080 at the clip's frame rate, footage untouched apart from zoom.
Look: graphics sit beside me, never on my face: measure the face-and-hands box from 8 stills first. Dark glass cards: radius 20 px, fill rgba(28,28,30,.78), 20 px backdrop blur, 1.5 px inner stroke rgba(255,255,255,.18), shadow 0 12px 30px rgba(0,0,0,.35). Inter: headlines 86 px bold, tracking -0.02 em; labels 24 px medium `#8E8E93`. White text, one accent: `#FF9500` if my room is warm, `#007AFF` if cool.
Scene / Shots: one card per spoken thought, 6 to 8 cards, each visualising the idea rather than captioning it: a receipt card whose total counts down from 412 to 198, chips for three habits, a bar that drains, a weekly calendar ticking off. Leave the frame clean on personal lines and the first second.
Motion: entrances cubic-bezier(0.08,0.98,0.18,1), 0.67 to 1.0 s, starting 0.08 s before the stressed word; exits cubic-bezier(0.70,0,0.84,0) in 0.45 s; repositions cubic-bezier(0.70,0,0.30,1). Word ramps: 0.5 s per word, 0.085 s stagger, 0.12 em blur only. The next card starts at the midpoint of the previous exit. Anything held over 1.5 s drifts 12 px. Zoom: punch to 106 % in 0.45 s on two key words, drift to 108 %, release in 0.7 s; final push to 112 % into the cut. No shake, no crossfades, no glow, no bounce.
Words on screen: headlines 5 words per line at most, 2 lines max, left-aligned in the free column, 100 px from every edge at full zoom.
Sound: my voice plus short effects on moves: whoosh on each card's fastest moment, click on each landing, ticks under the counter, one soft thud on the big number. Effects 12 to 20 dB under the voice. No music.
Checks: show me stills at every landing and every zoom peak before rendering; nothing inside my face box.
~~~

#### P68 Counter card beat
- Makes: a single 6 to 9 s beat: a stat card slides in, counts up on the spoken number, holds, exits
- Route: ffmpeg + overlay page
- Settings: 1920x1080, 30 fps, 6 to 9 s window of the clip, right column card 560 px wide, one punch-in

~~~text
Make one 6 to 9 second beat over my clip [FILE: intro_take3.mp4] from [WINDOW: 14.2 s to 22.0 s], where I say [LINE: "we went from zero to twelve hundred subscribers in one winter"].
What to make: 1920x1080 at 30 fps, exactly that window, my footage untouched apart from one gentle zoom.
Look: one dark glass card in the free right column (x 1280 to 1810, centred on y 520), 560 px wide, radius 20 px, fill rgba(28,28,30,.78), 20 px backdrop blur, 1.5 px inner stroke rgba(255,255,255,.18). Inside: a 24 px medium label "Subscribers" in `#8E8E93`, a 150 px bold tabular number in white, a 17 px tall progress bar track rgba(255,255,255,.14) filling in accent `#34C759`, and a small pill "one winter" with a 13 px green dot.
Scene / Shots: the card is the only graphic; my face box stays clear.
Motion: the card enters from the right 0.45 s before "zero": from x +110 px, y +30 px, rotation 3 deg, scale 0.96, 0.8 s with cubic-bezier(0.08,0.98,0.18,1), opacity only over the first 5 frames. The number counts 0 to 1200 with the same ease, running from "zero" to the end of "hundred". The bar fills with it. The pill slides up from a mask on "winter". While holding, the card drifts 12 px left. Exit right in 0.45 s with cubic-bezier(0.70,0,0.84,0) on the last word plus 0.3 s. Camera: punch to 105 % on "twelve" in 0.45 s, origin between my face and the card, drift to 106.5 %, release in 0.7 s before the exit.
Words on screen: only the card content; no captions.
Sound: whoosh peaking 0.1 s into the entrance at -26 dB, panned right; quiet ticks under the count, rising slightly, -30 dB; a click when the pill lands, -24 dB; a soft whoosh on the exit, -29 dB.
Checks: show me frames at the card landing, at "twelve" and mid-exit before rendering.
~~~

### Known traps
| What went wrong | Do this instead |
|---|---|
| Generic fades, back-out pops and 0.3 s crossfades looked like a template | Only the four eases; things move in and out, opacity is a 5-frame helper inside the move |
| 24 to 40 px blurs on whole panels looked messy | Per-word blur of 0.12 em is the only animated blur; a card's backdrop blur is a material and never animates |
| A tiny pause at the end of a move killed the smoothness | Start every chained move at the midpoint of the previous one, each on its own wrapper |
| Cards sat dead still for seconds | Every hold over 1.5 s drifts a few px or 1 % scale; never a wobble or loop |
| Camera shake (wiggle) rejected on sight | Zooms only: punch 5 to 9 %, drift 1.5 to 2 %, mid-ease release |
| Quick zoom jumps read as jarring | Slow and tasteful or clearly intended; dial amounts down, never up |
| Captions of the read felt corny | Visualise the idea (counter, bars, chips, waveform from the real envelope); text is a label |
| A lone 20 px chip or a kicker with nothing under it | Panels 25 to 75 % of the frame width; an empty card visible > 0.5 s is a bug |
| Text drifted into the face at zoom | Measure the safe zone per clip; bias the zoom origin toward the active column; keep 100 px margins at max zoom |
| Sideways exits clipped at the mask edge | Give masks 200 px side padding (negative margin to match) |
| A card arrived long before its first row | Card lands about 0.45 s before its first row's word |
| Tilted yellow "highlighter" jokes did not fit the house taste | No one-off tilted marker texts; nothing over the face |
| The same whoosh twice in a row sounded cheap | Never the same sound within 1.5 s; vary pitch rate 0.94 to 1.08 |
| Sounds on slow drifts and zooms cluttered the mix | Sound only where something moves fast or lands; silence on clean-footage moments |
| Changed animation times, old cue list | Cues read the same named times as the page; re-mix after every timing change |

### Ship check
- [ ] Original clip untouched; splice (if any) only removed false starts or dead air.
- [ ] Stills read at every landing, mid-transition and zoom peak; zero overlaps with the safe zone.
- [ ] Every entrance snapOut, every exit exitIn, every reposition mid; no other ease except a 10-frame reaction.
- [ ] Each chained move starts at the previous move's midpoint; every hold over 1.5 s drifts.
- [ ] No crossfade, no glow, no shake, no blur above 0.12 em.
- [ ] Each graphic starts 0.08 s before its stressed word (check 5 against `words.json`).
- [ ] Headlines <= 5 words per line, <= 2 lines; text >= 100 px from edges at max zoom.
- [ ] Zooms within 1.05 to 1.09 punch, final push <= 1.12.
- [ ] One accent colour only, from the palette.
- [ ] Cue list: <= 8 per 5 s, no repeat within 1.5 s, nothing on clean moments, nothing past the end.
- [ ] Effects 12 to 20 dB under the voice; mix about -14 LUFS.
- [ ] Final probed: size, fps, duration = clip (or spliced clip), audio present; 12-frame sheet read.

---
