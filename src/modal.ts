/**
 * Dismissal rule for `Modal`.
 *
 * Kept pure and outside the JSX (docs/README.md §5): the package cannot
 * render components under `jsx: preserve`, so this is the part that can be
 * unit-tested — and it is worth testing, because both halves matter: a
 * regression that drops the `dismissable` half would let Escape cancel a
 * modal while its action is still in flight.
 */

/**
 * Escape dismisses the modal only when it is dismissable. An undefined
 * `dismissable` means the default (a modal you can escape out of); callers
 * pass `false` to freeze it during an in-flight action.
 */
export function isEscapeDismissal(key: string, dismissable?: boolean): boolean {
	return key === "Escape" && (dismissable ?? true);
}
