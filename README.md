# SPeQS

[Programme guide](https://majdiahmadi.github.io/speqs-web/) · [Convocation archive](https://majdiahmadi.github.io/speqs-web/konvokesyen/)

A Malay-language guide to the FPQS USIM Al-Quran and Sunnah certification programme. Visitors can compare packages, plan weekend classes and prepare a WhatsApp enquiry. Programme registration is handled separately by the organisers.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Run `npm test` for the unit tests and `npm run build` for type checking and a production build. Vite builds both HTML entry points into `dist/`.

## Publishing

Push to `main` to run the [GitHub Pages workflow](https://github.com/majdiahmadi/speqs-web/actions/workflows/pages.yml). It tests the project and deploys the build under the repository name. GitHub Pages is configured to use GitHub Actions.

To preview the same project path locally, run these commands and open `/speqs-web/` on the preview server.

```sh
npm run build -- --base=/speqs-web/
npm run preview -- --base=/speqs-web/
```

Use `sitePath()` from `src/utils/sitePath.ts` for local links and public assets in React. This keeps both the homepage and the nested archive working at the project URL.

## Content

- Programme details, lecturer profiles and package topics are in `src/data/speqsData.ts`. Check current intake details with the [programme organisers](https://sites.google.com/view/speqs/).
- The convocation chapters and media references are in `src/data/convocation.ts`. The archive credits USIMTV and links to the full recordings.
- Programme photographs and portraits come from the SPeQS website. Third-party materials remain the property of their respective owners.
