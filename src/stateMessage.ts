/**
 * Pure resolution shared by the state-display components
 * (`ErrorMessage` / `NoticeMessage` / `EmptyState` / `LoadingState`).
 *
 * Kept out of the JSX — like `button.ts` — because the package cannot render
 * components under its current `jsx: preserve` setup (docs/README.md §5), so
 * this is the part that can be unit-tested. The rendered output is covered by
 * the apps' suites, which assert these messages by `data-testid`.
 *
 * Both helpers deliberately mirror `??` semantics: an explicitly supplied
 * value always wins, including falsy-but-meaningful ones (`""`, or a role the
 * caller actually set).
 */

/**
 * Which ARIA role the paragraph ends up with: the caller's explicit `role`,
 * else the component's own default (`"alert"` for `ErrorMessage`, none for
 * the other three so their DOM stays exactly as it is today).
 *
 * Generic so the same helper types both call sites: the component passes
 * Solid's inline `role` union, tests pass plain strings.
 */
export function resolveStateRole<T extends string | undefined>(
	role: T | undefined,
	defaultRole: T | undefined,
): T | undefined {
	return role ?? defaultRole;
}
