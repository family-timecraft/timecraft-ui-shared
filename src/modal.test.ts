import { describe, expect, it } from "vitest";
import { isEscapeDismissal } from "./modal";

describe("isEscapeDismissal", () => {
	it("dismisses on Escape when dismissable", () => {
		expect(isEscapeDismissal("Escape", true)).toBe(true);
	});

	it("keeps Escape inert while the modal is frozen mid-action", () => {
		expect(isEscapeDismissal("Escape", false)).toBe(false);
	});

	it("ignores every other key", () => {
		expect(isEscapeDismissal("Enter", true)).toBe(false);
		expect(isEscapeDismissal("Escape ", true)).toBe(false);
	});

	it("treats an unspecified dismissable as dismissable", () => {
		expect(isEscapeDismissal("Escape")).toBe(true);
	});
});
