# TimeCraft UI Shared — Component Docs

`@timecraft/ui` is TimeCraft's shared SolidJS UI primitive library
(subsystem: cross-app UI). It is a local sibling checkout only — never
published — consumed by the TimeCraft client applications via `workspace:*`.
The relay server does not use it.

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
├── Card.tsx  + Card.css     # panel container (size + opt-in stack/copy)
├── card.ts                  # Card's derived panel classes (pure, tested)
├── ActionsRow.tsx + .css    # wrapping button toolbar (gap token)
├── Button.tsx + .css        # the apps' <button> (busy / busyLabel, opt-in)
├── button.ts                # Button's derived attrs + children (pure, tested)
├── StateMessage.tsx         # ErrorMessage/NoticeMessage/EmptyState/LoadingState
├── stateMessage.ts          # the ARIA-role default (pure, tested)
├── ErrorDisplay.tsx + .css  # FieldError/FormError — the shared error styling
├── Field.tsx + Field.css    # field family: box applied internally + choice rows
├── Logo.tsx  + Logo.css     # brand lockup (mark before the wordmark)
├── Table.tsx  + Table.css  # DataTable (shared chrome + wrapper) / SortableTh
├── sortable.ts              # sort label + aria-sort derivation (pure, tested)
├── Modal.tsx  + Modal.css   # dialog shell: overlay, panel, heading pair
├── modal.ts                 # the Escape/dismissable guard (pure, tested)
├── TabBar.tsx               # data-driven tab strip (role=tablist/tab)
├── Tabs.tsx  + Tabs.css     # tab strip + panels (hidden toggle, keyboard)
├── className.ts             # shared base + variant + caller class joiner
├── effects/
│   ├── engine.ts            # celebration engine: one fixed layer + particles
│   ├── presets.ts           # EffectPreset shape + geometry defaults (pure)
│   └── effects.css          # layer stacking + spark flight keyframes
├── styles.d.ts              # ambient `*.css` declaration
├── testUtils.tsx            # mount() harness for the component suites
├── *.test.tsx               # rendered component tests (87)
└── *.test.ts / .mjs         # logic + style-contract tests (74)
docs/
└── README.md                # this file

vitest.config.ts             # root: solid plugin + jsdom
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
6. **Built-in field box**: the shared input chrome lives in `Field.css`
   and is applied by the field components themselves (`TextField`,
   `SelectField`, `TextArea` join it onto their control); it is not
   exported, so a call site cannot forget it or redeclare it — including its
   `box-sizing: border-box`, so a call-site width composes with the box's
   own padding and border. `inputClass`
   only *appends* the call site's own layout class — dialogs pair it with
   `width: 100%`, page rows let the control size to its content — and
   `CheckboxField`/`RadioField` take no box, since a text-field chrome around
   a native checkbox or radio is wrong.
7. **Opt-in row alignment**: `ActionsRow`'s `align` defaults to `stretch`,
   the shape every existing toolbar renders; only `align="center"` adds the
   `--center` modifier, for rows that mix a field with a button instead of
   growing the shorter item to the taller.
8. **Choice rows**: `CheckboxField` and `RadioField` always render their
   wrapping `<label>`, caption or not — so a childless use has no caption
   text to name the control and must supply `aria-label`/`aria-labelledby`
   itself (both forward to the input; the Todos "Active" cell does). One
   radio is not a group: the radiogroup stays the call site's business
   (`ActionsRow role="radiogroup"`, a `<fieldset>`), so no group ARIA is
   invented here.
9. **Error display**: validation errors render through `FieldError`
   (directly beneath one control) and `FormError` (beneath the form), styled
   once in `ErrorDisplay.css`. `TextField`, `SelectField` and `TextArea` take
   an optional `error` prop that renders the embedded `FieldError` and wires
   `aria-invalid="true"` plus `aria-describedby` to its generated id — both
   applied after the rest spread, so the association cannot be overridden
   while an error is set — and derives the element's `data-testid` from the
   control's (`goal-name` → `goal-name-error`). The choice rows take no
   `error`: their `<label>` is an inline-flex caption row, so a group error
   uses a standalone `FieldError` beneath the group (with the group's
   `aria-describedby` pointing at it). Without an error the field DOM is
   unchanged; with one, the caption-less branch (which has no `<label>` to
   hold the error) gains its `<div class="tc-field">` host.
