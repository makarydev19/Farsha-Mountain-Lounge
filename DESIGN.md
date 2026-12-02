# Farsha Mountain Lounge: art direction and motion spec (redesign v2)

## 1. What the photos say (audit of `public/`)

I went through the full library (91 stills + 5 videos). It splits into two moods, and the site is built on that split.

**Day: the Beach Lounge.** Red Sea turquoise seen through window frames and straw parasols. Coarse pale sand. Fishing boats cut in half and painted yellow, pink and white, used as sun beds. Macramé fringe umbrellas, dreamcatchers, bougainvillea. Driftwood, and hand-painted wooden signs in loose brush script: "Give me the Sun & Sea…", "WE ♥ LIFE", "PEACE / سلام", "Beach", "hello", "Follow the arrow to Farsha". Everything is bleached, salty and cheerful (`beachCover`, `beach4–6`, `Beach3`, `BEACHbg`, `gallery-5/6/7/9`, `background4`, video `beach2.mp4`).

**Night: the Mountain Lounge.** A cliff of terraces, stairs and caves cut into the Um El-Sid hill and lit by hundreds of pierced brass and mosaic lanterns in amber, ember orange and blood red. The sky is navy, almost black. You see carved wooden doors, mashrabiya grilles, brass trays used as tables, floor cushions, whirling-dervish figurines, walls of portraits, and Arabic street signs everywhere ("حارة فرشة", "أهلاً وسهلاً / Welcome", "إحنا أصل الحكاية"). It is maximalist and crowded, "organised chaos" (`farshaLounge1–8`, `gallery-1…14`, `IMG3–5`, `history*`, `farshaimg*`, `DJI_…`, `Cover`, and the videos `FarshaHori.mp4` and `FarshaVer.mp4`).

**Brand.** A navy enamel plaque (`#263267`) with the white hand-lettered "Farsha" wordmark. Its Arabic-style flourishes are a ف over the F and a dotted "ش" hidden in the "sh", with "MOUNTAIN LOUNGE" set in classic caps under a rule. Slogan: **إحنا أصل الحكاية** ("We are the origin of the story"). Press: Al-Ahram Weekly (15–28 July 2021), "Organised chaos with a twist".

## 2. Concept: "From sun to lanterns" (من الشمس للفوانيس)

Farsha is really two places on one hill: a beach by day and a lantern-lit cliff lounge by night. The site does not pick one. It **follows the clock in Sharm El-Sheikh** (Africa/Cairo):

- Between 06:00 and 17:59 Sharm time it opens in **Day**: sun-bleached paper, turquoise ink, driftwood signs, and the beach video in the hero.
- Otherwise it opens in **Night**: cave-dark ground, amber lantern glow, and the cliff video.
- A lantern switch in the header lets anyone flip it. The choice is remembered per visitor in localStorage. The flip is a real restyle (one attribute change on `<html>`), covered by a navy "plaque" curtain wipe. CSS variables are never tweened.
- Scrolling down the home page is a walk **down the cliff**: arrive at the top (hero), hear the story, meet the two Farshas, walk down the stairs (the gallery photos go from daylight into lantern light, with a brass lantern riding down the rope beside you), read the notes guests left, then follow the arrow to find us.

It is the opposite of our Swiss/editorial sites. There are no hairline grids. Instead: painted planks, taped polaroids, enamel plaques, rope, brass, chalk handwriting and warm glow. Layout is loose and collage-like on desktop and a clean single column on phones.

## 3. Moodboard (built only from Farsha's own media)

| Board | Images | Take-away |
|---|---|---|
| Sun & sea | beachCover, gallery-6, gallery-7, beach5 | turquoise `#3FB3CF` against sand, straw texture |
| Painted signs | beach4, beach6, Beach3, BEACHbg, background4/5 | brush script, chipped paint, nails, rope |
| Brand plaque | F.logo, Farsha_M Logo, e7na asl el7akaya | navy enamel, cream lettering, framed rule |
| Lantern cliff | DJI, Cover, gallery-11/12/13, farshaLounge4 | ember red and amber dots on black terraces |
| Antiques | IMG_0251, IMG_0258, farshaimg5, farshaimg3 | brass, dervish figurines, portraits wall |
| People | IMG3, IMG5, video frames | crowds on cushions, candle jars, live atmosphere |

