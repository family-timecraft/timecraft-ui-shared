# timecraft-ui-shared — Component Docs

> Scope: `@timecraft/ui`, shared SolidJS UI primitives for TimeCraft
> (subsystem: cross-app UI). Local sibling checkout only — never published;
> consumed by `timecraft-desktop-linux` and `timecraft-pwa` via
> `workspace:*`. Not consumed by the relay server.

## 1. Why a separate repo (boundary rules)

- `@timecraft/shared` stays **framework-free** (the Bun relay consumes it).
  Solid components cannot live there — this repo exists precisely to hold
  them. `solid-js` here is a **peerDependency** (`^1.9.15`, matching both
  apps); the apps already provide it, so the package adds no registry
  weight.
- Package rule: `@timecraft/ui` must not import app code or
  `@tauri-apps/*`; dependencies flow one way (apps → this package).

## 2. Layout

```text
src/
├── index.ts                 # barrel — the only import surface apps may use
├── Card.tsx  + Card.css     # panel container (size: default | compact)
├── ActionsRow.tsx + .css    # wrapping button toolbar (gap token)
├── Button.tsx               # the apps' <button> (busy / busyLabel, no CSS)
├── button.ts                # Button's derived attrs + children (pure, tested)
├── StateMessage.tsx         # ErrorMessage/NoticeMessage/EmptyState/LoadingState
├── stateMessage.ts          # the ARIA-role default (pure, tested)
├── Field.tsx                # TextField / CheckboxField / SelectField
├── Table.tsx                # DataTable (+optional wrapper) / SortableTh
├── sortable.ts              # sort label + aria-sort derivation (pure, tested)
├── Modal.tsx  + Modal.css   # dialog shell: overlay, panel, heading pair
├── modal.ts                 # the Escape/dismissable guard (pure, tested)
├── TabBar.tsx               # data-driven tab strip (role=tablist/tab)
├── className.ts             # shared base + variant + caller class joiner
├── styles.d.ts              # ambient `*.css` declaration
├── *.test.ts                # unit tests (vitest, no DOM needed)
└── styles.contract.test.mjs # pins the extracted baselines + token chain
docs/
└── README.md                # this file
```

## 3. Component contract (every export)

1. **Token-first styling**: styles read
   `var(--app-*, var(--shared-fallback-*, <literal>))`. The package ships
   the `--shared-fallback-*` base stylesheet; per-app overrides stay in
   each app's `tokens.css`. Literals must equal today's rendering (zero
   visual change when a token is missing).
2. **Props**: never destructure props; use `splitProps` (local vs. rest)
   and `mergeProps` (object defaults), spread `rest` to the root element so
   `data-testid`, `aria-*`, and native attributes forward reactively. When a
   default is *derived* rather than a plain value — `Button`'s `type` and
   `disabled` — resolve it in a pure module (`button.ts`) instead, so it can
   be unit-tested (see §5).
3. **Refs**: forward explicitly (`ref={local.ref}`) to the underlying
   element; type as the element's interface (`HTMLButtonElement`, …).
4. **testid stability**: components must not rename or swallow caller
   `data-testid`s — both apps' test suites query them.
5. **No behavior change**: extraction moves structure only; styling and
   interaction deltas land as separately reviewed follow-ups.

## 4. Extraction roadmap

The prioritized plan (High: Card/ActionsRow, Button, state displays,
Field family; Medium: DataTable/SortableTh, Modal, SelectField, TabBar;
Low: deferred) is maintained in the workspace-level plan
(`agent-docs/timecraft-ui-shared-extraction-audit.md` in the
meta-workspace — not committed here).

**Status: all eight components delivered and adopted in both apps**, in
the order above — Phase 1 then Phase 2 — with per-component records, gates
and commits in `agent-docs/timecraft-solidjs-refactoring-plan.md`. The
Low-priority candidates (tooltip, popover dropdown, separator, anchor
polymorphism) were re-audited at the end and stay rejected until a real
requirement appears.

## 5. CLI workflows

| Command         | Purpose                         |
| :-------------- | :------------------------------ |
| `pnpm typecheck` | `tsc --noEmit` (Solid JSX via `jsxImportSource`) |
| `pnpm test`      | `vitest run` — unit + style-contract suites (no DOM needed)         |

Install runs from the consuming apps' workspaces (`timecraft-desktop-linux`
or `timecraft-pwa`); this package has no lockfile of its own. After any
change, the downstream gates are the apps' own: desktop
(`pnpm test` + `pnpm exec tsc --noEmit` — a bare `npx tsc` resolves an
unrelated registry package in that repo), PWA (`pnpm typecheck && pnpm test`).

**Known gap — component rendering tests.** `vitest` cannot transform JSX
here while `tsconfig.json` keeps `"jsx": "preserve"` (Vite refuses the file:
*"make sure to not set jsx to preserve"*), which also rules out
`renderToString`. Lifting that needs a config change — a `vitest.config.ts`
with an esbuild `jsx: "automatic"` override, or `"jsx": "react-jsx"` in
tsconfig — plus `jsdom`/`happy-dom` for DOM assertions; all Rule 6/7-gated,
so none of it is done unilaterally. Until then, logic and style contracts are
unit-tested in-package, and rendered behavior is covered by adopting each
component in the two apps, whose suites exercise every call site.
