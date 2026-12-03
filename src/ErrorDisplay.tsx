import { Dynamic } from "solid-js/web";
import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { joinClasses } from "./className";
import type { StateMessageProps } from "./StateMessage";
import { resolveStateRole } from "./stateMessage";
import "./ErrorDisplay.css";

/**
 * Props for the two error displays: the paragraph contract of
 * `StateMessageProps` — the caller's `data-testid`, `aria-*`, `role` and
 * `ref` all forward untouched — because both components are the same
 * paragraph shape, only the element, class and default role differ.
 */
export type FieldErrorProps = StateMessageProps;

/** `FormError` takes the same paragraph contract as `FieldError`. */
export type FormErrorProps = StateMessageProps;

/**
 * One shape behind `FieldError` and `FormError`: the element with a default
 * `role="alert"` resolved through the tested `resolveStateRole` (an explicit
 * role still wins), and the component's own `tc-` class joined *before* the
 * caller's `class` — the house base-then-caller order.
 *
 * The `tag` differs on purpose: `FieldError` renders a `<span>` because the
 * embedded variant sits *inside* a field's wrapping `<label>`, whose content
 * model is phrasing content — `display: block` in the stylesheet is what
 * puts it on its own line. `FormError` is a plain `<p>` beneath the form.
 * The role is resolved inside the JSX rather than in the body, which would
 * read it once and untracked (see the Button reactivity fix).
 */
function errorParagraph(
	tag: "p" | "span",
	baseClass: string,
	props: FieldErrorProps,
): JSX.Element {
	const [local, rest] = splitProps(props, ["class", "children", "ref", "role"]);

	return (
		<Dynamic
			component={tag === "span" ? "span" : "p"}
			ref={local.ref}
			role={resolveStateRole(local.role, "alert")}
			class={joinClasses(baseClass, local.class)}
			{...rest}
		>
			{local.children}
		</Dynamic>
	);
}

/**
 * Validation error for a single control: a block-level line rendered
 * directly beneath the control it names, carrying `role="alert"` and the
 * `tc-field-error` class (coloured by `ErrorDisplay.css`).
 *
 * Two ways to use it:
 * - Pass `error` to `TextField` / `SelectField` / `TextArea` instead — the
 *   field renders this component itself and wires `aria-invalid` and
 *   `aria-describedby` on the control, which is the association that cannot
 *   drift. Prefer it whenever the message belongs to one control.
 * - Render it standalone, as a sibling beneath a control *group* (the PWA
 *   pairing screen's role fieldset), with an explicit `id` here and
 *   `aria-describedby={id}` on the group. Choice rows cannot take the
 *   `error` prop: their `<label>` is an inline-flex caption row, so an error
 *   inside it would land beside the caption instead of beneath it.
 *
 * A `<span>` rather than a `<p>` because the embedded variant sits *inside*
 * the field's wrapping `<label>`; phrasing content keeps the label's content
 * model valid.
 */
export function FieldError(props: FieldErrorProps): JSX.Element {
	return errorParagraph("span", "tc-field-error", props);
}

/**
 * Form-level validation error: the general message that names no single
 * control, rendered beneath the form it belongs to. Same paragraph, same
 * default `role="alert"`, its own `tc-form-error` class (which reserves one
 * line so an unconditionally rendered instance cannot shift the dialog — see
 * `ErrorDisplay.css`).
 *
 * `ErrorMessage` remains the right display for view/page-level failures
 * (store errors, load failures) that are not part of a form; this component
 * is the form's own error slot.
 */
export function FormError(props: FormErrorProps): JSX.Element {
	return errorParagraph("p", "tc-form-error", props);
}
