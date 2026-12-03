import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import {
	resolveButtonAttributes,
	resolveButtonChildren,
	resolveButtonClassName,
} from "./button";
import type { ButtonSize, ButtonType, ButtonVariant } from "./button";
import "./Button.css";

export type ButtonProps = Omit<
	JSX.ButtonHTMLAttributes<HTMLButtonElement>,
	"type" | "children" | "ref"
> & {
	/**
	 * In-flight gate: disables the button while an action runs and, when
	 * `busyLabel` is given, swaps the visible label for it. Expressed as one
	 * prop instead of the hand-rolled `disabled={controller.loading()}` +
	 * `{busy() ? "Working…" : "Label"}` pair the apps used to repeat.
	 */
	busy?: boolean;
	/** Label shown while `busy`; omitted means the label never changes. */
	busyLabel?: JSX.Element;
	/** Defaults to `button` — the native default is `submit`, which is wrong here. */
	type?: ButtonType;
	/**
	 * Colour variant (`primary` solid brand, `secondary` neutral, `outline`
	 * brand-outlined). Opt-in: without a `variant` or a `size` the button
	 * carries no package class and renders exactly as a plain `<button>`,
	 * so the apps' element selectors keep owning undecorated call sites.
	 */
	variant?: ButtonVariant;
	/** Box size of a decorated button; omitted means the standard `md` box. */
	size?: ButtonSize;
	ref?: HTMLButtonElement | ((el: HTMLButtonElement) => void);
	children?: JSX.Element;
};

/**
 * The app's `<button>` primitive.
 *
 * It renders a plain `<button>` whose package classes are opt-in: the box,
 * the three colour variants, the disabled gate and the focus ring live in
 * `Button.css` and apply only when `variant` or `size` is set — an
 * undecorated button stays class-free, so the apps' own module classes and
 * element/testid selectors (`[data-testid="parent-view"] button`) keep
 * styling it without the package fighting them. Contract (see
 * `docs/README.md` §3): `splitProps` for local vs. forwarded props, the
 * caller's `class` joined last (via `resolveButtonClassName`), `rest` spread
 * onto the element so `data-testid`, `class`, `aria-*` and event handlers
 * reach the DOM untouched and reactive, `ref` forwarded explicitly.
 *
 * The attributes it computes are `type`, `disabled` and `class`, all
 * resolved by the tested helpers in `button.ts` and all evaluated **inside
 * the JSX** (the first two through an accessor), because a Solid component
 * body runs untracked once: deriving them eagerly would freeze `disabled`
 * at its mount-time value (busy gates would then never update).
 */
export function Button(props: ButtonProps) {
	const [local, rest] = splitProps(props, [
		"busy",
		"busyLabel",
		"type",
		"disabled",
		"variant",
		"size",
		"class",
		"ref",
		"children",
	]);
	const attributes = () => resolveButtonAttributes(local);

	return (
		<button
			ref={local.ref}
			type={attributes().type}
			disabled={attributes().disabled}
			class={resolveButtonClassName(local)}
			{...rest}
		>
			{resolveButtonChildren(local)}
		</button>
	);
}
