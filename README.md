# BoltHandoff

A cinematic Factory Quality & Changeovers website built around **The Missing Position**, using Next.js, React, GSAP ScrollTrigger and Lenis. The homepage, 25 supporting paths and a branded 404 are exported as static pages.

## Preview

The archive includes a production export in `out/`. From this directory, run `npm run preview` with Node.js 22 or newer. The loopback preview opens at `http://127.0.0.1:4381/`. Set `PORT` to choose a different port. To edit and rebuild, run `npm ci`, then `npm run dev` or `npm run build`. TypeScript is checked during the build and can also be run using `npm run typecheck`.

The static export can be hosted with trailing-slash support and `404.html` as the error page. Set `SITE_URL` to an approved HTTPS origin before a deployment build to enable the image in social metadata. Forms and sign-in are simulated. No external analytics, submissions, customer records, custom domain or credentials are configured.

## Main flows

- **Home:** the supplied Dusk Transfer video opens in a full viewport and scrolls to the fastening hero when playback ends. The hero reveals its headline, description and actions in sequence. The fixed black menu links to the platform, products and paid pilot. Visitors can skip the film, and reduced motion starts at the still hero. The home chapters continue through controller records, a pinned inspection close-up, product previews, the demo workbench and use cases.
- **3D fixture chapter:** between the platform and workbench sections, the BH-104 fixture separates to show how E04 and E05 meet at position 04, then settles with 05 still open. Desktop scroll and three view buttons control the scene. Mobile uses the same buttons in normal document flow. WebGL loads near the chapter. Three original model renders provide equivalent views when WebGL or animation is unavailable.
- **Product and commercial pages:** the four offers, product index, Platform, Pricing, Paid pilot, Sign in and guided demo use route-specific evidence scenes, entrance motion, and scroll-linked depth. Platform and Interrupted Sequence also link to the live fixture chapter. Pilot, Pricing and Sign in expose their primary actions before the scene ends.
- **Workbench:** BH-104 links E04 and E05 to position 04 while 05 stays open. BH-118 stays unresolved when a station map is missing. Select sources, record a simulated decision, review history and download the BH-104 JSON export after accepting the proposed association. Decisions are session-local. Reset clears the sample history.
- **Paid pilot:** Validate required fields, record availability and follow-up consent. Acknowledge the simulated request without storing or sending entered values. The evaluation scorecard has no fabricated results. The internal simulated account is in `docs/simulated-pilot-account.json`.
- **Data boundaries:** The local event hook emits event names, surface and simulated status only. It sends no data externally.

## Design sources and rights

The approved Handoff logo is in `public/brand/`. The shared header and footer use its light and dark SVG lockups. Sign-in, request forms and the workbench use the same assets. Browser icons are configured in `app/layout.tsx`. Asset usage is documented in `docs/handoff-brand.md`.

The selected cream, ochre, terracotta and olive direction is based on the user’s third swatch reference. The fixture, bore, connectors, station map detail and closing factory shot are original generated illustrations. Product captures are from the rendered BoltHandoff prototypes. Workbench references were used for structure: the [Reddit queue in Mobbin](https://mobbin.com/screens/67b6e536-0786-4617-9203-5885c7f7a632) demonstrates a queue beside selected evidence, and the [Devin review screen in Mobbin](https://mobbin.com/screens/24e144cc-bb2f-4931-8aa3-137c1d02b1a7) keeps evidence adjacent to a working area.

[Instrument Sans](https://github.com/Instrument/instrument-sans) and [Instrument Serif](https://github.com/Instrument/instrument-serif) are self-hosted with their SIL OFL files in `public/fonts/`. Interface icons are from [Lucide](https://lucide.dev/). Scroll motion follows the [Lenis GSAP integration](https://github.com/darkroomengineering/lenis#gsap-scrolltrigger) and the [GSAP Standard License](https://gsap.com/standard-license/).

The 3D fixture, materials and lighting are generated locally with [Three.js](https://github.com/mrdoob/three.js) under the MIT license in `docs/three-LICENSE.txt`. The fixture is illustrative and shows simulated evidence.

## Browser checks

Verified desktop at 1440 px, mobile at 390 px, reduced motion, forward and reverse scrolling through pinned scenes, all 26 public routes plus the 404, navigation, storyboard controls, both demo cases, JSON export, session persistence and reset, and pilot validation and confirmation. `qa/` contains browser captures of the homepage chapters and the workbench source and decision states at both target widths.
