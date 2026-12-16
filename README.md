# Cevdet Baran Oral · Portfolio

[![cevdetbaran.com: a retro arcade built from voxel art](public/assets/og-card.jpg)](https://cevdetbaran.com)

**Live: [cevdetbaran.com](https://cevdetbaran.com)**

My portfolio, built as a retro arcade salon: castle panels, voxel lettering, arcade controls and an overworld map of my experience, in a light and a dark room.

## What's in it

-   **Voxel art, rendered once.** Every castle, card frame, map diorama and heading is pre-rendered into static SVG and PNG under `public/voxel/`. No 3D runs in the browser.
-   **Voxel fonts.** [Alagard Voxel](public/fonts/voxel/alagard-voxel.woff2) and [Pixelify Voxel](public/fonts/voxel/pixelify-voxel.woff2) are colour fonts built out of cubes. The front faces take the CSS text colour and the tops and sides shade themselves, so they work in any colour, in Chrome, Firefox and Safari. Turkish letters included.
-   **Pre-rendered HTML.** The build renders the home page with `react-dom/server` (`prerender.mjs`), so search engines and readers without JavaScript get the full content.
-   **Built from one data file.** Everything on the page, plus `sitemap.xml` and `llms.txt`, comes from [`src/data/portfolioData.json`](src/data/portfolioData.json).

## Stack

React 19, TypeScript, Vite 6, Tailwind CSS 4, React Router 7, Framer Motion. Hosted on Cloudflare Pages.

## Run it

```bash
pnpm install
pnpm dev       # http://localhost:5173
pnpm build     # dist/, with the home page pre-rendered
pnpm preview   # serve the build
```

## How it ships

-   `main` is protected: changes land through pull requests.
-   Production deploys from release snapshots, not from `main`. Each release is a frozen `release/vN` branch tagged `vN.0.0`, and Cloudflare Pages builds the current one. Rolling back means pointing Pages at the previous snapshot.
-   The scripts that generate the voxel art, the fonts and the share card run on my machine and are not in the repo; what they produce is committed.

## About me

Full-Stack Developer in Famagusta, Cyprus, building SaaS platforms, mobile apps and AI-powered products with React, React Native, Node.js, Python and AWS.

-   **Experience:** Ozbul Bilisim, Eastern Mediterranean University IT Directorate, HAVELSAN, DataMilk.
-   **Projects:** TaksiKibris (Best Graduation Project), EMUCON Festival Platform (High Success Award), Brainstorm (Teknofest 2024 finalist, top 2%).
-   **Education:** B.Eng. Software Engineering (Eastern Mediterranean University) and A.D. Computer Programming (Ufuk University), both with high honors.

[LinkedIn](https://www.linkedin.com/in/cevdetbaranoral) · [GitHub](https://github.com/BaranDev) · [Email](mailto:contact@cevdetbaran.com)

## License

-   **Code** (everything that builds the site: `src/`, config, `prerender.mjs`): [MIT](LICENSE).
-   **Content** is not covered by the MIT license: photos, the CV files, written copy, `src/data/portfolioData.json`, and the generated art in `public/voxel/` and `public/assets/` are © Cevdet Baran Oral, all rights reserved. Fork the code, bring your own content.
-   **Fonts** in `public/fonts/` keep their own licenses: see [`public/fonts/LICENSES.txt`](public/fonts/LICENSES.txt). Pixelify Voxel is under the SIL Open Font License 1.1 like Pixelify Sans; Alagard Voxel is built on Alagard by Hewett Tsoi.
