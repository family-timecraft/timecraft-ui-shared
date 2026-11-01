/**
 * Sort-state presentation shared by `SortableTh`.
 *
 * Kept out of the JSX like the other pure modules: the package cannot render
 * components under `jsx: preserve` (docs/README.md §5), so this is the part
 * that can be unit-tested. Both functions are called from inside the JSX so
 * they stay reactive — a component body would read them once, untracked.
 */

/**
 * Header text: the plain label when the column is not sorted, otherwise the
 * label plus the direction arrow — the bit every sortable header repeated.
 */
export function resolveSortLabel(
	base: string,
	active: boolean,
	order: string,
): string {
	if (!active) return base;
	return `${base}${order === "asc" ? " ↑" : " ↓"}`;
}

/**
 * `aria-sort` for the `<th>`: which of the three values ARIA defines for a
 * sortable column applies. The hand-rolled headers omitted this entirely —
 * the audit calls it a free a11y upgrade (§2.5).
 */
export function resolveAriaSort(
	active: boolean,
	order: string,
): "ascending" | "descending" | "none" {
	if (!active) return "none";
	return order === "asc" ? "ascending" : "descending";
}
