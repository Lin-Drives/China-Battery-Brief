# Contributing

Thanks for your interest in China Battery Brief. Bug reports and code
contributions are welcome; the newsletter itself is not open to public
contributions.

## Code contributions

- Open an issue or a pull request. By submitting a pull request you confirm
  that you wrote the contribution or otherwise have the right to submit it,
  and you agree to license your contribution under the [MIT License](LICENSE)
  (the same license as the code). You keep the copyright to your contribution.
- Please sign off your commits (`git commit -s`) to certify this. No separate
  CLA is required today.
- Keep changes small and focused, follow the conventions in
  [AGENTS.md](AGENTS.md), and run the relevant checks from `app/` before
  submitting: `npm run check`, `npm run lint`, `npm run test`, and
  `npm run build`.
- Do not remove or alter existing license and third-party notices.

Because copyright stays with each contributor, changing the project's code
license in the future requires agreement from the relevant contributors, and
permissions already granted under MIT for published versions cannot be
revoked. Decide on a different license before accepting outside contributions
if that matters to you.

## Newsletter content and research

The newsletter issues (`app/db/seed-content/`, `app/db/seed-content-zh/`),
the research fact base (`research/`), the voice samples
(`docs/voice-samples/`), and the brand assets are all rights reserved and are
not MIT-licensed. Please do not open pull requests that add or rewrite this
material. Factual corrections and source suggestions are welcome as issues.
Invited writing or research contributions are covered by a separate written
agreement (copyright assignment or an exclusive license).

## Third-party material

Do not add images, model weights, datasets, vendor SDKs, or copied code
without recording the source, author, and license in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). When redistributing
third-party material, keep the license text under
`third_party/<name>/LICENSE`.

Run `npm run license:check` from `app/` before submitting; it also runs as part
of `npm run check`. It fails when a direct dependency or asset file is not
registered, so update `THIRD_PARTY_NOTICES.md` (or the project-owned patterns
in `dev/license-assets.json`) in the same change.
