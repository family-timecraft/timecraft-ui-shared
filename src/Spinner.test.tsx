import { describe, expect, it } from "vitest";
import { Spinner } from "./Spinner";
import { mount } from "./testUtils";

describe("Spinner", () => {
	it("stays decorative by default — the message beside it carries the announcement", () => {
		const { q, cleanup } = mount(() => <Spinner data-testid="spin" />);
		const el = q('[data-testid="spin"]');
		expect(el?.tagName).toBe("SPAN");
		expect(el?.getAttribute("class")).toContain("tc-spinner");
		expect(el?.getAttribute("aria-hidden")).toBe("true");
		expect(el?.getAttribute("role")).toBeNull();
		cleanup();
	});

	it("becomes a status live region when it carries its own label", () => {
		const { q, cleanup } = mount(() => (
			<Spinner label="Loading details" data-testid="spin" />
		));
		const el = q('[data-testid="spin"]');
		expect(el?.getAttribute("role")).toBe("status");
		expect(el?.getAttribute("aria-label")).toBe("Loading details");
		expect(el?.getAttribute("aria-hidden")).toBeNull();
		cleanup();
	});

	it("keeps the package class when the caller adds its own", () => {
		const { q, cleanup } = mount(() => (
			<Spinner class="details-loading-ring" data-testid="spin" />
		));
		const classes = q('[data-testid="spin"]')?.getAttribute("class") ?? "";
		expect(classes).toContain("tc-spinner");
		expect(classes).toContain("details-loading-ring");
		cleanup();
	});

	it("lets explicit caller ARIA win over the defaults", () => {
		const { q, cleanup } = mount(() => (
			<Spinner aria-hidden={false} data-testid="spin" />
		));
		expect(q('[data-testid="spin"]')?.getAttribute("aria-hidden")).toBe(
			"false",
		);
		cleanup();
	});
});
