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

## Release checks

After a build, run the browser tests against the generated site. Playwright starts and closes a temporary preview. Browser tests block external requests and use simulated devices. The separate link check requests public resources without opening WhatsApp or sharing enquiry content.

```sh
npx playwright install chromium --only-shell
npm run test:browser
npm run check:links
```

The Pages workflow checks pull requests and releases. Only runs on `main` can publish. A missing public page (HTTP 404 or 410) fails the link check. Timeouts, restricted sites and unexpected redirects produce warnings for manual verification. A successful HTTP response does not verify the document contents or access permissions.

The build checks the published file list, common credential patterns and SHA-256 hashes of the five approved feedback images. Review replacement images for names, phone numbers, avatars, signatures and metadata before updating the hashes in `scripts/check-build.mjs`. These checks supplement human review. Keep originals outside the repository.

### Visitor checks

The browser suite checks all six package links and 23 subject dialogs, keyboard focus return, one-step undo, data saving, PDF generation and QR decoding. It also runs automated axe checks on representative states. Use a real phone and screen reader for manual release reviews.

The two reference screenshots under `scripts/visual/` cover the desktop opening and phone fee section. After an intentional layout change, build the project, run `npm run test:browser -- --update-visual`, inspect both images and run `npm run test:browser` again. Only use the update flag for reviewed changes. The screenshots stay outside the public build.

## Backup and recovery

Run `npm run backup` after committing a release. A verified Git bundle in `~/SPeQS-backups` includes the current branch history, tracked media and code. Supply a directory with `npm run backup -- /path/to/backup` to use a separate drive. Keep a copy outside the working computer. Uncommitted files, repository settings, GitHub secrets and files outside Git are excluded.

Restore into a new folder using the branch shown by `git bundle list-heads`. For a release on main, use the following commands.

```sh
git bundle list-heads /path/to/release.bundle
git clone --branch main /path/to/release.bundle speqs-restored
cd speqs-restored
git fsck --full
npm ci
npm test
npm run build -- --base=/speqs-web/
npx playwright install chromium --only-shell
npm run test:browser
```

Compare the restored commit with the intended release before publishing. For an existing remote, revert a faulty commit on a review branch and run the same checks. Preserve later changes. If recreating the repository, reconnect the remote and verify Pages, HTTPS, Actions permissions, dependency updates and secret protection before the next publication.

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

## Sharing and print

Use `#pakej-A` through `#pakej-F` to expand a package and `#sinopsis-a-tajwid` to open a subject by ID. Existing `#subjek-…` links still point to the subject heading. Sharing strips query parameters and excludes personal selections. The downloadable recommendation card shows the selected packages, modes and fees. Its QR and the printable QR both open the public guide.

The brochure is built on demand from programme data. Update `syllabusReviewed` only after reviewing package and subject names against a supplied syllabus. It does not record intake approval. When changing hosts, update `publicSite` in `src/utils/sitePath.ts`, the HTML metadata and script assertions. Both pages use the same brand preview image. Social apps may cache previews and ignore URL fragments.
