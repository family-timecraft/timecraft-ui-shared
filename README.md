# TimeCraft UI Shared

Shared SolidJS UI component library for the TimeCraft clients (`@timecraft/ui`):
brand lockups, buttons, cards, form fields, validation-error displays, modals,
data tables, tabs, and state displays, styled with plain token-first CSS.

Like `@timecraft/shared`, the package is source-direct (no build step),
consumed from sibling checkouts via `workspace:*`, and not published to a
registry.

## Quick start

```bash
pnpm install      # workspace install
pnpm typecheck    # strict tsc --noEmit
pnpm test         # vitest (jsdom rendered tests + logic/style suites)
```

## Using the library

Declare `"@timecraft/ui": "workspace:*"` in the consuming package with
`solid-js` as a peer, add `../timecraft-ui-shared` to its
`pnpm-workspace.yaml`, and import from the barrel:

```tsx
import { Button, Card, EmptyState } from "@timecraft/ui";
```

Styling is token-first: components consume `--app-*` tokens with
`--shared-fallback-*` defaults shipped by this package; each application
overrides tokens in its own `tokens.css`.

## Documentation

- [Component docs](./docs/README.md) — boundaries, component contracts, and
  workflows

## License

Licensed under the [GNU Affero General Public License v3.0](./LICENSE).

## Contributing

Code contributions are not currently accepted; suggestions, bug reports, and
comments are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for feedback
channels and maintainer working agreements.
