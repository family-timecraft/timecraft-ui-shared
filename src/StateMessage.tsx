import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { resolveStateRole } from "./stateMessage";

export type StateMessageProps = Omit<
	JSX.HTMLAttributes<HTMLParagraphElement>,
	"ref" | "children"
> & {
	ref?: HTMLParagraphElement | ((el: HTMLParagraphElement) => void);
	children?: JSX.Element;
};

/** Solid declares `role` as an inline union inside `JSX.AriaAttributes`. */
type StateRole = NonNullable<JSX.AriaAttributes["role"]>;

/**
 * One paragraph shape behind the four state displays: a `<p>` that forwards
 * the caller's `data-testid`, `class`, `aria-*` and content untouched, and
 * resolves its ARIA role through the tested `resolveStateRole`.
 *
 * No stylesheet and no tone class — these are view-level messages the apps
 * colour through their own module classes and testid selectors, so a
 * package class would either be dead or fight them. Form validation errors
 * are the deliberate exception: their shared presentation lives in
 * `ErrorDisplay.css`, behind `FieldError`/`FormError`.
 *
 * `defaultRole` is applied inside the JSX rather than in the body, which
 * would read it once and untracked (see the Button reactivity fix).
 */
function StateParagraph(
	props: StateMessageProps & { defaultRole?: StateRole },
) {
	const [local, rest] = splitProps(props, [
		"defaultRole",
		"role",
		"ref",
		"children",
	]);

	return (
		<p
			ref={local.ref}
			role={resolveStateRole(local.role, local.defaultRole)}
			{...rest}
		>
			{local.children}
		</p>
	);
}

/**
 * Failure message. The only state display with a default ARIA role —
 * `role="alert"` — a deliberate normalization: error messages that had no
 * role today gain it, while the sites
 * already declaring `role="alert"` render the identical DOM as before.
 */
export function ErrorMessage(props: StateMessageProps) {
	return <StateParagraph {...props} defaultRole="alert" />;
}

/** Non-blocking confirmation/notice — deliberately no default role. */
export function NoticeMessage(props: StateMessageProps) {
	return <StateParagraph {...props} />;
}

/** "Nothing to show yet" copy rendered when a list guard fails. */
export function EmptyState(props: StateMessageProps) {
	return <StateParagraph {...props} />;
}

/** Busy/loading copy, typically a `<Show fallback={…}>`. */
export function LoadingState(props: StateMessageProps) {
	return <StateParagraph {...props} />;
}
