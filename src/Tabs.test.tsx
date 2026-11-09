import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import type { TabDefinition } from "./TabBar";
import { Tabs, type TabsProps } from "./Tabs";
import { mount } from "./testUtils";

type TestId = "one" | "two" | "three";

const TABS: TabDefinition<TestId>[] = [
	{ id: "one", label: "One", testid: "tab-one" },
	{ id: "two", label: "Two", testid: "tab-two" },
];

function panels(): TabsProps<TestId>["panels"] {
	return {
		one: () => <p data-testid="panel-content-one">first</p>,
		two: () => <p data-testid="panel-content-two">second</p>,
		three: () => <p data-testid="panel-content-three">third</p>,
	};
}

/** Mount Tabs driven by a signal, with the default two tabs. */
function mountTabs(
	overrides: Partial<TabsProps<TestId>> = {},
	initialActive: TestId = "one",
) {
	const [active, setActive] = createSignal<TestId>(initialActive);
	const seen: TestId[] = [];
	const { q, cleanup } = mount(() => (
		<Tabs
			idPrefix="t"
			tabs={TABS}
			active={active()}
			onSelect={(id) => {
				seen.push(id);
				setActive(id);
			}}
			panels={panels()}
			{...overrides}
		/>
	));
	return { q, cleanup, active, setActive, seen };
}

function pressKey(element: Element | null, key: string): KeyboardEvent {
	if (!element) throw new Error("expected element to exist");
	const event = new KeyboardEvent("keydown", {
		key,
		bubbles: true,
		cancelable: true,
	});
	element.dispatchEvent(event);
	return event;
}

