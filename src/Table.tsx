import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { Button } from "./Button";
import { resolveAriaSort, resolveSortLabel } from "./sortable";

export type DataTableProps = Omit<
	JSX.HTMLAttributes<HTMLTableElement>,
	"children" | "ref"
> & {
	/**
	 * Optional scroll wrapper rendered around the table. The package cannot
	 * reference the apps' CSS-module classes, so the wrapper's class comes
	 * from the caller and its presence decides the structure — pass it as a
	 * static value, as every call site does (it is read once when the
	 * component renders, not tracked thereafter).
	 */
	wrapClass?: string;
	ref?: HTMLTableElement | ((el: HTMLTableElement) => void);
	children?: JSX.Element;
};

/**
 * The `<table>` shell: rows, `<thead>` and `<tbody>` stay with the caller
 * (no column DSL — the audit's §2.5 constraint), while the wrapper div and
 * the table's attributes are absorbed here. Everything (`class`, caption,
 * `data-testid`, `aria-*`) forwards to the table, which is where those
 * attributes live today; the wrapper gets only `wrapClass`.
 */
export function DataTable(props: DataTableProps) {
	const [local, rest] = splitProps(props, ["wrapClass", "ref", "children"]);

	const table = (
		<table ref={local.ref} {...rest}>
			{local.children}
		</table>
	);

	return local.wrapClass ? <div class={local.wrapClass}>{table}</div> : table;
}

export type SortableThProps = Omit<
	JSX.ButtonHTMLAttributes<HTMLButtonElement>,
	"children" | "ref" | "type"
> & {
	/** Header text; the direction arrow is appended while sorted. */
	label: string;
	/** Whether this column is the controller's active sort key. */
	active: boolean;
	/** The controller's sort direction (`"asc"` / `"desc"`). */
	order: string;
	/** The `<th>` itself — attributes other than this go to the Button. */
	ref?: HTMLTableCellElement | ((el: HTMLTableCellElement) => void);
};

/**
 * A sortable header cell: `<th aria-sort>` wrapping a `Button`.
 *
 * The attributes a caller passes (`data-testid`, `onClick`, …) belong to the
 * button — that is where they live today, so tests keep clicking the same
 * element — which is why the props type above is button-shaped (minus
 * `type`, which the header Button supplies itself); only `ref` reaches the
 * `<th>`. The label arrow and the `aria-sort` value are the two things every
 * hand-rolled header repeated (the latter it omitted entirely; the audit
 * calls that a free a11y upgrade, §2.5).
 */
export function SortableTh(props: SortableThProps) {
	const [local, rest] = splitProps(props, ["label", "active", "order", "ref"]);

	return (
		<th ref={local.ref} aria-sort={resolveAriaSort(local.active, local.order)}>
			<Button {...rest}>
				{resolveSortLabel(local.label, local.active, local.order)}
			</Button>
		</th>
	);
}
