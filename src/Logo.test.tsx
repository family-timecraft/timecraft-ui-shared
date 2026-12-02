import { describe, expect, it } from "vitest";
import { Logo } from "./Logo";
import { mount } from "./testUtils";

describe("Logo", () => {
	it("renders the mark before the product name, decorative to readers", () => {
		const { q, cleanup } = mount(() => <Logo src="/mark.png" />);
		const root = q(".tc-logo");
		expect(root?.tagName).toBe("H1");
		const mark = q<HTMLImageElement>(".tc-logo__mark");
		expect(mark?.tagName).toBe("IMG");
		expect(mark?.getAttribute("src")).toBe("/mark.png");
		// Empty alt: the wordmark beside it is the accessible name.
		expect(mark?.getAttribute("alt")).toBe("");
		expect(mark?.getAttribute("width")).toBe("64");
		expect(root?.firstElementChild).toBe(mark);
		expect(root?.textContent).toBe("TimeCraft");
		cleanup();
	});

	it("renders as the caller's element, carrying its class and testid", () => {
		const { q, cleanup } = mount(() => (
			<Logo as="span" class="title" data-testid="brand" src="/mark.png" />
		));
		const root = q('[data-testid="brand"]');
		expect(root?.tagName).toBe("SPAN");
		// Package base first, caller class last — the apps' merge order.
		expect(root?.getAttribute("class")).toBe("tc-logo title");
		cleanup();
	});

	it("sizes the mark from the caller's width and height", () => {
		const { q, cleanup } = mount(() => (
			<Logo src="/mark.png" width={50} height={50} />
		));
		const mark = q<HTMLImageElement>(".tc-logo__mark");
		expect(mark?.getAttribute("width")).toBe("50");
		expect(mark?.getAttribute("height")).toBe("50");
		cleanup();
	});

	it("lets the caller's wordmark replace the default product name", () => {
		const { q, cleanup } = mount(() => (
			<Logo src="/mark.png">
				Time<span>Craft</span>
			</Logo>
		));
		const root = q(".tc-logo");
		// The wordmark is one flex item: mark, then the whole word.
		const mark = q(".tc-logo__mark");
		expect(root?.textContent).toBe("TimeCraft");
		expect(mark?.nextElementSibling?.getAttribute("class")).toContain(
			"tc-logo__word",
		);
		expect(q(".tc-logo__word")?.querySelectorAll("span")).toHaveLength(1);
		cleanup();
	});
});
