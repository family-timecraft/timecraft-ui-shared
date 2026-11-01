import { describe, expect, it } from "vitest";
import { joinClasses } from "./className";

describe("joinClasses", () => {
	it("joins present fragments in order", () => {
		expect(joinClasses("tc-card", "tc-card--compact", "todos-card")).toBe(
			"tc-card tc-card--compact todos-card",
		);
	});

	it("drops undefined and empty fragments", () => {
		expect(joinClasses("tc-card", undefined, "", "panel")).toBe(
			"tc-card panel",
		);
	});

	it("returns an empty string when nothing is provided", () => {
		expect(joinClasses()).toBe("");
		expect(joinClasses(undefined, undefined)).toBe("");
	});
});
