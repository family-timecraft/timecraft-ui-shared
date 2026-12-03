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
	 * Header treatment: `"muted"` renders the quieter muted + semibold
	 * header cells; the default inherits the body's text. A variant, like
	 * `Card`'s `size` — the call site picks it, it never restyles the
	 * table.
	 */
	header?: "default" | "muted";
	/**
	 * First column behavior: `"nowrap"` keeps a short key/date column on
	 * one line (the ledgers); the default wraps normally.
	 */
	firstColumn?: "wrap" | "nowrap";
	/**
	 * Caps the scroll wrapper's height (e.g. `"26rem"` — the ledgers'
	 * bounded scroll body); the wrapper then scrolls vertically too.
	 * Omit for a wrapper that only scrolls horizontally.
	 */
	maxHeight?: string;
	ref?: HTMLTableElement | ((el: HTMLTableElement) => void);
	children?: JSX.Element;
};

/**
 * The `<table>` shell: rows, `<thead>` and `<tbody>` stay with the caller
 * (no column DSL), while the wrapper div and the table's attributes are
 * absorbed here. The table's chrome (`tc-table`: width, collapse, cells,
 * dividers, the `SortableTh` button reset) is joined onto the caller's own
 * `class`, which is generic forwarding only — the feature looks a table can
 * take (header tone, first-column wrap, scroll cap) are the options above,
 * so no call site styles the table itself. Everything else (`caption`,
 * `data-testid`, `aria-*`) forwards to the table, which is where those
 * attributes live today; the wrapper always renders with `tc-table-wrap`
 * and takes `maxHeight` as a style.
 */
export function DataTable(props: DataTableProps) {
	const [local, rest] = splitProps(props, [
		"header",
		"firstColumn",
		"maxHeight",
		"ref",
		"children",
		"class",
	]);

	const table = (
		<table
			ref={local.ref}
			class={joinClasses(
				"tc-table",
				local.header === "muted" ? "tc-table--muted-head" : undefined,
				local.firstColumn === "nowrap"
					? "tc-table--nowrap-first"
					: undefined,
				local.class,
			)}
			{...rest}
		>
			{local.children}
		</table>
	);

	return (
		<div
			class="tc-table-wrap"
			style={local.maxHeight ? { "max-height": local.maxHeight } : undefined}
		>
			{table}
		</div>
	);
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
