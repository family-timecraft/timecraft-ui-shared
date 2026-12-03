/**
 * Pure resolution of everything `<Card>` derives before rendering — the
 * companion to `button.ts`. The panel props are gated recipes whose
 * defaults are *derived* (they exist only once `stacked` is on), so they
 * live here where unit tests can pin them (contract §2).
 */

import { joinClasses } from "./className";

/** Panel size — the two box recipes in `Card.css`. */
export type CardSize = "default" | "compact";

/** `h2` treatment of a stacked panel: the 1rem title, or the UA size. */
export type CardHeading = "panel" | "native";

/** Paragraph treatment of a stacked panel: muted ink, or the inherited one. */
export type CardParagraphs = "muted" | "plain";

export type CardClassNameInput = {
	/** Box recipe — see {@link CardProps.size} in `Card.tsx`. */
	size?: CardSize;
	/** Panel stack — see {@link CardProps.stacked}; it gates the three below. */
	stacked?: boolean;
	/** Heading treatment; defaults to `panel` once stacked. */
	heading?: CardHeading;
	/** Paragraph treatment; defaults to `muted` once stacked. */
	paragraphs?: CardParagraphs;
	/** Zero the `h3` sub-headings' margins alongside the others. */
	subheadings?: boolean;
	/** The call site's own `class` prop, always joined last. */
	class?: string | undefined;
};

/**
 * The `class` the panel renders.
 *
 * Without `stacked` nothing from the panel recipe is added: the box
 * (`tc-card`, plus `tc-card--compact`) and the caller's class, exactly as
 * before — so the PWA's undecorated surfaces keep byte-identical DOM. Once
 * stacked, the order is box → stack → heading → paragraphs → sub-headings →
 * caller, so the call site's own class comes last.
 *
 * A treatment class ships only where `Card.css` has a rule: `native`
 * headings and `plain` paragraphs are the *absence* of one, which is how
 * the screens that never declared those declarations keep their pixels
 * without an override to fight the cascade.
 */
export function resolveCardClassName(props: CardClassNameInput): string {
	const box = props.size === "compact" ? "tc-card--compact" : undefined;
	if (!props.stacked) {
		return joinClasses("tc-card", box, props.class);
	}
	return joinClasses(
		"tc-card",
		box,
		"tc-card--stacked",
		(props.heading ?? "panel") === "panel"
			? "tc-card--heading-panel"
			: undefined,
		(props.paragraphs ?? "muted") === "muted"
			? "tc-card--paragraphs-muted"
			: undefined,
		props.subheadings ? "tc-card--subheadings" : undefined,
		props.class,
	);
}