## 4. Palette (sampled with median-cut quantisation from the photos, then tuned for contrast)

Day tokens (`html[data-mode="day"]`)

| Token | Hex | Source |
|---|---|---|
| `--paper` | `#F3E9D7` | sun-bleached sand (sampled `#D6E9E6`/`#B79D89`, lightened) |
| `--paper-2` | `#E8D8BC` | dry sand |
| `--ink` | `#2A1C14` | wet driftwood (`#231415`) |
| `--ink-soft` | `#5A4334` | driftwood (`#4B352A`/`#6B4030`) |
| `--sea` | `#1F8FAE` | Red Sea (sampled `#4EB3CD`, darkened for AA on paper) |
| `--sea-bright` | `#3FB3CF` | sampled sea |
| `--accent` | `#C2410C` | boat paint / sunset orange |
| `--bloom` | `#C2266E` | bougainvillea |

Night tokens (`html[data-mode="night"]`, the default for SSR and no-JS)

| Token | Hex | Source |
|---|---|---|
| `--paper` | `#140806` | cave black (`#110406`) |
| `--paper-2` | `#22100B` | oxblood shadow (`#231119`/`#3B0504`) |
| `--ink` | `#F6E7CF` | lantern-lit plaster |
| `--ink-soft` | `#D9BFA0` | sign cream (`#D7BEA2`) |
| `--amber` | `#F2A93B` | lantern core (`#AA7B4B` boosted) |
| `--ember` | `#D9481C` | ember (`#8B4329`/`#68160E`) |
| `--blood` | `#8E1B10` | red flood light (`#762A1D`) |
| `--sky` | `#0B1236` | night sky (`#030829`) |

Shared: `--navy #23306B` (brand plaque, sampled `#263267`) and `--cream #F4EAD5` (plaque lettering).

## 5. Typography (all OFL, self-hosted via @fontsource + `next/font/local`)

- **Lalezar** (Latin + Arabic) is the display face: chunky, sign-painter energy, used for headings and signs in both scripts.
- **Aref Ruqaa** (Arabic, 700) is calligraphic Ruqaa, the script of Egyptian hand-painted shop signs. Used only for the slogan and a few Arabic accents.
- **Caveat Brush** is the brush handwriting for annotations, chalk notes and review cards (Latin).
- **Rubik Variable** (Latin + Arabic) is the body text in both locales.
- The brand wordmark is always the real logo artwork, never re-typed.
- The old site's "Milky" font is **not used**. Its licence (`public/fonts/Befonts-License.txt`) says "free for personal use" only, which does not cover a commercial venue site.

Scale: fluid `clamp()` scale. Display runs from 2.6rem on phones to 7.5rem on desktop. Body is 1.0625rem with line-height 1.6 (Arabic gets 1.85). Arabic headings are set about 8% larger, because Lalezar Arabic reads smaller.

## 6. Bilingual

- `/` is English (LTR) and `/ar` is Arabic (RTL). Each locale has its own root layout with the correct `<html lang dir>`. Both are fully static.
- All copy lives in `src/content/site.ts` as `{ en, ar }` pairs. Layout uses logical properties (`ms-`, `me-`, `start`, `text-start`) so the page mirrors correctly. The stair gallery mirrors in RTL (the rope moves to the right edge on phones and the left/right steps swap).

## 7. Textures (performance-safe)

- `public/textures/paper.webp` is a 256px paper/sand grain tile, generated with sharp, used as a static `background-image` on sections. There is no full-screen fixed overlay and no blend modes.
- `public/textures/wood.webp` is a generated plank grain for the signs.
- Lantern glow is done with radial gradients on small elements only.

## 8. Components and motifs

