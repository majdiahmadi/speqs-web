# SPeQS

[Programme guide](https://majdiahmadi.github.io/speqs-web/) · [2026 timetable](https://majdiahmadi.github.io/speqs-web/#jadual-2026) · [Convocation archive](https://majdiahmadi.github.io/speqs-web/konvokesyen/)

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
- The 2026 archive uses the six package timetables revised on 2 September 2026. Each row in `src/data/timetable2026.ts` contains the package, week, date, source page and two consecutive classes. The search, lecturer matches and historical clashes are in `src/utils/timetable.ts`. Keep future dates and lecturer assignments separate from this archive.
- Set `PROGRAM_INFO.inquiryIntake` and `PROGRAM_INFO.intakeStatus` in `src/data/speqsData.ts` before deploying each intake. Use `enquiries` while dates are pending, `open` once the organiser confirms registration, and `closed` after it ends. The site does not accept registration or payment. Confirm the six weekend allocations before publishing any change. Keep the 2026 archive separate.
- The PDF generator loads only after a download request. Downloads and printing use the current selection on the device. The Aa menu controls large text and reduced media on both pages, with browser data saving respected by default.
- When the fee changes, update the package rate and the structured offer in `index.html` together. Tests check that the two prices agree. Enquiry links use the contacts in `src/data/speqsData.ts`.
- The convocation chapters and media references are in `src/data/convocation.ts`. The archive credits USIMTV and links to the full recordings.
- The teaching roster has five featured profiles followed by Mohd Zohdi and 30 other lecturers. The [FPQS staff directory](https://fpqs.usim.edu.my/staff-directory-2-2/) supplies the names. Optional `timetableName` values connect a profile to the archived 2026 timetable. Related subjects do not confirm future teaching assignments.
- Programme photographs and the five featured portraits come from the SPeQS website. The convocation gallery uses selections from the FPQS USIM 2026 album. Third-party materials remain the property of their respective owners.
