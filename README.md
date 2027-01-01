# aigileworks

Bilingual company website for AI engineering and consulting, built with Vite and Anime.js.

```sh
npm install
npm run dev
```

Run `npm run build` to create the production site in `dist/`, or `npm run preview` to preview a build locally.

## GitHub Pages

Push to `main` to build and publish [the website](https://philippfrenzel.github.io/aigileworks/).
You can also run **Publish website** manually from GitHub Actions.
The repository uses GitHub Actions as the Pages source. The workflow publishes
only the contents of `dist/`. To reproduce the build, use Node.js 24,
`npm ci` and `npm run build -- --base=./`.
