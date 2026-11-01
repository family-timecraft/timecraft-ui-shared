# Contributing to timecraft-ui-shared

Code contributions are not currently accepted; suggestions, bug reports, and
comments are welcome. Use the issue forms in this repository to file feedback.

Organization-wide policy (commit conventions, review hygiene, linking rules)
lives in the
[family-timecraft contributing guide](https://github.com/family-timecraft/.github/blob/main/CONTRIBUTING.md);
this file covers only this repository.

## Development environment

- Node.js and `pnpm`; `solid-js` (peer), TypeScript, and vitest with jsdom for
  rendered-component tests.

## Workflows

```bash
pnpm install      # workspace install
pnpm typecheck    # strict tsc --noEmit
pnpm test         # vitest: rendered components + logic + style contract
```

Run all three before reporting a maintainer change ready.

## Maintainer working agreements

In addition to the organization agreements, every component must keep the
library's contract (see [component docs](./docs/README.md)):

- **Boundary:** no application code and no `@tauri-apps/*` imports — this
  library is shared by both clients.
- **Token-first styles:** no hard-coded colors or spacing; consume `--app-*`
  tokens with `--shared-fallback-*` defaults. The style-contract test guards
  the stylesheet.
- **Component API:** `splitProps`/`mergeProps` with rest-spread, explicit ref
  forwarding, stable `data-testid` hooks; no behavioral change while
  extracting.
- **Tests:** new or changed components ship rendered tests; pure derivation
  logic lives in plain testable modules.
- Update [docs/README.md](./docs/README.md) in the same change as any
  component-contract change.
