# Third-party code and fonts

Only what ships with the public site is listed here. Tooling used to build assets (sharp, pdf-lib, Playwright) is not deployed and is not listed.

## page-flip (St.PageFlip), the magazine page turn

| | |
|---|---|
| Used by | `assets/sketchbook-extra.js` (MagazineReader), on `home/souschef-brand.html` only |
| Files | `assets/vendor/page-flip/page-flip.browser.js` (unmodified, minified browser build), `assets/vendor/page-flip/LICENSE.txt` |
| Package | `page-flip` 2.0.7 on npm, source at <https://github.com/Nodlik/StPageFlip> |
| Licence | **MIT**, Copyright (c) 2020 Nodlik. Free to use, copy, modify and ship, provided the licence text travels with it (it does, next to the file). |
| Checked | 2026, from `node_modules/page-flip/LICENSE` and the `license` field of its `package.json` |
| Why | It draws a real page curl with a moving shadow and the next page showing underneath, in single-page (portrait) mode. |
| How it is used | One book page at a time (`usePortrait: true`, a fixed page size computed from the available width), 600 ms turn, corner drag and swipe on. Click-to-flip is off, because the reader handles edge taps itself (left or right edge turns the page, the middle zooms). |
| Fallback | With `prefers-reduced-motion: reduce`, or if the script fails to load, the reader swaps pages instantly with a plain image and no curl. |

## Fonts

IBM Plex Sans, IBM Plex Mono and Inter are served from `assets/fonts/` (SIL Open Font License 1.1).

Lora and Montserrat (SIL Open Font License 1.1, from the `@fontsource` packages) were used only to typeset magazine pages 41 to 48. They are embedded in those page images and in the PDF, and are not served to visitors.

## Research material (not shipped)

`assets/fast-food-research/source/` holds the interview, observation and affinity working files. It is excluded from deployment (`.vercelignore`) and from git (`.gitignore`). Participants are only ever named by code (G1, G2, S1, R1) anywhere on the site.
