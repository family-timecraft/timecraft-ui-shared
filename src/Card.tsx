import { mergeProps, splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import type { CardHeading, CardParagraphs, CardSize } from "./card";
import { resolveCardClassName } from "./card";
import "./Card.css";

export type CardProps = {
	/**
	 * Box variant. Both are lifted verbatim from the apps' former `.card`
	 * rules so pixels do not move on adoption :
	 *
	 * - `default` — white, `#d6e3dc` border, 14px radius, 0.85rem padding
	 * - `compact` — transparent (the shell gradient shows through), `#ccc`
	 *   border, 8px radius, 1rem padding — the connected-devices panel
	 */
	size?: CardSize;
	/**
	 * Panel stack — the layout the desktop's nine `.card` modules declared
	 * on top of the box: a single-column grid whose gap replaces the
	 * children's typographic margins (reset under it, or they would double
	 * into the gap). Gap reads `--app-card-gap` with the 0.5rem baseline
	 * seven modules used; Details (0.75rem) and connected-devices (1rem)
	 * set the token on their own class. Off by default, so an undecorated
	 * surface keeps the plain box — the PWA's family/pairing cards.
	 */
	stacked?: boolean;
	/**
	 * `h2` treatment of a stacked panel (only meaningful with `stacked`):
	 * `panel` is the 1rem title every desktop panel declared, `native` the
	 * UA size connected-devices kept. Defaults to `panel`.
	 */
	heading?: CardHeading;
	/**
	 * Paragraph treatment of a stacked panel (only meaningful with
	 * `stacked`): `muted` is the modal-muted ink six modules declared,
	 * `plain` is no colour rule at all — Details, banking's `.hint` warning
	 * and connected-devices paragraphs keep their inherited or
	 * class-given ink. Defaults to `muted`.
	 */
	paragraphs?: CardParagraphs;
	/**
	 * Zero the `h3` sub-headings' margins alongside the others — opt-in
	 * because Todos, Details and Settings' Limits render their panels with
	 * the UA margins today; TagRules and connected-devices declared the
	 * reset (only meaningful with `stacked`).
	 */
	subheadings?: boolean;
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
 * declare per CSS module, and of the panel stack and copy treatment the
 * desktop's `.card` rules layered on top of it.
 *
 * Contract (see `docs/README.md`): defaults come from `mergeProps`, local
 * vs. forwarded props from `splitProps`, everything else (`data-testid`,
 * `aria-*`, events, …) is spread onto the rendered element so it stays
 * reactive, and `ref` is forwarded to the element named by `as`. The
 * derived class join (stack gating, treatment defaults) is pure in
 * `card.ts` so it can be unit-tested.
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
		"stacked",
		"heading",
		"paragraphs",
		"subheadings",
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
			class={resolveCardClassName({
				size: local.size,
				stacked: local.stacked,
				heading: local.heading,
				paragraphs: local.paragraphs,
				subheadings: local.subheadings,
				class: local.class,
			})}
			{...rest}
		>
			{local.children}
		</Dynamic>
	);
}
