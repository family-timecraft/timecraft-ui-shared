import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { Button } from "./Button";
import { joinClasses } from "./className";
import { resolveAriaSort, resolveSortLabel } from "./sortable";
import "./Table.css";

export type DataTableProps = Omit<
	JSX.HTMLAttributes<HTMLTableElement>,
	"children" | "ref"
> & {
	/**
	 * Delta class appended to the component's own scroll wrapper — the
	 * wrapper always renders, with the package's `tc-table-wrap` chrome, so
	 * this carries only what the call site needs beyond the baseline (the
	 * ledgers' capped height). The package cannot reference the apps'
	 * CSS-module classes, hence the split. Pass it as a static value, as
	 * every call site does: it is read once when the component renders, not
	 * tracked thereafter.
	 */
	wrapClass?: string;
	ref?: HTMLTableElement | ((el: HTMLTableElement) => void);
	children?: JSX.Element;
};

/**
 * The `<table>` shell: rows, `<thead>` and `<tbody>` stay with the caller
 * (no column DSL), while the wrapper div and the table's attributes are
 * absorbed here. The table's chrome (`tc-table`: width, collapse, cells,
 * dividers, the `SortableTh` button reset) is joined onto the caller's own
 * `class`, which carries feature deltas only — a call site never
 * redeclares the standard styling. Everything else (`caption`,
 * `data-testid`, `aria-*`) forwards to the table, which is where those
 * attributes live today; the wrapper gets `wrapClass` on top of its own
 * class.
 */
export function DataTable(props: DataTableProps) {
	const [local, rest] = splitProps(props, [
		"wrapClass",
		"ref",
		"children",
		"class",
	]);

	const table = (
		<table
			ref={local.ref}
			class={joinClasses("tc-table", local.class)}
			{...rest}
		>
			{local.children}
		</table>
	);

	return <div class={joinClasses("tc-table-wrap", local.wrapClass)}>{table}</div>;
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
 * hand-rolled header repeated (the latter it omitted entirely — a free
 * a11y upgrade).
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
