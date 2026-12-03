import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import {
	CheckboxField,
	RadioField,
	SelectField,
	TextArea,
	TextField,
} from "./Field";
import { mount } from "./testUtils";

describe("TextField", () => {
	it("renders the shared field box itself; inputClass only appends", () => {
		const { q, cleanup } = mount(() => (
			<TextField
				inputClass="caller-layout"
				data-testid="shared-chrome"
				value=""
				onInput={() => {}}
			>
				Name
			</TextField>
		));
		expect(q('[data-testid="shared-chrome"]')?.getAttribute("class")).toBe(
			"tc-field-input caller-layout",
		);
		cleanup();
	});

	it("needs no call-site class to carry the box", () => {
		const { q, cleanup } = mount(() => (
			<TextField data-testid="bare" value="" onInput={() => {}}>
				Name
			</TextField>
		));
		expect(q('[data-testid="bare"]')?.getAttribute("class")).toBe(
			"tc-field-input",
		);
		cleanup();
	});

	it("renders the control bare when there is no caption to wrap", () => {
		const { q, cleanup } = mount(() => (
			<TextField
				data-testid="todos-new-title"
				placeholder="Template title"
				value=""
				onInput={() => {}}
			/>
		));
		const input = q('[data-testid="todos-new-title"]');
		// no empty <label> around a caption-less field — same rule as SelectField
		expect(input?.parentElement?.tagName).not.toBe("LABEL");
		expect(input?.getAttribute("class")).toBe("tc-field-input");
		expect(input?.getAttribute("placeholder")).toBe("Template title");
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
		expect(typed?.getAttribute("class")).toBe("tc-field-input textInput");
		const label = typed?.parentElement;
		expect(label?.tagName).toBe("LABEL");
		expect(label?.textContent?.startsWith("Date")).toBe(true);
		// The reactive error slot after the control leaves an (empty, inert)
		// text anchor behind it, so "control last" reads on element children.
		expect(label?.lastElementChild).toBe(typed);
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

	it("keeps the wrapping label and forwards aria-label when there is no caption", () => {
		const { q, cleanup } = mount(() => (
			<CheckboxField
				data-testid="todo-active-t1"
				aria-label="Active: t1"
				checked
				onChange={() => {}}
			/>
		));
		const typed = q<HTMLInputElement>('[data-testid="todo-active-t1"]');
		expect(typed?.getAttribute("type")).toBe("checkbox");
		// the label is the control's usual element even with no caption text
		expect(typed?.parentElement?.tagName).toBe("LABEL");
		expect(typed?.parentElement?.textContent?.trim()).toBe("");
		// and the accessible name the call site supplies reaches the input
		expect(typed?.getAttribute("aria-label")).toBe("Active: t1");
		// no box, no invented class: the input keeps the cell's bare look
		expect(typed?.getAttribute("class")).toBeNull();
		cleanup();
	});
});

describe("RadioField", () => {
	it("supplies type=radio with the option caption following the control", () => {
		const { q, cleanup } = mount(() => (
			<RadioField
				name="rules-period"
				value="week"
				data-testid="rules-period-week"
				checked
				onChange={() => {}}
			>
				{" "}
				week
			</RadioField>
		));
		const typed = q<HTMLInputElement>('[data-testid="rules-period-week"]');
		expect(typed?.getAttribute("type")).toBe("radio");
		expect(typed?.name).toBe("rules-period");
		expect(typed?.value).toBe("week");
		expect(typed?.checked).toBe(true);
		const label = typed?.parentElement;
		expect(label?.tagName).toBe("LABEL");
		expect(label?.firstChild).toBe(typed);
		expect(label?.textContent).toBe(" week");
		// no shared field box: a radio is not a text input
		expect(typed?.getAttribute("class")).toBeNull();
		cleanup();
	});

	it("keeps class on the label and forwards the change event", () => {
		let seen: string | undefined;
		const { q, cleanup } = mount(() => (
			<RadioField
				class="periodOption"
				data-testid="rules-cleanup-period-today"
				value="today"
				checked={false}
				type="text"
				onChange={(event) => (seen = event.currentTarget.value)}
			>
				today
			</RadioField>
		));
		const typed = q<HTMLInputElement>(
			'[data-testid="rules-cleanup-period-today"]',
		);
		expect(typed?.parentElement?.getAttribute("class")).toBe("periodOption");
		// a call site's type cannot override the component's
		expect(typed?.getAttribute("type")).toBe("radio");
		typed?.click();
		expect(seen).toBe("today");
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

	it("renders the shared field box on the select itself", () => {
		const { q, cleanup } = mount(() => (
			<SelectField
				label="Rules:"
				data-testid="boxed-select"
				value="all"
				onChange={() => {}}
			>
				<option value="all">All</option>
			</SelectField>
		));
		expect(q('[data-testid="boxed-select"]')?.getAttribute("class")).toBe(
			"tc-field-input",
		);
		cleanup();
	});
});

describe("TextArea", () => {
	it("wraps the control in a label, text first, control last, with the box", () => {
		const { q, cleanup } = mount(() => (
			<TextArea
				data-testid="limits-config"
				rows={8}
				cols={60}
				value="{}"
				onInput={() => {}}
			>
				Config (JSON):
			</TextArea>
		));
		const area = q(
			'[data-testid="limits-config"]',
		) as HTMLTextAreaElement | null;
		expect(area?.tagName).toBe("TEXTAREA");
		expect(area?.getAttribute("rows")).toBe("8");
		expect(area?.getAttribute("cols")).toBe("60");
		expect(area?.value).toBe("{}");
		expect(area?.getAttribute("class")).toBe("tc-field-input");
		const label = area?.parentElement;
		expect(label?.tagName).toBe("LABEL");
		expect(label?.textContent?.startsWith("Config (JSON):")).toBe(true);
		// See the TextField case: the error slot's inert text anchor trails
		// the control, so the control is the last *element*.
		expect(label?.lastElementChild).toBe(area);
		cleanup();
	});

	it("appends a call-site class after the box", () => {
		const { q, cleanup } = mount(() => (
			<TextArea
				inputClass="caller-layout"
				data-testid="qr-paste"
				value=""
				onInput={() => {}}
			/>
		));
		expect(q('[data-testid="qr-paste"]')?.getAttribute("class")).toBe(
			"tc-field-input caller-layout",
		);
		cleanup();
	});

	it("keeps the controlled loop caller-owned (value + onInput reach the textarea)", () => {
		let seen = "";
		const { q, cleanup } = mount(() => (
			<TextArea
				data-testid="area"
				value="x"
				onInput={(event) => (seen = event.currentTarget.value)}
			/>
		));
		const area = q('[data-testid="area"]') as HTMLTextAreaElement;
		area.value = "typed";
		area.dispatchEvent(new Event("input", { bubbles: true }));
		expect(seen).toBe("typed");
		cleanup();
	});
});

describe("field errors (the `error` prop)", () => {
	it("renders a labelled control's error beneath it and wires the ARIA association", () => {
		const { q, cleanup } = mount(() => (
			<TextField
				data-testid="goal-name"
				value=""
				onInput={() => {}}
				error="Goal name is required."
			>
				Goal name
			</TextField>
		));
		const input = q<HTMLInputElement>('[data-testid="goal-name"]');
		expect(input?.getAttribute("aria-invalid")).toBe("true");
		const describedBy = input?.getAttribute("aria-describedby");
		expect(describedBy).toBeTruthy();
		const error = describedBy ? document.getElementById(describedBy) : null;
		expect(error).not.toBeNull();
		expect(error?.textContent).toBe("Goal name is required.");
		expect(error?.tagName).toBe("SPAN");
		expect(error?.getAttribute("role")).toBe("alert");
		expect(error?.getAttribute("data-testid")).toBe("goal-name-error");
		expect(error?.className).toBe("tc-field-error");
		// the label stays the root; the error sits inside it, after the control
		expect(input?.parentElement?.tagName).toBe("LABEL");
		expect(error?.parentElement?.tagName).toBe("LABEL");
		cleanup();
	});

	it("carries no error element and no ARIA attributes when clean", () => {
		const { q, cleanup } = mount(() => (
			<TextField data-testid="goal-name" value="" onInput={() => {}}>
				Goal name
			</TextField>
		));
		const input = q('[data-testid="goal-name"]');
		expect(input?.getAttribute("aria-invalid")).toBeNull();
		expect(input?.getAttribute("aria-describedby")).toBeNull();
		expect(q('[data-testid="goal-name-error"]')).toBeNull();
		cleanup();
	});

	it("keeps a caller's own aria-describedby while there is no error", () => {
		const { q, cleanup } = mount(() => (
			<TextField
				data-testid="hinted"
				value=""
				onInput={() => {}}
				aria-describedby="format-hint"
			>
				Amount
			</TextField>
		));
		expect(
			q('[data-testid="hinted"]')?.getAttribute("aria-describedby"),
		).toBe("format-hint");
		cleanup();
	});

	it("toggles the error element and its ARIA attributes together", () => {
		const [error, setError] = createSignal<string | null>(null);
		const { q, cleanup } = mount(() => (
			<TextField
				data-testid="f"
				value=""
				onInput={() => {}}
				error={error()}
			>
				Label
			</TextField>
		));
		expect(q('[data-testid="f-error"]')).toBeNull();

		setError("Required.");
		const input = q<HTMLInputElement>('[data-testid="f"]');
		expect(q('[data-testid="f-error"]')?.textContent).toBe("Required.");
		expect(input?.getAttribute("aria-invalid")).toBe("true");
		const describedBy = input?.getAttribute("aria-describedby");
		expect(document.getElementById(describedBy ?? "")?.textContent).toBe(
			"Required.",
		);

		setError(null);
		expect(q('[data-testid="f-error"]')).toBeNull();
		expect(q('[data-testid="f"]')?.getAttribute("aria-invalid")).toBeNull();
		expect(q('[data-testid="f"]')?.getAttribute("aria-describedby")).toBeNull();
		cleanup();
	});

	it("gives a caption-less control a host element for its error", () => {
		const { q, cleanup } = mount(() => (
			<TextField
				data-testid="todos-new-title"
				placeholder="Template title"
				value=""
				onInput={() => {}}
				error="Title is required."
			/>
		));
		const input = q<HTMLInputElement>('[data-testid="todos-new-title"]');
		expect(input?.parentElement?.tagName).toBe("DIV");
		expect(input?.parentElement?.getAttribute("class")).toBe("tc-field");
		expect(q('[data-testid="todos-new-title-error"]')?.textContent).toBe(
			"Title is required.",
		);
		expect(input?.getAttribute("aria-invalid")).toBe("true");
		cleanup();
	});

	it("drops the host element again when the bare control's error clears", () => {
		const [error, setError] = createSignal<string | null>(null);
		const { q, cleanup } = mount(() => (
			<TextField
				data-testid="bare"
				value=""
				onInput={() => {}}
				error={error()}
			/>
		));
		expect(
			q('[data-testid="bare"]')?.parentElement?.getAttribute("class"),
		).toBeNull();

		setError("Required.");
		expect(
			q('[data-testid="bare"]')?.parentElement?.getAttribute("class"),
		).toBe("tc-field");
		expect(q('[data-testid="bare-error"]')?.textContent).toBe("Required.");

		setError(null);
		expect(
			q('[data-testid="bare"]')?.parentElement?.getAttribute("class"),
		).toBeNull();
		expect(q('[data-testid="bare-error"]')).toBeNull();
		cleanup();
	});

	it("wires the same association on a labelled select", () => {
		const { q, cleanup } = mount(() => (
			<SelectField
				label="Unit"
				data-testid="goal-unit"
				value="coins"
				error="Pick a unit."
			>
				<option value="coins">coins</option>
			</SelectField>
		));
		const select = q<HTMLSelectElement>('[data-testid="goal-unit"]');
		expect(select?.tagName).toBe("SELECT");
		expect(select?.getAttribute("aria-invalid")).toBe("true");
		const describedBy = select?.getAttribute("aria-describedby") ?? "";
		expect(document.getElementById(describedBy)?.textContent).toBe(
			"Pick a unit.",
		);
		expect(q('[data-testid="goal-unit-error"]')?.tagName).toBe("SPAN");
		expect(select?.parentElement?.tagName).toBe("LABEL");
		cleanup();
	});

	it("wraps a bare select with its error", () => {
		const { q, cleanup } = mount(() => (
			<SelectField data-testid="unit" value="coins" error="Pick a unit.">
				<option value="coins">coins</option>
			</SelectField>
		));
		const select = q('[data-testid="unit"]');
		expect(select?.parentElement?.getAttribute("class")).toBe("tc-field");
		expect(q('[data-testid="unit-error"]')?.textContent).toBe("Pick a unit.");
		cleanup();
	});

	it("renders a textarea's error inside its label, after the control", () => {
		const { q, cleanup } = mount(() => (
			<TextArea data-testid="qr-paste" value="" error="Not a payload.">
				Or paste the QR text
			</TextArea>
		));
		const area = q<HTMLTextAreaElement>('[data-testid="qr-paste"]');
		expect(area?.getAttribute("aria-invalid")).toBe("true");
		const error = q('[data-testid="qr-paste-error"]');
		expect(error?.textContent).toBe("Not a payload.");
		expect(error?.parentElement?.tagName).toBe("LABEL");
		expect(area?.parentElement?.tagName).toBe("LABEL");
		cleanup();
	});
});
