# Design — PahamHitung

## Reference and scope

Use the user-supplied Duolingo design reference (4 October 2026): white paper,
eager green, blue interactions, rounded heavy titles and flat, thick-bordered
controls. This is PahamHitung, not Duolingo: retain its name, learning models,
routes, factual copy and account behavior. No owl, proprietary logo, streak,
hearts, XP, leaderboard, confetti or decorative characters.

The supplied style request overrides the earlier warm-paper palette and generic
Hallmark restrictions against white, saturated green and Nunito. Child-learning
guardrails still govern attention, representation and feedback.

Brand update (5 October 2026): use the user's supplied PahamHitung PNG unchanged
through `src/components/Brand.astro`. Its blue/gold ten-frame and wordmark are
the brand, not additional exercise counters. CSS clips only surrounding blank
space; do not distort or redraw the mark. A compact SVG ten-frame accompanies
it as the favicon. Keep the established page palette, lesson representations
and account/storage identifiers unchanged. The accessible home link is
"PahamHitung — Beranda"; every page title ends with PahamHitung.

## Genre and page families

- Genre: playful, precise, calm during practice.
- Catalogue pages: existing class/material catalogue, with direct links.
- The homepage starts with a touch and keyboard exercise in counting, adding and removing apples. The class catalogue and the part/whole preview follow.
- App/learning: existing single-task workspace; mathematical objects dominate.
- Content: continuous readable document, no card around every section.
- The shared navigation pairs each destination with a labelled icon. On phones it sits below the brand and account or return link. Enlarged text can flow onto more rows.
- The footer uses pale green on catalogue pages and white on learning pages.

Keep the same links across the catalogue and the labs. Give a diagram space
to show the mathematical relationship before presenting an explanation.

## Palette and contrast

Canonical named tokens: `src/styles/tokens.css`; portable entry: `tokens.css`.
The final :root block is the active reference theme; the earlier block keeps the
established spacing and legacy token contract.

- Paper: white, oklch(100% 0 0).
- Primary fill: eager green, oklch(74.782% 0.22894 137.629), reference #58cc02.
- Primary text: night ink, oklch(16.288% 0.09831 264.135). Never white on bright green.
- Learning pages use deep blue headings (#173859), blue links (#09649e), body text (#354e63), and helper text (#526579). See `src/styles/learning-shell.css`.
- Focus: night ink, immediate 3px ring with offset.
- A/B manipulatives: blue/yellow with solid/dashed boundaries and labels.
- Hint/success/error: distinct text and semantic state, never color alone.

Bright blue and green are surface colors. Do not reuse them for small text on
white. Foreground/background pairs must meet 4.5:1 (text), 3:1 (UI/focus).

## Typography, spacing and controls

Self-hosted Nunito Variable 800–900 for display, Atkinson Hyperlegible Next for
body and unambiguous instructional text. No third font. Headings upright,
tracking -.02em. Hero max 48px; practice heading sizes preserve the existing
scale. Body 17px, line height 1.55; text remains resizable.

Reuse the established named 4px spacing scale. Max width ~1200px. Input/button
minimum height 48px, counters retain their 44px geometry. Controls have 12px
radius, 2px border with a 3px bottom edge where appropriate. No box shadows,
gradients, glass, floating chrome or spatial ornament.

## Motion and states

Keep motion brief and tied to an action. A picked apple settles into the
basket once. Reduced motion disables the animation and spatial press.
Hover, focus, active, disabled, pending, error and success remain distinguishable;
pending labels and errors remain real state, not new UI-only placeholders.
No animated outline, resizing border on focus or reliance on hover alone.

## Exports

CSS source: import `tokens.css`; framework adapters consume the same canonical
values rather than inventing per-page palettes.

Tailwind v4 mapping: `@theme inline { --color-background: var(--color-paper);
--color-foreground: var(--color-ink); --color-primary: var(--color-accent);
--font-heading: var(--font-display); }`.

DTCG mapping: colors map to color tokens, font families to fontFamily tokens,
spacing/radii to dimension tokens; resolve the final active CSS declarations
when exporting, not the earlier warm-paper declarations.

shadcn mapping: background → paper; foreground → ink; primary → accent;
primary-foreground → accent-ink; border → rule; ring → focus;
muted → surface-raised; muted-foreground → muted. No shadcn runtime is introduced.
