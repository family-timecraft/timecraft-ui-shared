/**
 * Pure resolution of everything `<Button>` derives before rendering.
 *
 * The component's whole logic lives here rather than inline in the JSX on
 * purpose: this package cannot render components today — `jsx: preserve` in
 * tsconfig keeps Vite from transforming JSX for vitest, and lifting that
 * constraint needs a config change that requires approval (see
 * `docs/README.md` §5). So this is the part of `Button` that is unit-tested;
 * the rendered outcome is covered by the two apps' test suites once the
 * component is adopted.
 */

import { joinClasses } from "./className";

/** Native button types TimeCraft uses (the fourth, `menu`, is not used). */
export type ButtonType = "submit" | "reset" | "button";

/** Colour variant of a decorated button — the rules live in `Button.css`. */
export type ButtonVariant = "primary" | "secondary" | "outline";

/**
 * Box size of a decorated button: `md` is the standard toolbar/dialog box,
 * `sm` the compact row box.
 */
export type ButtonSize = "sm" | "md";

export type ButtonClassNameInput = {
	/** Colour variant — with or without `size`, opts into the package styles. */
	variant?: ButtonVariant;
	/** Box size; defaults to `md` once the button is decorated. */
	size?: ButtonSize;
	/** The call site's own `class` prop, always joined last. */
	class?: string | undefined;
};

export type ButtonAttributesInput = {
	type?: ButtonType;
	/** In-flight gate — see {@link ButtonProps.busy} in `Button.tsx`. */
	busy?: boolean;
	/** Caller's native `disabled` condition (validation, lockout, …). */
	disabled?: boolean | undefined;
};

/**
 * The `type` and `disabled` attributes the element actually renders.
 *
 * - `type` defaults to `button`: a native `<button>` defaults to `submit`,
 *   and every TimeCraft button is inert unless a form action says otherwise.
 *   Callers opt into `submit` explicitly (2 form submit buttons do).
 * - `disabled` merges busy with the caller's condition instead of replacing
 *   it, so a busy AND/OR-locked button keeps both reasons to stay disabled.
 *   It is `undefined` when neither gate applies, which renders no `disabled`
 *   attribute — exactly what the call sites without one produce today.
 */
export function resolveButtonAttributes(props: ButtonAttributesInput): {
	type: ButtonType;
	disabled: boolean | undefined;
} {
	return {
		type: props.type ?? "button",
		disabled: props.busy || props.disabled,
	};
}

/**
 * What the button renders while idle vs. busy: the caller's children, or
 * `busyLabel` when a busy label was supplied. Without a `busyLabel` the
 * children never change, which is how most call sites use the component.
 */
export function resolveButtonChildren<TBusyLabel, TChildren>(props: {
	busy?: boolean;
	busyLabel?: TBusyLabel;
	children?: TChildren;
}): TBusyLabel | TChildren | undefined {
	return props.busy && props.busyLabel ? props.busyLabel : props.children;
}

/**
 * The `class` attribute the button renders.
 *
 * Without a `variant` or a `size` nothing from the package is added: an
 * undecorated `<Button>` keeps rendering exactly like a plain `<button>`,
 * which is what both apps' element selectors style today. Once decorated,
 * the order is base → variant → size → caller, so the call site's own class
 * comes last and can override the package's own.
 */
export function resolveButtonClassName(
	props: ButtonClassNameInput,
): string | undefined {
	if (props.variant === undefined && props.size === undefined) {
		return props.class;
	}
	return joinClasses(
		"tc-btn",
		props.variant === undefined ? undefined : `tc-btn--${props.variant}`,
		`tc-btn--${props.size ?? "md"}`,
		props.class,
	);
}
