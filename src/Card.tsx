import { mergeProps, splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import { joinClasses } from "./className";
import "./Card.css";

/** Panel size — see {@link CardProps.size} for the two extracted recipes. */
export type CardSize = "default" | "compact";

export type CardProps = {
	/**
	 * Box variant. Both are lifted verbatim from the apps' former `.card`
	 * rules so pixels do not move on adoption (Rule 2):
	 *
	 * - `default` — white, `#d6e3dc` border, 14px radius, 0.85rem padding
	 * - `compact` — transparent (the shell gradient shows through), `#ccc`
	 *   border, 8px radius, 1rem padding — the connected-devices panel
	 */
	size?: CardSize;
	/**
	 * Underlying element. The desktop panels are `<div>`s (the default); the
	 * PWA's family/pairing surfaces are `<section>`s carrying an `aria-label`,
	 * so adopting this component must not change their sectioning semantics.
	 */
	as?: "div" | "section";
	ref?: HTMLElement | ((el: HTMLElement) => void);
	class?: string;
	children?: JSX.Element;
} & Omit<JSX.HTMLAttributes<HTMLElement>, "class" | "ref" | "children">;

/**
 * Panel container — the single source of the card box both apps used to
 * declare per CSS module.
 *
 * Contract (see `docs/README.md`): defaults come from `mergeProps`, local
 * vs. forwarded props from `splitProps`, everything else (`data-testid`,
 * `aria-*`, events, …) is spread onto the rendered element so it stays
 * reactive, and `ref` is forwarded to the element named by `as`.
 *
 * Styling reads `var(--app-*, var(--shared-fallback-*, <literal>))`; the
 * literals equal the pre-extraction values, so rendering is unchanged even
 * if this stylesheet never loads.
 */
export function Card(props: CardProps) {
	const merged = mergeProps(
		{ size: "default" as const, as: "div" as const },
		props,
	);
	const [local, rest] = splitProps(merged, [
		"size",
		"as",
		"class",
		"ref",
		"children",
	]);

	// `Dynamic` types `ref` per concrete tag, but `as` decides which tag is
	// actually rendered; the runtime ref is that element either way, so the
	// widened `HTMLElement` ref is narrowed for the element type in use.
	const ref = local.ref as HTMLDivElement | ((el: HTMLDivElement) => void);

	return (
		<Dynamic
			component={local.as}
			ref={ref}
			class={joinClasses(
				"tc-card",
				local.size === "compact" ? "tc-card--compact" : undefined,
				local.class,
			)}
			{...rest}
		>
			{local.children}
		</Dynamic>
	);
}
