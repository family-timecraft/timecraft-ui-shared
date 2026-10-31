import { splitProps, For } from "solid-js";
import type { JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import { Button } from "./Button";
import { joinClasses } from "./className";

/** One tab: identity, visible text, and the testid apps query it by. */
export type TabDefinition<T extends string = string> = {
	id: T;
	label: string;
	testid: string;
};

export type TabBarProps<T extends string> = Omit<
	JSX.HTMLAttributes<HTMLElement>,
	"class" | "ref" | "children" | "onSelect"
> & {
	/** The tabs, in order. Typed so an app can keep its id union. */
	tabs: ReadonlyArray<TabDefinition<T>>;
	/** The selected tab's id. */
	active: T;
	/**
	 * Called with the id of the tab that was clicked. `onSelect` is omitted
	 * from the inherited attributes above: the DOM already declares it as an
	 * event handler, and intersecting the two would leave a callback's `id`
	 * parameter without a contextual type.
	 */
	onSelect: (id: T) => void;
	/** Container element — the apps use `<nav>` and `<div>`. Defaults to `div`. */
	as?: "nav" | "div";
	/** Class for the container (the desktop's `.tabs` row). */
	class?: string;
	/** Class every item takes (the apps' `.tabButton`). */
	itemClass?: string;
	/** Additional class for the selected item (`.tabActive`). */
	activeClass?: string;
	ref?: HTMLElement | ((el: HTMLElement) => void);
	children?: never;
};

/**
 * A tab bar: container plus one `Button` per tab, driven by data instead of
 * eight hand-written copies.
 *
 * The ARIA wiring is the part that is deliberately canonical — this adopts
 * the PWA's pattern for both apps (audit §2.8): the container is a
 * `role="tablist"` and each item a `role="tab"` carrying `aria-selected`.
 * For the desktop that means its top bar `<nav>` keeps its element (and its
 * class) but now identifies as a tablist rather than a navigation landmark;
 * the PWA's markup is unchanged, since it already had exactly this shape.
 *
 * `class`/`itemClass`/`activeClass` are passed in rather than shipped: all
 * three come from the apps' own stylesheets, and the selected-state merge is
 * the same base+variant+caller join the rest of the package uses. Handlers
 * and reactivity live in the JSX (a component body would read `active`
 * once, untracked), and the callers keep their own `<Switch>`/`<Show>`
 * panels — this only renders the strip.
 */
export function TabBar<T extends string>(props: TabBarProps<T>) {
	const [local, rest] = splitProps(props, [
		"tabs",
		"active",
		"onSelect",
		"as",
		"class",
		"itemClass",
		"activeClass",
		"ref",
	]);

	return (
		<Dynamic
			component={local.as ?? "div"}
			{...rest}
			ref={local.ref}
			role="tablist"
			class={local.class}
		>
			<For each={local.tabs}>
				{(tab) => (
					<Button
						role="tab"
						data-testid={tab.testid}
						aria-selected={local.active === tab.id}
						class={joinClasses(
							local.itemClass,
							local.active === tab.id ? local.activeClass : undefined,
						)}
						onClick={() => local.onSelect(tab.id)}
					>
						{tab.label}
					</Button>
				)}
			</For>
		</Dynamic>
	);
}
