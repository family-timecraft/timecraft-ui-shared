import type { JSX } from "solid-js";
import { splitProps } from "solid-js";
import { joinClasses } from "./className";
import "./Spinner.css";

export type SpinnerProps = Omit<
	JSX.HTMLAttributes<HTMLSpanElement>,
	"ref" | "children"
> & {
	ref?: HTMLSpanElement | ((el: HTMLSpanElement) => void);
	/**
	 * Accessible name for a **standalone** ring with no adjacent text: the
	 * spinner then becomes `role="status"` carrying this label. Omit it for
	 * the common case — a ring beside a message inside a caller-owned live
	 * region (`<LoadingState role="status"><Spinner /> Loading…</LoadingState>`)
	 * — where the spinner stays decorative (`aria-hidden`) so screen readers
	 * announce the message, not a nameless graphic.
	 */
	label?: string;
};

/**
 * Animated busy ring for loading states.
 *
 * Sized in `em` so it inherits the message's type scale, token-coloured
 * through the house `var(--app-*, var(--shared-fallback-*, literal))` chain,
 * and slowed under `prefers-reduced-motion` (see `Spinner.css`).
 *
 * Forwards `ref` and `class`, and spreads every unknown prop — including
 * `data-testid` — to the root span, per the package house contract. Explicit
 * caller ARIA wins over the defaults computed from `label`.
 */
export function Spinner(props: SpinnerProps) {
	const [local, rest] = splitProps(props, ["class", "label", "ref"]);
	const named = () => local.label !== undefined;
	return (
		<span
			ref={local.ref}
			{...(named()
				? { role: "status" as const, "aria-label": local.label }
				: { "aria-hidden": true as const })}
			{...rest}
			class={joinClasses("tc-spinner", local.class)}
		/>
	);
}
