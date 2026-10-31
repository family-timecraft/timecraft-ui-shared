import { describe, expect, it } from "vitest";
import { ActionsRow } from "./ActionsRow";
import { Card } from "./Card";
import { mount } from "./testUtils";

describe("Card", () => {
	it("renders a div carrying the base class, the caller's class and testid", () => {
		const { q, cleanup } = mount(() => (
			<Card class="app-card" data-testid="dashboard-card-today">
				<h2>Today</h2>
			</Card>
		));
		const card = q('[data-testid="dashboard-card-today"]');
		expect(card?.tagName).toBe("DIV");
		expect(card?.getAttribute("class")).toBe("tc-card app-card");
		expect(card?.querySelector("h2")?.textContent).toBe("Today");
		cleanup();
	});

	it("marks the compact variant", () => {
		const { q, cleanup } = mount(() => (
			<Card size="compact" class="app-card" data-testid="c">
				x
			</Card>
		));
		expect(q('[data-testid="c"]')?.getAttribute("class")).toBe(
			"tc-card tc-card--compact app-card",
		);
		cleanup();
	});

	it("renders as a section when the surface is one (the PWA's roots)", () => {
		const { q, cleanup } = mount(() => (
			<Card
				as="section"
				data-testid="parent-view"
				aria-label="Parent dashboard"
			>
				x
			</Card>
		));
		const surface = q('[data-testid="parent-view"]');
		expect(surface?.tagName).toBe("SECTION");
		expect(surface?.getAttribute("aria-label")).toBe("Parent dashboard");
		cleanup();
	});
});

describe("ActionsRow", () => {
	it("renders a div carrying the caller's class and its children", () => {
		const { q, cleanup } = mount(() => (
			<ActionsRow class="actionsRow" data-testid="tag-filters">
				<button type="button">One</button>
				<button type="button">Two</button>
			</ActionsRow>
		));
		const row = q('[data-testid="tag-filters"]');
		expect(row?.tagName).toBe("DIV");
		expect(row?.getAttribute("class")).toBe("tc-actions-row actionsRow");
		expect(row?.querySelectorAll("button")).toHaveLength(2);
		cleanup();
	});
});