function click(element: Element | null): void {
	if (!element) throw new Error("expected element to exist");
	element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

describe("Tabs", () => {
	it("renders a tablist whose tabs and panels are wired by idPrefix", () => {
		const { q, cleanup } = mountTabs();
		const list = q('[role="tablist"]');
		expect(list?.getAttribute("aria-orientation")).toBe("horizontal");
		const items = list?.querySelectorAll('[role="tab"]');
		expect(items).toHaveLength(2);
		// ids, testids, selection and the aria-controls/labelledby pair
		expect(items?.[0].id).toBe("t-tab-one");
		expect(items?.[0].getAttribute("data-testid")).toBe("tab-one");
		expect(items?.[0].getAttribute("aria-selected")).toBe("true");
		expect(items?.[0].getAttribute("aria-controls")).toBe("t-panel-one");
		expect(items?.[0].getAttribute("tabindex")).toBe("0");
		expect(items?.[1].id).toBe("t-tab-two");
		expect(items?.[1].getAttribute("aria-selected")).toBe("false");
		expect(items?.[1].getAttribute("tabindex")).toBe("-1");
		const panelsEl = q('[data-testid="t-panel-one"]');
		expect(panelsEl?.id).toBe("t-panel-one");
		expect(panelsEl?.getAttribute("role")).toBe("tabpanel");
		expect(panelsEl?.getAttribute("aria-labelledby")).toBe("t-tab-one");
		expect(panelsEl?.hasAttribute("hidden")).toBe(false);
		expect(q('[data-testid="t-panel-two"]')?.hasAttribute("hidden")).toBe(true);
		// inactive panel content stays mounted — the apps' tests query it
		expect(q('[data-testid="panel-content-two"]')).not.toBeNull();
		cleanup();
	});

	it("moves the selection on click and flips the panels' hidden state", () => {
		const { q, cleanup, seen, active } = mountTabs();
		click(q('[data-testid="tab-two"]'));
		expect(seen).toEqual(["two"]);
		expect(active()).toBe("two");
		expect(q('[data-testid="tab-two"]')?.getAttribute("aria-selected")).toBe(
			"true",
		);
		expect(q('[data-testid="tab-one"]')?.getAttribute("aria-selected")).toBe(
			"false",
		);
		expect(q('[data-testid="t-panel-one"]')?.hasAttribute("hidden")).toBe(true);
		expect(q('[data-testid="t-panel-two"]')?.hasAttribute("hidden")).toBe(
			false,
		);
		cleanup();
	});

	it("wraps with Arrow keys, honours Home/End and moves focus", () => {
		const { q, cleanup, active } = mountTabs();
		const one = q('[data-testid="tab-one"]');
		const two = q('[data-testid="tab-two"]');

		pressKey(one, "ArrowRight");
		expect(active()).toBe("two");
		expect(document.activeElement).toBe(two);

		// wraps forward past the end
		pressKey(two, "ArrowRight");
		expect(active()).toBe("one");
		expect(document.activeElement).toBe(one);

		pressKey(one, "ArrowLeft");
		expect(active()).toBe("two");
		expect(document.activeElement).toBe(two);

		pressKey(two, "End");
		expect(active()).toBe("two");
		pressKey(two, "Home");
		expect(active()).toBe("one");
		expect(document.activeElement).toBe(one);

		// unhandled keys neither switch nor preventDefault
		const passive = pressKey(one, "a");
		expect(active()).toBe("one");
		expect(passive.defaultPrevented).toBe(false);
		cleanup();
	});

	it("prevents default only for the keys it handles", () => {
		const { q, cleanup } = mountTabs();
		expect(
			pressKey(q('[data-testid="tab-one"]'), "ArrowRight").defaultPrevented,
		).toBe(true);
		expect(
			pressKey(q('[data-testid="tab-one"]'), "Home").defaultPrevented,
		).toBe(true);
		cleanup();
	});

	it("renders no tablist for a single tab — panels as plain containers", () => {
		const { q, cleanup } = mountTabs({ tabs: [TABS[0]] });
		expect(q('[role="tablist"]')).toBeNull();
		expect(q('[role="tab"]')).toBeNull();
		expect(q('[data-testid="t-panel-one"]')?.getAttribute("role")).toBeNull();
		expect(
			q('[data-testid="t-panel-one"]')?.getAttribute("aria-labelledby"),
		).toBeNull();
		expect(q('[data-testid="t-panel-one"]')?.hasAttribute("hidden")).toBe(
			false,
		);
		expect(q('[data-testid="panel-content-one"]')).not.toBeNull();
		cleanup();
	});

	it("never calls a panel whose tab is not in tabs", () => {
		const called: TestId[] = [];
		const { q, cleanup } = mountTabs({
			tabs: [TABS[0]],
			panels: {
				one: () => {
					called.push("one");
					return <p data-testid="panel-content-one">first</p>;
				},
				two: () => {
					called.push("two");
					return <p data-testid="panel-content-two">second</p>;
				},
				three: () => {
					called.push("three");
					return <p data-testid="panel-content-three">third</p>;
				},
			},
		});
		expect(called).toEqual(["one"]);
		expect(q('[data-testid="panel-content-two"]')).toBeNull();
		cleanup();
	});

	it("falls back to the first tab when active names a tab that is gone", () => {
		// the admin-mode flip: active stays "two" while tabs shrink to one
		const { q, cleanup } = mountTabs({ tabs: [TABS[0]] }, "two");
		expect(q('[data-testid="t-panel-one"]')?.hasAttribute("hidden")).toBe(
			false,
		);
		expect(q('[data-testid="panel-content-one"]')).not.toBeNull();
		cleanup();
	});

	it("selects the first tab when active is absent and the strip is present", () => {
		const { q, cleanup } = mountTabs({ tabs: [TABS[0], TABS[1]] }, "three");
		// "three" is not in tabs — first tab wins, no panel is stuck hidden
		expect(q('[data-testid="tab-one"]')?.getAttribute("aria-selected")).toBe(
			"true",
		);
		expect(q('[data-testid="t-panel-one"]')?.hasAttribute("hidden")).toBe(
			false,
		);
		expect(q('[data-testid="t-panel-two"]')?.hasAttribute("hidden")).toBe(true);
		cleanup();
	});

	it("follows a changing active without remounting the strip", () => {
		const { q, cleanup, setActive } = mountTabs();
		const two = q('[data-testid="tab-two"]');
		setActive("two");
		expect(q('[data-testid="tab-two"]')).toBe(two);
		expect(two?.getAttribute("aria-selected")).toBe("true");
		expect(q('[data-testid="tab-one"]')?.getAttribute("aria-selected")).toBe(
			"false",
		);
		cleanup();
	});

	it("applies class, itemClass, activeClass and panelClass", () => {
		const { q, cleanup } = mountTabs({
			class: "strip",
			itemClass: "tab",
			activeClass: "picked",
			panelClass: "panel",
		});
		expect(q('[role="tablist"]')?.getAttribute("class")).toBe("tc-tabs strip");
		const items = q('[role="tablist"]')?.querySelectorAll('[role="tab"]');
		expect(items?.[0].getAttribute("class")).toBe(
			"tc-tabs-tab tc-tabs-tab--active tab picked",
		);
		expect(items?.[1].getAttribute("class")).toBe("tc-tabs-tab tab");
		expect(q('[data-testid="t-panel-one"]')?.getAttribute("class")).toBe(
			"tc-tabs-panel panel",
		);
		cleanup();
	});

	it("forwards rest attributes to the strip", () => {
		const { q, cleanup } = mount(() => (
			<Tabs
				idPrefix="t"
				tabs={TABS}
				active="one"
				onSelect={() => {}}
				panels={panels()}
				aria-label="Demo views"
				data-testid="strip"
			/>
		));
		const list = q('[data-testid="strip"]');
		expect(list).not.toBeNull();
		expect(list?.getAttribute("aria-label")).toBe("Demo views");
		cleanup();
	});
});
