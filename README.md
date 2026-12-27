# Syed Sarib Azim, portfolio

Vite + React + Three.js + GSAP (ScrollTrigger) + Lenis.

```bash
npm install
npm run dev      # local dev server
npm run build    # static site in dist/
npm run preview  # serve the built site
```

## Editing content
All copy (bio, experience, projects, skills, links) lives in `src/data/content.js`.

## Where things are
- `src/stage/chips.js`: the 20,000 chips: formations, colours and the liquid name.
- `src/sections/Reel.jsx`: the scroll timeline for the opening sequence.
- `src/styles/tokens.css`: the palette and type.
- `src/figures/`: the interactive figure for each project.
- `src/styles/`: design tokens, base styles, section styles.

## Deploy
`dist/` is a fully static folder (built with a relative base, so it works from any path).
- **Vercel / Netlify:** import the repo; build command `npm run build`, output directory `dist`.
- **GitHub Pages:** push `dist/` to a `gh-pages` branch, or use the official Pages action with `dist` as the artifact.
