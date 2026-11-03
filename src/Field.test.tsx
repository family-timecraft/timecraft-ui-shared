import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import {
	CheckboxField,
	FIELD_INPUT_CLASS,
	SelectField,
	TextField,
} from "./Field";
import { mount } from "./testUtils";

describe("TextField", () => {
	it("carries the shared field-chrome class through inputClass", () => {
		const { q, cleanup } = mount(() => (
			<TextField
				inputClass={FIELD_INPUT_CLASS}
				data-testid="shared-chrome"
				value=""
				onInput={() => {}}
			>
				Name
			</TextField>
		));
		expect(q('[data-testid="shared-chrome"]')?.getAttribute("class")).toBe(
			FIELD_INPUT_CLASS,
		);
		cleanup();
	});

	it("wraps the control in a label, text first, control last", () => {
		const { q, cleanup } = mount(() => (
			<TextField
				type="date"
				inputClass="textInput"
				data-testid="todos-date"
				value="2026-10-14"
				onInput={() => {}}
			>
				Date{" "}
			</TextField>
		));
		const input = q('[data-testid="todos-date"]');
		const typed = input as HTMLInputElement | null;
		expect(typed?.tagName).toBe("INPUT");
		expect(typed?.type).toBe("date");
		expect(typed?.value).toBe("2026-10-14");
		expect(typed?.getAttribute("class")).toBe("textInput");
		const label = typed?.parentElement;
		expect(label?.tagName).toBe("LABEL");
		expect(label?.textContent?.startsWith("Date")).toBe(true);
		expect(label?.lastChild).toBe(typed);
		cleanup();
	});

	it("keeps the controlled loop caller-owned (value + onInput reach the input)", () => {
		let seen = "";
		const { q, cleanup } = mount(() => (
			<TextField
				data-testid="field"
				value="x"
				onInput={(event) => (seen = event.currentTarget.value)}
			>
				Name
			</TextField>
		));
		const input = q('[data-testid="field"]') as HTMLInputElement;
		input.value = "typed";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		expect(seen).toBe("typed");
		cleanup();
	});
});

describe("CheckboxField", () => {
	it("supplies type=checkbox with the caption following the control", () => {
		const { q, cleanup } = mount(() => (
			<CheckboxField
				class="checkboxLabel"
				data-testid="todos-edit-day-0"
				checked
				onChange={() => {}}
			>
				Mon
			</CheckboxField>
		));
		const input = q('[data-testid="todos-edit-day-0"]');
		const typed = input as HTMLInputElement | null;
		expect(typed?.getAttribute("type")).toBe("checkbox");
		expect(typed?.checked).toBe(true);
		const label = typed?.parentElement;
		expect(label?.tagName).toBe("LABEL");
		expect(label?.getAttribute("class")).toBe("checkboxLabel");
		expect(label?.firstChild).toBe(typed);
		expect(label?.textContent).toBe("Mon");
		cleanup();
	});
});

describe("SelectField", () => {
	it("puts the label text before the select and the options inside it", () => {
		const { q, cleanup } = mount(() => (
			<SelectField
				label="Rules:"
				data-testid="tag-filter-rules"
				value="with"
				onChange={() => {}}
			>
				<option value="all">All</option>
				<option value="with">With rules</option>
			</SelectField>
		));
		const select = q('[data-testid="tag-filter-rules"]');
		const typed = select as HTMLSelectElement | null;
		expect(typed?.tagName).toBe("SELECT");
		// "with" is the *second* option — a value that only matches once the
		// options exist, so this fails if `value` were applied before them.
		expect(typed?.value).toBe("with");
		expect(typed?.querySelectorAll("option")).toHaveLength(2);
		const label = typed?.parentElement;
		expect(label?.tagName).toBe("LABEL");
		expect(label?.textContent?.startsWith("Rules:")).toBe(true);
		// the label text lives outside the control — options are its content
		expect(typed?.textContent).not.toContain("Rules:");
		cleanup();
	});

	it("follows a changing value (controlled the same way the apps drive it)", () => {
		const [value, setValue] = createSignal("without");
		const { q, cleanup } = mount(() => (
			<SelectField
				label="Limits:"
				data-testid="tag-filter-limits"
				value={value()}
				onChange={() => {}}
			>
				<option value="all">All</option>
				<option value="with">With limits</option>
				<option value="without">Without limits</option>
			</SelectField>
		));
		const select = q('[data-testid="tag-filter-limits"]') as HTMLSelectElement;
		expect(select.value).toBe("without");
		setValue("with");
		expect(select.value).toBe("with");
		cleanup();
	});

	it("renders the bare control when there is no label to wrap", () => {
		const { q, cleanup } = mount(() => (
			<SelectField
				data-testid="redeem-goal"
				aria-label="Redeem toward"
				value="with"
				onChange={() => {}}
			>
				<option value="all">All</option>
				<option value="with">Goal</option>
			</SelectField>
		));
		const select = q('[data-testid="redeem-goal"]');
		// no empty <label> element is invented around a labelled-by-aria control
		expect(select?.parentElement?.tagName).not.toBe("LABEL");
		expect(select?.getAttribute("aria-label")).toBe("Redeem toward");
		expect((select as HTMLSelectElement | null)?.value).toBe("with");
		cleanup();
	});
});
