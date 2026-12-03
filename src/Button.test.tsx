import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { mount } from "./testUtils";

describe("Button", () => {
	it("renders a plain button carrying the caller's testid and class", () => {
		const { q, cleanup } = mount(() => (
			<Button data-testid="relay-connect" class="primary">
				Connect
			</Button>
		));
		expect(q<HTMLButtonElement>("button")?.tagName).toBe("BUTTON");
		expect(q<HTMLButtonElement>("button")?.getAttribute("data-testid")).toBe(
			"relay-connect",
		);
		expect(q<HTMLButtonElement>("button")?.getAttribute("class")).toBe(
			"primary",
		);
		expect(q<HTMLButtonElement>("button")?.textContent).toBe("Connect");
		cleanup();
	});

	it("renders no package class until a variant or size is set", () => {
		const { q, cleanup } = mount(() => <Button>Plain</Button>);
		expect(q<HTMLButtonElement>("button")?.hasAttribute("class")).toBe(false);
		cleanup();
	});

	it("joins its variant classes with the caller's class last", () => {
		const { q, cleanup } = mount(() => (
			<Button variant="primary" size="sm" class="cta">
				Save
			</Button>
		));
		expect(q<HTMLButtonElement>("button")?.getAttribute("class")).toBe(
			"tc-btn tc-btn--primary tc-btn--sm cta",
		);
		cleanup();
	});

	it("defaults type to button and lets an explicit one win", () => {
		const first = mount(() => <Button>Plain</Button>);
		expect(first.q<HTMLButtonElement>("button")?.getAttribute("type")).toBe(
			"button",
		);
		first.cleanup();

		const second = mount(() => <Button type="submit">Save</Button>);
		expect(second.q<HTMLButtonElement>("button")?.getAttribute("type")).toBe(
			"submit",
		);
		second.cleanup();
	});

	it("disables while busy, merged with the caller's own disabled", () => {
		const { q, cleanup } = mount(() => (
			<Button busy disabled={false}>
				Save
			</Button>
		));
		expect(q<HTMLButtonElement>("button")?.disabled).toBe(true);
		cleanup();
	});

	it("swaps to busyLabel while busy and restores children after", () => {
		const [busy, setBusy] = createSignal(false);
		const { q, cleanup } = mount(() => (
			<Button busy={busy()} busyLabel="Syncing…">
				Refresh
			</Button>
		));
		expect(q<HTMLButtonElement>("button")?.textContent).toBe("Refresh");
		setBusy(true);
		expect(q<HTMLButtonElement>("button")?.textContent).toBe("Syncing…");
		setBusy(false);
		expect(q<HTMLButtonElement>("button")?.textContent).toBe("Refresh");
		cleanup();
	});

	it("tracks a busy signal in both directions (regression: derived state must not freeze)", () => {
		// The original implementation resolved `disabled` once in the
		// component body — Solid runs that untracked, so the gate never
		// updated. This is the assertion that would have caught it.
		const [busy, setBusy] = createSignal(false);
		const { q, cleanup } = mount(() => <Button busy={busy()}>Go</Button>);
		expect(q<HTMLButtonElement>("button")?.disabled).toBe(false);
		setBusy(true);
		expect(q<HTMLButtonElement>("button")?.disabled).toBe(true);
		setBusy(false);
		expect(q<HTMLButtonElement>("button")?.disabled).toBe(false);
		cleanup();
	});

	it("forwards clicks and stops when disabled", () => {
		let clicks = 0;
		const { q, cleanup } = mount(() => (
			<Button busy onClick={() => (clicks += 1)}>
				Nope
			</Button>
		));
		q<HTMLButtonElement>("button")?.dispatchEvent(
			new MouseEvent("click", { bubbles: true }),
		);
		expect(clicks).toBe(0);
		cleanup();
	});
});
