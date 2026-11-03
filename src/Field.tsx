import { createEffect, splitProps } from "solid-js";
import type { JSX } from "solid-js";
import "./Field.css";

/**
 * Class name of the shared field box declared in `Field.css`.
 *
 * Opt-in, never applied by the components themselves: a call site passes it
 * through `inputClass` (text fields, selects) or `class` (a raw textarea),
 * joined with its own layout class when the control also needs one — so an
 * app keeps full control of sizing while the border, radius, padding and
 * font stay identical everywhere.
 */
export const FIELD_INPUT_CLASS = "tc-field-input";

export type FieldProps = Omit<
	JSX.InputHTMLAttributes<HTMLInputElement>,
	"class" | "children" | "ref"
> & {
	/**
	 * Applied to the wrapping `<label>` — the field's root element, and where
	 * the apps keep their row styling (`styles.checkboxLabel`).
	 */
	class?: string;
	/** Applied to the `<input>` itself (e.g. `styles.textInput`). */
	inputClass?: string;
	ref?: HTMLInputElement | ((el: HTMLInputElement) => void);
	/**
	 * The label's text. It renders *before* the control in `TextField` and
	 * *after* it in `CheckboxField`, which is where each app keeps it today.
	 */
	children?: JSX.Element;
};

/**
 * Label-wrapped single-line field: the `<label>` is the root, every
 * attribute the caller supplies (`value`, `checked`, `onInput`, `onChange`,
 * `placeholder`, `aria-*`, `data-testid`, …) is forwarded to the `<input>`.
 *
 * Deliberately controlled-only — no internal copy of `value`/`checked`, so
 * the apps keep owning their signals and setters exactly as they do now.
 * Association stays wrap-based (the label simply contains the input), which
 * is why `for`/`id` pairs are not converted to these components.
 *
 * Whitespace: label text and the control are written on separate lines, so
 * JSX trims the newline between them — matching every call site that had no
 * explicit `{" "}`. Sites that did pass their space as part of the children.
 */
export function TextField(props: FieldProps) {
	const [local, rest] = splitProps(props, [
		"class",
		"inputClass",
		"ref",
		"children",
	]);

	return (
		<label class={local.class}>
			{local.children}
			<input ref={local.ref} class={local.inputClass} {...rest} />
		</label>
	);
}

/**
 * Checkbox row: same forwarding as `TextField`, but the component supplies
 * `type="checkbox"` and the children (the row's caption) follow the control.
 */
export function CheckboxField(props: FieldProps) {
	const [local, rest] = splitProps(props, [
		"class",
		"inputClass",
		"ref",
		"children",
	]);

	return (
		<label class={local.class}>
			<input
				{...rest}
				type="checkbox"
				class={local.inputClass}
				ref={local.ref}
			/>
			{local.children}
		</label>
	);
}

export type SelectFieldProps = Omit<
	JSX.SelectHTMLAttributes<HTMLSelectElement>,
	"children" | "class" | "ref"
> & {
	/** Label text rendered before the control; omit when an `aria-label` or a heading already labels it. */
	label?: string;
	/** Applied to the wrapping `<label>`, as on the other fields. */
	class?: string;
	/** Applied to the `<select>` itself. */
	inputClass?: string;
	ref?: HTMLSelectElement | ((el: HTMLSelectElement) => void);
	/** The option list — callers keep their `<option>`s and `<For>`. */
	children?: JSX.Element;
};

/**
 * Wrap-labelled native `<select>`.
 *
 * Slot difference, and the one place the field family's API bends: `TextField`
 * and `CheckboxField` take their label text as `children` because their
 * control has no children of its own, but a select's children *are* its
 * options — so the label arrives as the `label` prop here, which is the
 * arrangement the component contract (`docs/README.md` §3) specifies.
 *
 * `label` is optional because six of the eight selects are labelled by an
 * `aria-label` or a heading rather than a wrap-label. With no label there is
 * nothing to wrap, so the control is rendered bare rather than inside an
 * empty `<label>` — an empty label would be an accessibility regression, and
 * the structure is read once, exactly as `DataTable` reads `wrapClass`.
 *
 * `value` is split out and applied in an effect instead of being spread onto
 * the element, because the options arrive through `children`: they are
 * dynamic, so Solid inserts them *after* attributes are applied — a value set
 * then matches no options yet and the browser falls back to the first one
 * (proven by the suite: a static or spread value always landed on option 0).
 * An effect runs once rendering has finished, with options in place, and
 * re-runs whenever the caller's value changes.
 *
 * A custom popover dropdown is explicitly *not* built: native `<select>` is
 * accessible and no design requirement asks otherwise.
 */
export function SelectField(props: SelectFieldProps) {
	const [local, rest] = splitProps(props, [
		"label",
		"class",
		"inputClass",
		"ref",
		"children",
		"value",
	]);
	let node: HTMLSelectElement | undefined;

	createEffect(() => {
		const value = local.value;
		if (!node || value === undefined) return;
		if (Array.isArray(value)) {
			const wanted = new Set(value.map(String));
			for (const option of Array.from(node.options)) {
				option.selected = wanted.has(option.value);
			}
			return;
		}
		node.value = String(value);
	});

	const control = (
		<select
			ref={(element) => {
				node = element;
				const forwarded = local.ref;
				if (typeof forwarded === "function") forwarded(element);
			}}
			class={local.inputClass}
			{...rest}
		>
			{local.children}
		</select>
	);

	return local.label === undefined ? (
		control
	) : (
		// biome-ignore lint/a11y/noLabelWithoutControl: `control` IS the <select> this label wraps — biome cannot see through the variable
		<label class={local.class}>
			{local.label}
			{control}
		</label>
	);
}
