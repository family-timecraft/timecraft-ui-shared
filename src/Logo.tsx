import { mergeProps, splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import { joinClasses } from "./className";
import "./Logo.css";

export type LogoProps = {
	/**
	 * URL of the mark. The package must not reach into an application's
	 * repository for an image, so the call site passes the URL its own
	 * bundler produced for the icon it ships.
	 */
	src: string;
	/** Mark width in CSS pixels — the img's `width` hint; defaults to 64. */
	width?: number;
	/** Mark height in CSS pixels — the img's `height` hint; defaults to 64. */
	height?: number;
	/**
	 * Element carrying the lockup: the shell heading renders an `h1` (the
	 * default), a footer or a settings row a `span` or `div`.
	 */
	as?: "h1" | "span" | "div";
	ref?: HTMLElement | ((el: HTMLElement) => void);
	class?: string;
	/** Class for the mark image. */
	imgClass?: string;
	/**
	 * The wordmark. Left out, it renders the product name; an app that
	 * tints part of it passes its own markup — the desktop's two-tone
	 * `Time<span>Craft</span>` — and keeps styling it in its own sheet.
	 */
	children?: JSX.Element;
} & Omit<JSX.HTMLAttributes<HTMLElement>, "class" | "ref" | "children">;

/**
 * Brand lockup — the mark set before the wordmark.
 *
 * Contract (see `docs/README.md`): defaults come from `mergeProps`, local
 * vs. forwarded props from `splitProps`, everything else (`data-testid`,
 * `aria-*`, events, …) is spread onto the rendered element so it stays
 * reactive, and `ref` is forwarded to the element named by `as`.
 *
 * The mark renders with an empty `alt`: the wordmark beside it is the
 * accessible name, so a screen reader reads the heading once. The caller's
 * class joins last, which is how the adopting app keeps its own typography
 * and wordmark tint while the package owns only the lockup's box.
 */
export function Logo(props: LogoProps) {
	const merged = mergeProps({ as: "h1" as const }, props);
	const [local, rest] = splitProps(merged, [
		"src",
		"width",
		"height",
		"as",
		"class",
		"imgClass",
		"ref",
		"children",
	]);

	// `Dynamic` types `ref` per concrete tag, but `as` decides which tag is
	// actually rendered; the runtime ref is that element either way, so the
	// widened `HTMLElement` ref is narrowed for the element in use — the
	// same cast `Card` makes for its two-tag `as`.
	const ref = local.ref as HTMLElement | ((el: HTMLElement) => void);

	return (
		<Dynamic
			component={local.as}
			ref={ref}
			class={joinClasses("tc-logo", local.class)}
			{...rest}
		>
			<img
				class={joinClasses("tc-logo__mark", local.imgClass)}
				src={local.src}
				alt=""
				width={local.width ?? 64}
				height={local.height ?? 64}
			/>
			{/* One wrapper so the wordmark stays a single flex item: without
			    it the lockup's gap would also land between a caller's
			    `Time` and tinted `Craft` spans. */}
			<span class="tc-logo__word">{local.children ?? "TimeCraft"}</span>
		</Dynamic>
	);
}
