import { describe, expect, it } from "vitest";
import { CheckboxField, SelectField, TextField } from "./Field";
import { mount } from "./testUtils";

describe("TextField", () => {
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
				value="all"
				onChange={() => {}}
			>
				<option value="all">All</option>
				<option value="with">With rules</option>
			</SelectField>
		));
		const select = q('[data-testid="tag-filter-rules"]');
		const typed = select as HTMLSelectElement | null;
		expect(typed?.tagName).toBe("SELECT");
		expect(typed?.value).toBe("all");
		expect(typed?.querySelectorAll("option")).toHaveLength(2);
		const label = typed?.parentElement;
		expect(label?.tagName).toBe("LABEL");
		expect(label?.textContent?.startsWith("Rules:")).toBe(true);
		// the label text lives outside the control — options are its content
		expect(typed?.textContent).not.toContain("Rules:");
		cleanup();
	});
});
