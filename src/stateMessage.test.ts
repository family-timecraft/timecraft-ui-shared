import { describe, expect, it } from "vitest";
import { resolveStateRole } from "./stateMessage";

describe("resolveStateRole", () => {
	it("uses the component default when the caller passes none", () => {
		// The audit's normalization: every error message ends up with alert.
		expect(resolveStateRole(undefined, "alert")).toBe("alert");
		expect(resolveStateRole(undefined, undefined)).toBeUndefined();
	});

	it("lets an explicit role win over the default", () => {
		expect(resolveStateRole("status", "alert")).toBe("status");
		expect(resolveStateRole("status", undefined)).toBe("status");
	});

	it("keeps an explicitly empty role instead of falling back", () => {
		expect(resolveStateRole("", "alert")).toBe("");
	});
});
