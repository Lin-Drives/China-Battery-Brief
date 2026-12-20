# Third-Party Notices

The project's own MIT license (see [LICENSE](LICENSE)) covers only the
project's source code and contributor documentation. The third-party material
listed here remains under its original license. This inventory reflects the
repository as of 2026-12-20.

## Adapted source code

### shadcn/ui

The UI primitives in `app/src/components/ui` are adapted from the shadcn/ui
component collection.

- Source: <https://github.com/shadcn-ui/ui>
- License: MIT — Copyright (c) 2023 shadcn
- License copy: [`third_party/shadcn-ui/LICENSE`](third_party/shadcn-ui/LICENSE)

## Data and embedded assets

### world-atlas 2.0.2

`app/src/components/intel/WorldMap.tsx` loads `world-atlas/land-110m.json`
(Natural Earth 1:110m land topology; Natural Earth data is in the public
domain).

- Source: <https://github.com/topojson/world-atlas>
- License: ISC — Copyright 2013-2019 Michael Bostock
- License copy: [`third_party/world-atlas/LICENSE`](third_party/world-atlas/LICENSE)

## External text excerpts

These files under `docs/voice-samples/` quote short passages from external
publishers for internal editorial reference. The quotations remain the
copyright of their publishers and are not covered by the MIT License.

- `docs/voice-samples/en-cnevpost-retail.md` — CnEVPost, 2026-11-11.
- `docs/voice-samples/en-bnef-datacenter.md` — BloombergNEF, 2026-11-11.

## Runtime and development dependencies

Third-party packages are installed from npm and are not vendored in this
repository; `app/package-lock.json` records exact versions. Each package keeps
its own license. The groups below list the direct dependencies declared in
`app/package.json`.

Runtime dependencies:

- **MIT** (64): `@hono/node-server`, `@hookform/resolvers`,
  `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`,
  `@radix-ui/react-aspect-ratio`, `@radix-ui/react-avatar`,
  `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`,
  `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`,
  `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`,
  `@radix-ui/react-label`, `@radix-ui/react-menubar`,
  `@radix-ui/react-navigation-menu`, `@radix-ui/react-popover`,
  `@radix-ui/react-progress`, `@radix-ui/react-radio-group`,
  `@radix-ui/react-scroll-area`, `@radix-ui/react-select`,
  `@radix-ui/react-separator`, `@radix-ui/react-slider`,
  `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-tabs`,
  `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`,
  `@radix-ui/react-tooltip`, `@react-three/drei`, `@react-three/fiber`,
  `@tanstack/react-query`, `@trpc/client`, `@trpc/react-query`,
  `@trpc/server`, `cheerio`, `clsx`, `cmdk`, `cookie`, `date-fns`,
  `embla-carousel-react`, `framer-motion`, `hono`, `input-otp`, `jose`,
  `lenis`, `marked`, `mysql2`, `nanoid`, `next-themes`, `react`,
  `react-day-picker`, `react-dom`, `react-hook-form`, `react-markdown`,
  `react-resizable-panels`, `react-router`, `recharts`, `remark-gfm`,
  `sonner`, `superjson`, `tailwind-merge`, `three`, `vaul`, `zod`
- **Apache-2.0** (4): `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`,
  `class-variance-authority`, `drizzle-orm`
- **ISC** (4): `d3-geo`, `lucide-react`, `topojson-client`, `world-atlas`
- **GreenSock Standard License** (2): `gsap`, `@gsap/react`. This is not an
  OSI-approved open-source license; see <https://gsap.com/standard-license/>.
- **BSD-2-Clause** (1): `dotenv`
- **MIT-0** (1): `nodemailer`

Development-only dependencies:

- **MIT** (24): `@eslint/js`, `@hono/vite-dev-server`, `@types/d3-geo`,
  `@types/node`, `@types/nodemailer`, `@types/react`, `@types/react-dom`,
  `@types/topojson-client`, `@vitejs/plugin-react`, `autoprefixer`,
  `drizzle-kit`, `esbuild`, `eslint`, `eslint-plugin-react-hooks`,
  `eslint-plugin-react-refresh`, `globals`, `postcss`, `prettier`,
  `tailwindcss`, `tailwindcss-animate`, `tw-animate-css`,
  `typescript-eslint`, `vite`, `vitest`
- **ISC** (1): `plugin-inspect-react-code`
- **Apache-2.0** (1): `typescript`

## Fonts and images

No font files are bundled; the site uses system fonts. No third-party images,
model weights, vendor SDKs, or other datasets were identified in the
repository as of 2026-12-20. The cover and figure SVGs are generated in-repo,
and all artwork under `app/public/` and `docs/assets/` is excluded from the
MIT license as described in the README. If you find third-party material that
is not listed here, please open an issue so it can be attributed or replaced.

## Checking this inventory

From `app/`, run `npm run license:check`; `npm run check` runs it
automatically. The check fails when:

- a direct dependency declared in `app/package.json` is missing from the
  runtime or development list above;
- an image, font, model weight, archive, or similar asset file is neither
  matched by a project-owned pattern in `dev/license-assets.json` nor named in
  this file;
- `LICENSE` or the README License section is missing.

Routine issue covers and figures are matched by pattern, so publishing a new
issue needs no license update. Add a pattern to `dev/license-assets.json` only
after confirming a new asset is project-owned; list third-party material here
instead. Text quotations cannot be detected automatically and still need a
manual entry (see the voice-samples section above).
