import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { resolveButtonAttributes, resolveButtonChildren } from "./button";
import type { ButtonType } from "./button";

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
	ref?: HTMLButtonElement | ((el: HTMLButtonElement) => void);
	children?: JSX.Element;
};

/**
 * The app's `<button>` primitive.
 *
 * It renders a plain `<button>` with no added class and no stylesheet of its
 * own: both apps style buttons through their own module classes and
 * element/testid selectors (`[data-testid="parent-view"] button`), so adding
 * package CSS here would fight them. Contract (see `docs/README.md` §3):
 * `splitProps` for local vs. forwarded props, `rest` spread onto the element
 * so `data-testid`, `class`, `aria-*` and event handlers reach the DOM
 * untouched and reactive, `ref` forwarded explicitly.
 *
 * The only attributes it computes are `type` and `disabled`, both resolved
 * by the tested helpers in `button.ts` — and they are resolved **through an
 * accessor called inside the JSX**, because a Solid component body runs
 * untracked once: deriving them eagerly would freeze `disabled` at its
 * mount-time value (busy gates would then never update).
 */
export function Button(props: ButtonProps) {
	const [local, rest] = splitProps(props, [
		"busy",
		"busyLabel",
		"type",
		"disabled",
		"ref",
		"children",
	]);
	const attributes = () => resolveButtonAttributes(local);

	return (
		<button
			ref={local.ref}
			type={attributes().type}
			disabled={attributes().disabled}
			{...rest}
		>
			{resolveButtonChildren(local)}
		</button>
	);
}
