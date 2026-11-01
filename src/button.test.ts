import { describe, expect, it } from "vitest";
import { resolveButtonAttributes, resolveButtonChildren } from "./button";

describe("resolveButtonAttributes", () => {
	it("defaults type to button (the native default would submit forms)", () => {
		expect(resolveButtonAttributes({}).type).toBe("button");
		expect(resolveButtonAttributes({ type: undefined }).type).toBe("button");
	});

	it("keeps an explicit submit/reset", () => {
		expect(resolveButtonAttributes({ type: "submit" }).type).toBe("submit");
		expect(resolveButtonAttributes({ type: "reset" }).type).toBe("reset");
	});

	it("disables while busy even with no caller condition", () => {
		expect(resolveButtonAttributes({ busy: true }).disabled).toBe(true);
		// idle with no caller condition renders no `disabled` attribute at all
		expect(resolveButtonAttributes({ busy: false }).disabled).toBeUndefined();
	});

	it("merges busy with the caller's condition instead of replacing it", () => {
		// busy-only
		expect(
			resolveButtonAttributes({ busy: true, disabled: false }).disabled,
		).toBe(true);
		// caller-only (validation/lockout gates stay disabled when idle)
		expect(
			resolveButtonAttributes({ busy: false, disabled: true }).disabled,
		).toBe(true);
		expect(resolveButtonAttributes({ disabled: true }).disabled).toBe(true);
		// both reasons survive
		expect(
			resolveButtonAttributes({ busy: true, disabled: true }).disabled,
		).toBe(true);
		expect(
			resolveButtonAttributes({ busy: false, disabled: false }).disabled,
		).toBe(false);
	});

	it("leaves disabled undefined when neither gate applies", () => {
		expect(resolveButtonAttributes({}).disabled).toBeUndefined();
	});
});

describe("resolveButtonChildren", () => {
	it("swaps to busyLabel only while busy", () => {
		expect(
			resolveButtonChildren({
				busy: true,
				busyLabel: "Syncing…",
				children: "Refresh",
			}),
		).toBe("Syncing…");
		expect(
			resolveButtonChildren({
				busy: false,
				busyLabel: "Syncing…",
				children: "Refresh",
			}),
		).toBe("Refresh");
	});

	it("keeps children when no busyLabel is supplied, busy or not", () => {
		expect(resolveButtonChildren({ busy: true, children: "Refresh" })).toBe(
			"Refresh",
		);
		expect(resolveButtonChildren({ children: "Refresh" })).toBe("Refresh");
	});

	it("passes through absent children", () => {
		expect(resolveButtonChildren({})).toBeUndefined();
	});
});
