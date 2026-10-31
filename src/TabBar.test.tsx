import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import { TabBar, type TabDefinition } from "./TabBar";
import { mount } from "./testUtils";

const TABS: TabDefinition<"dashboard" | "todos">[] = [
	{ id: "dashboard", label: "Dashboard", testid: "tab-dashboard" },
	{ id: "todos", label: "Todos", testid: "tab-todos" },
];

describe("TabBar", () => {
	it("renders a tablist of role=tab items with aria-selected", () => {
		const { q, cleanup } = mount(() => (
			<TabBar tabs={TABS} active="todos" onSelect={() => {}} />
		));
		const list = q('[role="tablist"]');
		expect(list?.tagName).toBe("DIV");
		const items = list?.querySelectorAll('[role="tab"]');
		expect(items).toHaveLength(2);
		expect(items?.[0]?.getAttribute("aria-selected")).toBe("false");
		expect(items?.[0]?.getAttribute("data-testid")).toBe("tab-dashboard");
		expect(items?.[0]?.textContent).toBe("Dashboard");
		expect(items?.[1]?.getAttribute("aria-selected")).toBe("true");
		expect(items?.[1]?.textContent).toBe("Todos");
		cleanup();
	});

	it("renders as the caller's element, carrying its class and aria-label", () => {
		const { q, cleanup } = mount(() => (
			<TabBar
				as="nav"
				class="tabs"
				aria-label="Views"
				tabs={TABS}
				active="dashboard"
				onSelect={() => {}}
			/>
		));
		const list = q('[role="tablist"]');
		expect(list?.tagName).toBe("NAV");
		expect(list?.getAttribute("class")).toBe("tabs");
		expect(list?.getAttribute("aria-label")).toBe("Views");
		cleanup();
	});

	it("applies itemClass everywhere and activeClass only to the selection", () => {
		const { q, cleanup } = mount(() => (
			<TabBar
				tabs={TABS}
				active="todos"
				onSelect={() => {}}
				itemClass="tabButton"
				activeClass="tabActive"
			/>
		));
		const items = q('[role="tablist"]')?.querySelectorAll('[role="tab"]');
		expect(items?.[0]?.getAttribute("class")).toBe("tabButton");
		expect(items?.[1]?.getAttribute("class")).toBe("tabButton tabActive");
		cleanup();
	});

	it("reports the click through onSelect and follows a changing active", () => {
		const seen: string[] = [];
		const [active, setActive] = createSignal<"dashboard" | "todos">(
			"dashboard",
		);
		const { q, cleanup } = mount(() => (
			<TabBar
				tabs={TABS}
				active={active()}
				onSelect={(id) => {
					seen.push(id);
					setActive(id);
				}}
			/>
		));
		const todos = q('[data-testid="tab-todos"]');
		expect(todos?.getAttribute("aria-selected")).toBe("false");
		todos?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
		expect(seen).toEqual(["todos"]);
		// reactive: the selection moves without remounting the strip
		expect(q('[data-testid="tab-todos"]')?.getAttribute("aria-selected")).toBe(
			"true",
		);
		expect(
			q('[data-testid="tab-dashboard"]')?.getAttribute("aria-selected"),
		).toBe("false");
		cleanup();
	});
});
