import { describe, expect, it } from "vitest";
import { resolveCardClassName } from "./card";

describe("resolveCardClassName", () => {
	it("keeps an undecorated card at base + caller class (the PWA's surfaces)", () => {
		expect(resolveCardClassName({})).toBe("tc-card");
		expect(resolveCardClassName({ class: "app-card" })).toBe(
			"tc-card app-card",
		);
	});

	it("adds only the box for a size without the stack", () => {
		expect(resolveCardClassName({ size: "compact", class: "app-card" })).toBe(
			"tc-card tc-card--compact app-card",
		);
	});

	it("ignores the copy recipes without the stack", () => {
		expect(
			resolveCardClassName({
				heading: "native",
				paragraphs: "plain",
				subheadings: true,
			}),
		).toBe("tc-card");
	});

	it("joins box, stack, the derived panel heading and muted paragraphs, caller last", () => {
		expect(resolveCardClassName({ stacked: true, class: "app-card" })).toBe(
			"tc-card tc-card--stacked tc-card--heading-panel tc-card--paragraphs-muted app-card",
		);
	});

	it("emits no class for a native heading or plain paragraphs", () => {
		expect(
			resolveCardClassName({
				stacked: true,
				heading: "native",
				paragraphs: "plain",
			}),
		).toBe("tc-card tc-card--stacked");
	});

	it("mixes the treatments per screen", () => {
		// connected-devices: UA titles, own inks, zeroed sub-headings
		expect(
			resolveCardClassName({
				stacked: true,
				heading: "native",
				paragraphs: "plain",
				subheadings: true,
			}),
		).toBe("tc-card tc-card--stacked tc-card--subheadings");
		// TagRules: the default copy plus zeroed sub-headings
		expect(resolveCardClassName({ stacked: true, subheadings: true })).toBe(
			"tc-card tc-card--stacked tc-card--heading-panel tc-card--paragraphs-muted tc-card--subheadings",
		);
	});

	it("keeps the compact box alongside the stack", () => {
		expect(resolveCardClassName({ size: "compact", stacked: true })).toBe(
			"tc-card tc-card--compact tc-card--stacked tc-card--heading-panel tc-card--paragraphs-muted",
		);
	});
});
