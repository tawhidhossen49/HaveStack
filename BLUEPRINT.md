# HaveStack redesign blueprint (3d-master)

Status: approved and built on 27 November 2026. Built with no new libraries: the particles are a 2D canvas (assets/morph.js) and scroll motion is one handler in index.html, so GSAP, Lenis and Three.js were not needed.

## Vibe
Energy 3, Dark 5, Cool 3, Technical 4, Playful 1, Rich 2. Archetype: **Signal Red x Tech Noir**, from the 3d-master "Agency / studio" recipe.

Closest precedents in your videos:
- **v38** "Design. Build. Grow.": a red and black agency site with big service rows and "From idea to launch".
- **v27** Antimatter AI: red particles that morph into a different shape for each service.
- **v20**: giant ghost wordmark and a large closing call to action.
- **v11**: a decode effect on headings.

## Tokens (the brand stays exactly as it is)
| Token | Value |
|---|---|
| Background | #050506 and #0A0A0C |
| Panel | #131317 |
| Hairline rule | #26262B |
| Text | #F1F1F4, secondary #A3A3A9, muted #8D8D94 |
| Accent | one red, #F93458 |
| Type | Helvetica Neue, regular weight, tight tracking at display size |
| Corners | square everywhere (radius 0) |
| Motion | expo.out, 0.9 to 1.1 s, stagger 0.08 |

Contrast was checked with the skill's tool:
- text on the background: 18.07:1
- muted text: 6.18:1
- red: 5.49:1

All three pass.

## Stack
- The site stays plain HTML, CSS and JS.
- Added: GSAP 3.13 and ScrollTrigger, Lenis, and Three.js, loaded only for the services canvas.
- Content is still painted from Supabase, through `assets/site-content.js`.
- With reduced motion or no WebGL, every animation falls back to a static, readable page.

## Section map
| # | Section | Element(s) | Plan item |
|---|---|---|---|
| 0 | Preloader | P5 letter-spacing collapse: the red mark, then "HaveStack Technologies". At most 1.4 s, once per visit | |
| 1 | Header | Sticky nav with "HaveStack Technologies" and a thin red scroll-progress line (M3 + M4) | 8 |
| 2 | Hero | The film stays. A giant ghost outline "HAVESTACK" drifts behind (T9), the headline reveals line by line (T1), and the film eases forward as you scroll. The strip under the hero is removed | 1 |
| 3 | What we build | **Signature, rebuilt 27 Nov: "watch it get built".** Pinned on wide screens. The eight services form a list on the left; the lit row opens to its text and tags. On the right, a screen in 3D perspective assembles that product from scattered pieces at different depths: website, ERP, LMS, CRM board, shop, admin panel, automation flow, AI chat. A giant outlined word swaps behind it, and the screen turns with the scroll and the pointer. Phones get the same screen sticky above the list. No libraries; the particle canvas was dropped | 3 |
| 4 | How we work | **Rebuilt 27 Nov: stacked process cards.** Five full-width cards stack as you scroll (S7, from the agency video); the card underneath shrinks and dims as the next slides over it. Each card has a "process build" illustration that plays once (H3, from the food process videos): a calendar slot gets booked, a PAR report fans out, Scope, Timeline and Cost are stamped APPROVED, both sides sign, and a build checklist goes live. The copy follows the real process, including client approval | 2 |
| 5 | Maintenance | The current split layout and hover pictures stay; rows get numbers 01 to 04. The copy is rewritten so nothing is a standing promise | 3 |
| 6 | Products | Large rows that brighten on hover (as in v38). Switchable from the admin dashboard | 4 |
| 7 | Any industry | Two bands of industry names moving in opposite directions (M5), the six photos as examples, and a "Your industry" tile linking to Request a meeting | 6 |
| 8 | Partners | One calm row of logos | 5 |
| 9 | Origin | A short, quiet section: "HaveStack Technologies is an Amaze Consortium company." with the Amaze mark | 11 |
| 10 | FAQ | An accordion, editable from the admin panel | 9 |
| 11 | Request a meeting | "Start with a meeting." fills with ink as you scroll (T10) | |
| 12 | Footer | A giant HAVESTACK wordmark rises in (F1), plus Terms and Privacy links | 7 |

**Removed from the homepage:**
- Delivery (#process), item 9
- Standards (#standards), item 10: moved into the Terms
- Governance (#clients), item 11: replaced by Origin

**New pages:** terms.html and privacy.html, editable from the admin panel (item 7).

## Energy curve
Hero 3 → services peak 5 → process 2 → calm (maintenance, products) → industries 3 → calm (origin, FAQ) → close 3. The total is about 26.

## Kept intact
- Request form logic, field names and Supabase posting
- The portal, and admin logic other than the new pages
- Every anchor that still exists
- One h1 per page, SEO and meta
- Admin control over every section

## Live data changes (each announced before it runs)
- Swap the AYCT logo and remove First Principles
- Write the new section text and items
- Hide the removed sections
- Change the contact email
- Add a legal pages table and the FAQ items
