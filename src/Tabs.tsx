import type { JSX } from "solid-js";
import { For, Show, splitProps } from "solid-js";
import { Button } from "./Button";
import { joinClasses } from "./className";
import type { TabDefinition } from "./TabBar";
import "./Tabs.css";

export type TabsProps<T extends string> = Omit<
	JSX.HTMLAttributes<HTMLElement>,
	"class" | "ref" | "children" | "onSelect"
> & {
	/** The tabs, in order. Typed so an app keeps its own id union. */
	tabs: ReadonlyArray<TabDefinition<T>>;
	/** The selected tab's id. */
	active: T;
	/**
	 * Called with the id of the tab that was clicked or keyboarded to. The
	 * selection is caller-owned: `Tabs` renders what `active` says, exactly
	 * like `TabBar`.
	 */
	onSelect: (id: T) => void;
	/**
	 * Prefix for every id this instance generates —
	 * `${idPrefix}-tab-${id}` on a tab button and `${idPrefix}-panel-${id}`
	 * on its panel — which is what `aria-controls`/`aria-labelledby` wire
	 * together and what the keyboard's focus move looks up. Must be unique
	 * per page, so two instances need two prefixes.
	 */
	idPrefix: string;
	/** Class for the tablist strip (appended after the package's own). */
	class?: string;
	/** Class every tab button takes. */
	itemClass?: string;
	/** Additional class for the selected tab button only. */
	activeClass?: string;
	/**
	 * Class for every panel — this is where the caller puts the panel's
	 * layout (grid and gap), which differs per screen. The package ships
	 * only the `[hidden]` winner for it.
	 */
	panelClass?: string;
	/**
	 * One render function per tab id, called for the tabs present in `tabs`
	 * (a tab filtered out of `tabs` never has its content created — that is
	 * how a caller hides a whole panel). Content stays mounted while its
	 * panel is `hidden`, matching the Details panels this replaces; mount
	 * expensive content lazily with an inner `<Show>` if needed.
	 */
	panels: Record<T, () => JSX.Element>;
	ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
	children?: never;
};

/**
 * A tab strip with its panels: the underline variant Details and TODOs
 * render, extracted from `DetailsView`'s hand-rolled markup.
 *
 * Structure: the component returns a **fragment** — the tablist strip
 * followed by one panel div per tab — so the caller's grid (Details' Card,
 * TODOs' view) keeps strip and panels as its own children instead of
 * nesting them behind a wrapper.
 *
 * - **Strip** renders only with two or more tabs: a single tab is plain
 *   content, not a navigation choice, so child mode gets no tablist chrome.
 *   Consequently `rest` (e.g. `aria-label`) and `ref` target the strip and
 *   are inert in single-tab mode — there is no tablist to label or focus.
 * - **Keyboard** (Details' behaviour, lifted verbatim): ArrowLeft/Right
 *   wrap, Home/End jump, `preventDefault` on handled keys, and focus moves
 *   to the newly selected button through the generated id.
 * - **Panels** stay mounted and toggle the `hidden` attribute, so both
 *   apps' `querySelector`-based tests keep finding inactive content; the
 *   package's `.tc-tabs-panel[hidden]` rule keeps a caller's grid class
 *   from outranking the UA's `[hidden]`.
 * - If `active` names a tab that is not in `tabs` (admin mode closing
 *   while "Templates" is selected), the first tab is shown instead — a
 *   mismatch must never leave every panel hidden.
 */
export function Tabs<T extends string>(props: TabsProps<T>) {
	const [local, rest] = splitProps(props, [
		"tabs",
		"active",
		"onSelect",
		"idPrefix",
		"class",
		"itemClass",
		"activeClass",
		"panelClass",
		"panels",
		"ref",
	]);

	/** Whether the strip (and with it the tablist ARIA) renders at all. */
	const hasStrip = () => local.tabs.length > 1;

	/**
	 * The selected id, corrected to stay inside `tabs`. Falls back to the
	 * first tab when `active` names one that is gone, and to `active`
	 * itself when `tabs` is empty (nothing renders either way).
	 */
	const activeId = (): T => {
		const first = local.tabs[0];
		if (!first) return local.active;
		return local.tabs.some((tab) => tab.id === local.active)
			? local.active
			: first.id;
	};

	const onTabKeyDown = (event: KeyboardEvent) => {
		const ids = local.tabs.map((tab) => tab.id);
		const current = ids.indexOf(activeId());
		let next = current;
		if (event.key === "ArrowRight") next = (current + 1) % ids.length;
		else if (event.key === "ArrowLeft")
			next = (current + ids.length - 1) % ids.length;
		else if (event.key === "Home") next = 0;
		else if (event.key === "End") next = ids.length - 1;
		else return;
		event.preventDefault();
		local.onSelect(ids[next]);
		// The generated ids are this instance's contract (see idPrefix), so
		// the lookup needs nothing more global than the document.
		document.getElementById(`${local.idPrefix}-tab-${ids[next]}`)?.focus();
	};

	return (
		<>
			<Show when={hasStrip()}>
				<div
					{...rest}
					ref={local.ref}
					role="tablist"
					aria-orientation="horizontal"
					class={joinClasses("tc-tabs", local.class)}
				>
					<For each={local.tabs}>
						{(tab) => (
							<Button
								id={`${local.idPrefix}-tab-${tab.id}`}
								data-testid={tab.testid}
								role="tab"
								aria-selected={activeId() === tab.id}
								aria-controls={`${local.idPrefix}-panel-${tab.id}`}
								tabIndex={activeId() === tab.id ? 0 : -1}
								class={joinClasses(
									"tc-tabs-tab",
									activeId() === tab.id ? "tc-tabs-tab--active" : undefined,
									local.itemClass,
									activeId() === tab.id ? local.activeClass : undefined,
								)}
								onClick={() => local.onSelect(tab.id)}
								onKeyDown={onTabKeyDown}
							>
								{tab.label}
							</Button>
						)}
					</For>
				</div>
			</Show>
			<For each={local.tabs}>
				{(tab) => (
					// biome-ignore lint/a11y/useAriaPropsSupportedByRole: aria-labelledby only renders when role="tabpanel" does — both are gated on hasStrip(), which biome cannot correlate
					<div
						id={`${local.idPrefix}-panel-${tab.id}`}
						data-testid={`${local.idPrefix}-panel-${tab.id}`}
						role={hasStrip() ? "tabpanel" : undefined}
						aria-labelledby={
							hasStrip() ? `${local.idPrefix}-tab-${tab.id}` : undefined
						}
						hidden={activeId() !== tab.id}
						class={joinClasses("tc-tabs-panel", local.panelClass)}
					>
						{local.panels[tab.id]()}
					</div>
				)}
			</For>
		</>
	);
}
