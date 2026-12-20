# China Battery Brief

<p align="center">
  <img src="docs/assets/hero-banner.svg" width="900" alt="China Battery Brief — weekly intelligence on China's battery industry going global" />
</p>

> A bilingual weekly intelligence newsletter on China's battery industry going global.

[Visit the live site](https://chinabatterybrief.com)

## What it covers

- **Overseas expansion** — where Chinese battery makers are building abroad
- **Technology** — LFP, solid-state batteries, and the routes that matter
- **Markets and policy** — trade rules, incentives, pricing, and geopolitics

Every issue is available in English and Chinese, with one-click language switching.

## Built with

React 19, TypeScript, Vite, Hono, tRPC, Drizzle ORM, and MySQL. The application is a single Node process serving both the site and its API.

## Quick start

Run these commands from `app/`:

```bash
npm install
npm run db:start
npm run db:seed
npm run dev
```

The development site runs at `http://localhost:3000`. Configure local variables from [`app/.env.example`](app/.env.example); never commit `.env`.

## Repository map

```text
app/       application code, database schema, and bilingual seed content
docs/      product, release, deployment, and security documentation
research/  topic-based research fact base for newsletter content
AGENTS.md  contributor conventions
```

## Documentation

- [Editorial and contributor rules](AGENTS.md)
- [Editorial workflow for bilingual issues](app/AGENTS.md)

## Contributing

Bug reports and code contributions are welcome. See
[CONTRIBUTING.md](CONTRIBUTING.md) for the contribution terms and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for third-party material.

## License

The source code, build tooling, tests, and contributor documentation in this
repository are licensed under the [MIT License](LICENSE) — Copyright (c)
2026 Lin-Drives.

The following are **not** covered by MIT and remain all rights reserved:

- **Newsletter content** — published and draft issues, including the bilingual
  seed content under `app/db/seed-content/` and `app/db/seed-content-zh/`,
  and the editorial digests and notes under `app/scan/`.
- **Research** — the research fact base under `research/`.
- **Editorial examples** — the writing samples under `docs/voice-samples/`
  (including any third-party quotations in them).
- **Brand and artwork** — covers, figures, logos, icons, and other brand
  assets under `app/public/` and `docs/assets/`. The China Battery Brief name,
  logo, and visual identity are not licensed for reuse, and the MIT License
  grants no trademark rights.

No reuse, republication, or commercial use of the reserved material is
permitted without prior written permission. Third-party material keeps its
own license; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