- **Plaque**: navy enamel sign with a cream double rule (header logo, section labels, CTA buttons).
- **Hanging sign**: a wood or painted plank on two ropes from a nail. It swings in when revealed (GSAP rotation, desktop) and sways on hover (CSS). The seating rules and beach rules are shown as these signs.
- **Polaroid**: a photo with paper border, a strip of tape and slight rotation (story chapters).
- **Press clipping**: the Al-Ahram cutting as a paper scrap with the headline quote.
- **Lantern**: a CSS/SVG lantern with a flickering glow, used as the day/night switch and as section dividers in Night. The flicker pauses offscreen.
- **Signpost**: "Follow the arrow to Farsha" arrows pointing to Instagram, Facebook and Maps.
- **Chalk notes**: approved reviews from Sanity, written in Caveat Brush on paper notes.

## 9. Motion spec

Principles: hand-made, a little loose, never floaty. Durations are 0.5–0.9 s, eased with `power3.out` for entrances and `back.out(1.6)`/`elastic` only on swinging signs.

| Element | Desktop (fine pointer, ≥1024) | Mobile / touch | Reduced motion |
|---|---|---|---|
| Hero title | SplitText chars rise and rotate in, stagger 0.03 | whole lines fade/rise | static |
| Hero video | slow scale 1.08→1 on scroll (scrub, transform only) | none | poster image only, video not loaded |
| Section headings | SplitText words, once on enter | lines, once | static |
| Signs | swing in from −14° on enter; CSS sway on hover | swing in (no scrub) | static |
| Polaroids | drop and settle rotation on enter | fade-up | static |
| Gallery ("Walk down") | **stair descent**: plain vertical scroll down a rope-and-treads spine, polaroids taped to it step down left/right and swing in from the tape (elastic), a sticky brass lantern rides down the rope; scroll velocity rocks the lantern and photos on a damped spring. Section stays cream in both modes. Click opens a keyboard-accessible lightbox | same stairs with the rope on the start edge, photos zigzag with hand-written side captions, softer swing-in, lantern sway only; no pin | static, lantern sticky only; lightbox without animation |
| Lanterns | CSS flicker, paused offscreen | same | off |
| Marquee of painted words | CSS translate loop, paused offscreen | same | static, wraps |
| Day/Night flip | navy curtain wipe (motion/react) then attribute flip | same | instant flip |
| Mobile menu | n/a | portalled to `<body>`, clip-path curtain from the top, links stagger | instant |

Rules carried over from our mobile performance pass:

- Lenis only on `(hover: hover) and (pointer: fine)`. Native scroll on touch.
- `ScrollTrigger.config({ ignoreMobileResize: true })`. No pins below 1024px. No per-word/char scrub on mobile.
- No tweening of inherited CSS variables. The day/night flip is a single attribute swap.
- No fixed blend, blur or grain overlays. The header uses a solid tinted background, not `backdrop-filter`.
- Videos are muted, `playsinline`, `preload="metadata"`, sit on a `next/image` poster, are paused when offscreen (IntersectionObserver), and are not loaded at all with `prefers-reduced-motion` or `navigator.connection.saveData`.
- GSAP runs only after hydration (`MotionRoot` is mounted last). Hiding is gated by the html class `motion-ok`, which is added by an inline script only when JS runs and motion is allowed. A failsafe timer reveals everything after 2.5 s even if GSAP fails. Without JS, nothing is hidden.
- Images use explicit sizes or `fill` + `sizes` with aspect-ratio boxes, so there is no CLS.

## 10. Media budget

- The 241 MB library was compressed in place by `scripts/optimize-media.mjs` (sharp, mozjpeg q78, longest edge ≤ 2400 px), keeping file names so any old links still work.
- The videos were re-encoded with ffmpeg (H.264, CRF 27–28, no audio track, faststart): 1600×900 for the desktop cliff video and 720×1280 for vertical clips. Poster frames were extracted to `public/videos/posters/`.
- HEIC originals are not web-viewable and are not referenced, so they are not shipped (the originals stay in git history on `main`).