10. **Table chrome**: `DataTable` joins `tc-table` onto the table and always
    renders the `tc-table-wrap` scroll wrapper itself — width, collapse,
    cell padding, dividers and the `SortableTh` button reset live in
    `Table.css`. What a call site might otherwise restyle is expressed as
    component options in the `Card`/`ActionsRow` variant style instead of
    external classes: `header="muted"` (quiet header cells),
    `firstColumn="nowrap"`, and `maxHeight` (the wrapper's scroll cap). The
    `class` prop remains generic forwarding only — no call site styles the
    table itself.
11. **Opt-in button variants**: `Button` carries no package class until
    `variant` or `size` is set, so an undecorated call site keeps the plain
    `<button>` its own element selectors style. Setting either joins
    `tc-btn`, `tc-btn--<variant>` and `tc-btn--<md|sm>` in that order with
    the caller's `class` last; the box, the three colour variants
    (`primary` solid brand, `secondary` neutral, `outline` brand-outlined),
    the disabled gate and the focus ring live in `Button.css` and read the
    token chain. This is what lets the apps drop their per-module
    `.primaryButton`/`.btn` copies.
12. **Opt-in panel stack**: `Card` carries only the box until `stacked`
    is set, so the PWA's family/pairing cards keep the plain element.
    `stacked` joins `tc-card--stacked` — the single-column grid, the gap
    token and the `h2`/`p` margin resets the gap replaces — plus the panel
    copy treatment by default (`tc-card--heading-panel` for the 1rem
    titles, `tc-card--paragraphs-muted` for the modal-muted paragraphs),
    which is what lets the desktop drop its nine `.card` rule sets. The
    screens that never declared a piece opt out per axis:
    `heading="native"` (connected-devices' UA-sized titles),
    `paragraphs="plain"` (Details, banking and connected-devices keep
    their own paragraph inks — a class ships only where a rule exists, so
    an opt-out is an absence, never an override fighting the cascade), and
    `subheadings` adds the `h3` reset only where TagRules and
    connected-devices declared it (Todos, Details and Settings' Limits
    keep their UA margins). Gap deltas stay element-scoped tokens
    (`--app-card-gap` on the call site's own class, the
    `--app-actions-gap` pattern), so the app and the package never declare
    the same property.
13. **Effects are mechanism, not policy**: `configureEffects`/`playEffect`
    ship the overlay and the particle flight only — which presets exist
    and which event plays which one is each app's own module (the
    desktop's `application/bonus-effect.ts` and the PWA's family-feature
    twin), which is what lets the two apps celebrate the same bonus
    differently. `resetEffects()` exists for test teardown alone and
    cancels every timer the engine scheduled, so no play can outlive its
    test environment.

## 4. Component scope

The library ships Card/ActionsRow, Button, state displays, the error
displays (`FieldError` for one control, `FormError` for a form), the Field
family (text/select/textarea plus the `CheckboxField`/`RadioField` choice
rows), the Logo lockup, DataTable/SortableTh, Modal, SelectField, TabBar,
and Tabs — plus the celebration effects engine (`configureEffects`,
`playEffect`: a full-screen particle overlay for bonus events, preset
data supplied per app). Tooltip, popover dropdown, separator, and anchor
polymorphism are deliberately not included until a real requirement
appears.

`TabBar` and `Tabs` split the two tab shapes the apps actually use: `TabBar`
is the strip alone (the shell's top nav, the PWA's pairing switch) with
styles entirely caller-supplied; `Tabs` adds the panel wiring Details and
TODOs need — `aria-controls`/`aria-labelledby` ids from an `idPrefix`,
`hidden`-toggled panels whose content stays mounted, arrow/Home/End
keyboard navigation with focus movement, and the shared underline styles in
`Tabs.css`. A single-tab `tabs` array renders no tablist at all (child mode
gets plain panels, no chrome).

## 5. CLI workflows

| Command         | Purpose                         |
| :-------------- | :------------------------------ |
| `pnpm typecheck` | `tsc --noEmit` (Solid JSX via `jsxImportSource`) |
| `pnpm test`      | `vitest run` — 161 tests: 87 rendered component + 74 logic/style |

Install runs from the consuming applications' workspaces; this package has
no lockfile of its own. After any
change, the downstream gates are the apps' own: desktop
(`pnpm test` + `pnpm exec tsc --noEmit` — a bare `npx tsc` resolves an
unrelated registry package in that repo), PWA (`pnpm typecheck && pnpm test`).

**Component rendering tests — approved and delivered 2026-10-31.** The gap
that used to sit here was real: `vitest` could not transform any `.tsx`
while `tsconfig.json` kept `"jsx": "preserve"` (Vite refused the file with
*"make sure to not set jsx to preserve"*), which also ruled out
`renderToString`. Closing it needed a config change plus two packages, so
it was put up for approval and approved.

`vitest.config.ts` now wires `vite-plugin-solid` and a jsdom environment —
exactly how both apps run their own suites, so **no tsconfig change was
needed** and the package keeps mirroring them. Both packages come from the
apps' existing ranges (`vite-plugin-solid ^2.11.14`, `jsdom ^30.1.2`) and
were already in the shared store, so the install was additive-only in both
apps' lockfiles.

Coverage is now 87 rendered tests alongside the 74 logic/style ones:
structural contracts (wrapping labels, the modal shell, the table wrapper),
the ARIA defaults (`role="alert"`, `aria-sort`, `tablist`/`tab`), attribute
and class forwarding, the reactive updates a body-scope bug would break,
and the effects engine's layer/cleanup/guard contracts. The apps' suites
keep covering real call sites on top of that.
