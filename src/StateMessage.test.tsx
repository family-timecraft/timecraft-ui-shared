import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import {
	EmptyState,
	ErrorMessage,
	LoadingState,
	NoticeMessage,
} from "./StateMessage";
import { mount } from "./testUtils";

describe("ErrorMessage", () => {
	it("supplies role=alert by default (the audit's normalization)", () => {
		const { q, cleanup } = mount(() => (
			<ErrorMessage data-testid="devices-error">Boom</ErrorMessage>
		));
		const el = q('[data-testid="devices-error"]');
		expect(el?.tagName).toBe("P");
		expect(el?.getAttribute("role")).toBe("alert");
		expect(el?.textContent).toBe("Boom");
		cleanup();
	});

	it("lets an explicit role win over the default", () => {
		const { q, cleanup } = mount(() => (
			<ErrorMessage data-testid="err" role="status">
				Quiet
			</ErrorMessage>
		));
		expect(q('[data-testid="err"]')?.getAttribute("role")).toBe("status");
		cleanup();
	});

	it("forwards class and re-renders its children reactively", () => {
		const [message, setMessage] = createSignal("first");
		const { q, cleanup } = mount(() => (
			<ErrorMessage data-testid="err" class="styles-error">
				{message()}
			</ErrorMessage>
		));
		const el = q('[data-testid="err"]');
		expect(el?.getAttribute("class")).toBe("styles-error");
		expect(el?.textContent).toBe("first");
		setMessage("second");
		expect(el?.textContent).toBe("second");
		cleanup();
	});
});

describe("NoticeMessage / EmptyState / LoadingState", () => {
	it("ship no role of their own — the DOM stays exactly as the apps had it", () => {
		const { q, cleanup } = mount(() => (
			<>
				<NoticeMessage data-testid="n">Thanks</NoticeMessage>
				<EmptyState data-testid="e">Nothing yet</EmptyState>
				<LoadingState data-testid="l">Loading…</LoadingState>
			</>
		));
		for (const id of ["n", "e", "l"]) {
			expect(q(`[data-testid="${id}"]`)?.tagName).toBe("P");
			expect(q(`[data-testid="${id}"]`)?.getAttribute("role")).toBeNull();
		}
		cleanup();
	});

	it("keeps an explicit role the caller already used", () => {
		const { q, cleanup } = mount(() => (
			<LoadingState data-testid="l" role="status">
				Loading grouped focus usage…
			</LoadingState>
		));
		expect(q('[data-testid="l"]')?.getAttribute("role")).toBe("status");
		cleanup();
	});
});
