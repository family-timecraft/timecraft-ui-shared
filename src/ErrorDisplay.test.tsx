import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import { FieldError, FormError } from "./ErrorDisplay";
import { mount } from "./testUtils";

describe("FieldError", () => {
	it("renders a span with role=alert, the tc- base class, caller class last", () => {
		const { q, cleanup } = mount(() => (
			<FieldError data-testid="manual-otp-error" class="caller-tone">
				Enter the 8-character pairing code.
			</FieldError>
		));
		const el = q('[data-testid="manual-otp-error"]');
		// a <span>: the embedded variant sits inside a wrapping <label>
		expect(el?.tagName).toBe("SPAN");
		expect(el?.getAttribute("role")).toBe("alert");
		expect(el?.getAttribute("class")).toBe("tc-field-error caller-tone");
		expect(el?.textContent).toBe("Enter the 8-character pairing code.");
		cleanup();
	});

	it("forwards the id the control's aria-describedby points at", () => {
		const { q, cleanup } = mount(() => (
			<FieldError id="otp-error" data-testid="field-err">
				Nope
			</FieldError>
		));
		expect(q('[data-testid="field-err"]')?.getAttribute("id")).toBe(
			"otp-error",
		);
		cleanup();
	});

	it("lets an explicit role win over the alert default", () => {
		const { q, cleanup } = mount(() => (
			<FieldError data-testid="quiet" role="status">
				Quiet
			</FieldError>
		));
		expect(q('[data-testid="quiet"]')?.getAttribute("role")).toBe("status");
		cleanup();
	});

	it("re-renders its message reactively", () => {
		const [message, setMessage] = createSignal("first");
		const { q, cleanup } = mount(() => (
			<FieldError data-testid="err">{message()}</FieldError>
		));
		const el = q('[data-testid="err"]');
		expect(el?.textContent).toBe("first");
		setMessage("second");
		expect(el?.textContent).toBe("second");
		cleanup();
	});
});

describe("FormError", () => {
	it("renders a paragraph beneath the form with the tc- class and role=alert", () => {
		const { q, cleanup } = mount(() => (
			<FormError data-testid="pairing-error">
				Fill in server, family ID, and code.
			</FormError>
		));
		const el = q('[data-testid="pairing-error"]');
		expect(el?.tagName).toBe("P");
		expect(el?.getAttribute("role")).toBe("alert");
		expect(el?.getAttribute("class")).toBe("tc-form-error");
		expect(el?.textContent).toBe("Fill in server, family ID, and code.");
		cleanup();
	});

	it("joins a caller class after its own and keeps the explicit role rule", () => {
		const { q, cleanup } = mount(() => (
			<FormError data-testid="err" class="caller-tone" role="status">
				General failure
			</FormError>
		));
		const el = q('[data-testid="err"]');
		expect(el?.getAttribute("class")).toBe("tc-form-error caller-tone");
		expect(el?.getAttribute("role")).toBe("status");
		cleanup();
	});
});
