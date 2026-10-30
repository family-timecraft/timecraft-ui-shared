import { splitProps } from "solid-js";
import type { JSX } from "solid-js";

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
	/** Label text rendered before the control. */
	label: string;
	/** Applied to the wrapping `<label>`, as on the other fields. */
	class?: string;
	/** Applied to the `<select>` itself. */
	inputClass?: string;
	ref?: HTMLSelectElement | ((el: HTMLSelectElement) => void);
	/** The option list — callers keep their `<option>`s and `<For>` (§2.7). */
	children?: JSX.Element;
};

/**
 * Wrap-labelled native `<select>`.
 *
 * Slot difference, and the one place the field family's API bends: `TextField`
 * and `CheckboxField` take their label text as `children` because their
 * control has no children of its own, but a select's children *are* its
 * options — so the label arrives as the `label` prop here, which is the
 * arrangement the audit's §2.7 contract specifies.
 *
 * Scope: wrap-associated sites only, the boundary set in step 4 — the six
 * standalone selects are labelled by an `aria-label` or a heading and stay
 * hand-written. A custom popover dropdown is explicitly *not* built: native
 * `<select>` is accessible and no design requirement asks otherwise
 * (audit §2.7).
 */
export function SelectField(props: SelectFieldProps) {
	const [local, rest] = splitProps(props, [
		"label",
		"class",
		"inputClass",
		"ref",
		"children",
	]);

	return (
		<label class={local.class}>
			{local.label}
			<select ref={local.ref} class={local.inputClass} {...rest}>
				{local.children}
			</select>
		</label>
	);
}
