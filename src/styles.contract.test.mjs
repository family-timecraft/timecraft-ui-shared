import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Behaviour-freeze contract for the extracted styles.
 *
 * `Card` and `ActionsRow` were lifted out of the apps' `.card` /
 * `.actionsRow` rules verbatim (extraction audit §2.2), so these assertions
 * pin both halves of the house contract: the baseline values that must keep
 * rendering the original pixels, and the `var(--app-*, var(--shared-fallback-*,
 * literal))` chain every declaration must follow. Changing a value here is a
 * visual change and has to be deliberate. `Button.css` is the consolidated
 * form of the button styles four desktop modules used to declare
 * separately, pinned to those same original values.
 *
 * Deliberately plain ESM rather than TypeScript: this package must not grow a
 * `@types/node` dependency just to read two files, and `tsc --noEmit` (allowJs
 * off) skips `.mjs`, so no ambient Node types are needed anywhere.
 */

function readStylesheet(name) {
	return readFileSync(fileURLToPath(new URL(name, import.meta.url)), "utf8");
}

/** Body of the first rule whose selector is exactly `selector`. */
function ruleBody(css, selector) {
	const match = css.indexOf(`${selector} {`);
	if (match < 0) throw new Error(`no rule found for selector: ${selector}`);
	const open = css.indexOf("{", match);
	let depth = 0;
	for (let i = open; i < css.length; i += 1) {
		if (css[i] === "{") depth += 1;
		else if (css[i] === "}") {
			depth -= 1;
			if (depth === 0) return css.slice(open + 1, i);
		}
	}
	throw new Error(`unterminated rule for selector: ${selector}`);
}

/** `property -> normalized value` for one rule body. */
function declarations(body) {
	const out = {};
	for (const match of body.matchAll(/([a-zA-Z-]+)\s*:\s*([^;]+);/g)) {
		out[match[1]] = match[2].replace(/\s+/g, " ").trim();
	}
	return out;
}

const CHAIN =
	/var\(\s*(--app-[a-z-]+),\s*var\(\s*(--shared-fallback-[a-z-]+),\s*[^)]+\)\s*\)/g;
const APP_READ = /var\(\s*(--app-[a-z-]+)/g;

/** Reads that do not follow the full chain, as human-readable failures. */
function tokenChainMismatches(css) {
	const mismatches = [];
	for (const [, appToken, fallbackToken] of css.matchAll(CHAIN)) {
		const expected = appToken.replace("--app-", "--shared-fallback-");
		if (fallbackToken !== expected) {
			mismatches.push(`${appToken} fell back to ${fallbackToken}`);
		}
	}
	return mismatches;
}

/**
 * Every token read must be the full chain — app override, shared fallback,
 * then a literal — so a missing token can never render an unpainted box.
 */
function expectTokenChain(css) {
	const appReads = [...css.matchAll(APP_READ)].length;
	expect(appReads).toBeGreaterThan(0);
	expect([...css.matchAll(CHAIN)].length).toBe(appReads);
	expect(tokenChainMismatches(css)).toEqual([]);
}

describe("Card.css", () => {
	const css = readStylesheet("Card.css");

	it("pins the default panel baseline (pre-extraction `.card` values)", () => {
		expect(declarations(ruleBody(css, ":root"))).toMatchObject({
			"--shared-fallback-card-bg": "#ffffff",
			"--shared-fallback-card-border": "#d6e3dc",
			"--shared-fallback-card-radius": "14px",
			"--shared-fallback-card-padding": "0.85rem",
		});
	});

	it("pins the compact panel baseline (connected-devices `.card` values)", () => {
		expect(declarations(ruleBody(css, ":root"))).toMatchObject({
			"--shared-fallback-card-bg-compact": "transparent",
			"--shared-fallback-card-border-compact": "#ccc",
			"--shared-fallback-card-radius-compact": "8px",
			"--shared-fallback-card-padding-compact": "1rem",
		});
	});

	it("declares the box through the token chain only", () => {
		const box = declarations(ruleBody(css, ".tc-card"));
		expect(Object.keys(box).sort()).toEqual([
			"background",
			"border",
			"border-radius",
			"padding",
		]);
		expectTokenChain(Object.values(box).join("\n"));
	});

	it("overrides the whole box in the compact variant", () => {
		const box = declarations(ruleBody(css, ".tc-card--compact"));
		expect(Object.keys(box).sort()).toEqual([
			"background",
			"border",
			"border-radius",
			"padding",
		]);
		expectTokenChain(Object.values(box).join("\n"));
	});

	it("pins the panel-stack gap baseline (seven pre-consolidation `.card` values)", () => {
		expect(declarations(ruleBody(css, ":root"))).toMatchObject({
			"--shared-fallback-card-gap": "0.5rem",
		});
	});

	it("declares the panel stack and reads its gap through the chain", () => {
		const stack = declarations(ruleBody(css, ".tc-card--stacked"));
		expect(Object.keys(stack).sort()).toEqual([
			"display",
			"gap",
			"grid-template-columns",
		]);
		expect(stack.display).toBe("grid");
		expect(stack["grid-template-columns"]).toBe("minmax(0, 1fr)");
		expectTokenChain(stack.gap);
	});

	it("pins the margin resets the grid gap replaces", () => {
		const reset = declarations(
			ruleBody(css, ".tc-card--stacked h2,\n.tc-card--stacked p"),
		);
		expect(reset).toEqual({ margin: "0" });
	});

	it("pins the copy treatments and their opt-outs", () => {
		const heading = declarations(ruleBody(css, ".tc-card--heading-panel h2"));
		expect(Object.keys(heading)).toEqual(["font-size"]);
		expect(heading["font-size"]).toBe("1rem");
		const paragraphs = declarations(
			ruleBody(css, ".tc-card--paragraphs-muted p"),
		);
		expect(Object.keys(paragraphs)).toEqual(["color"]);
		expectTokenChain(paragraphs.color);
		// `native` headings and `plain` paragraphs are the absence of a rule:
		// those screens keep their own pixels with nothing to override
		expect(css).not.toContain("--heading-native");
		expect(css).not.toContain("--paragraphs-plain");
		const subheadings = declarations(ruleBody(css, ".tc-card--subheadings h3"));
		expect(subheadings).toEqual({ margin: "0" });
	});
});

describe("ActionsRow.css", () => {
	const css = readStylesheet("ActionsRow.css");

	it("pins the shared toolbar gap (pre-extraction `.actionsRow` value)", () => {
		expect(declarations(ruleBody(css, ":root"))).toMatchObject({
			"--shared-fallback-actions-gap": "0.5rem",
		});
	});

	it("declares only the shared shape and reads gap through the chain", () => {
		const row = declarations(ruleBody(css, ".tc-actions-row"));
		expect(Object.keys(row).sort()).toEqual(["display", "flex-wrap", "gap"]);
		expect(row.display).toBe("flex");
		expect(row["flex-wrap"]).toBe("wrap");
		expectTokenChain(row.gap);
	});

	it("keeps centering opt-in behind its own modifier", () => {
		const center = declarations(ruleBody(css, ".tc-actions-row--center"));
		expect(Object.keys(center)).toEqual(["align-items"]);
		expect(center["align-items"]).toBe("center");
	});
});

describe("Field.css", () => {
	const css = readStylesheet("Field.css");

	it("pins the field-box baseline and its box model", () => {
		const box = declarations(ruleBody(css, ".tc-field-input"));
		expect(Object.keys(box).sort()).toEqual([
			"border",
			"border-radius",
			"box-sizing",
			"font",
			"padding",
		]);
		expect(box["box-sizing"]).toBe("border-box");
		expect(box["border-radius"]).toBe("10px");
		// 0.25rem is the deliberate input inset from the padding-consistency
		// pass; the earlier 0.5rem pin predates it.
		expect(box.padding).toBe("0.25rem 0.75rem");
		expect(box.font).toBe("inherit");
	});

	it("declares the border through the token chain only", () => {
		const box = declarations(ruleBody(css, ".tc-field-input"));
		expectTokenChain(box.border);
	});
});

describe("ErrorDisplay.css", () => {
	const css = readStylesheet("ErrorDisplay.css");

	it("pins the shared error fallbacks (the desktop's existing rendering)", () => {
		expect(declarations(ruleBody(css, ":root"))).toMatchObject({
			"--shared-fallback-danger-text": "#7a2222",
			"--shared-fallback-error-font-size": "0.85rem",
			"--shared-fallback-error-font-weight": "400",
		});
	});

	it("declares the field error as a line beneath its control, on the chain", () => {
		const field = declarations(ruleBody(css, ".tc-field-error"));
		expect(Object.keys(field).sort()).toEqual([
			"color",
			"display",
			"font-size",
			"font-weight",
			"margin-top",
		]);
		expect(field.display).toBe("block");
		expect(field["margin-top"]).toBe("0.25rem");
		expectTokenChain(field.color);
		expectTokenChain(field["font-size"]);
		expectTokenChain(field["font-weight"]);
	});

	it("reserves the form error's line and reads the same chain", () => {
		const form = declarations(ruleBody(css, ".tc-form-error"));
		expect(Object.keys(form).sort()).toEqual([
			"color",
			"font-size",
			"font-weight",
			"min-height",
		]);
		// the rule editor renders its paragraph unconditionally; an empty one
		// still holds one line so the dialog cannot jump when a message lands
		expect(form["min-height"]).toBe("1.2em");
		expectTokenChain(form.color);
		expectTokenChain(form["font-size"]);
		expectTokenChain(form["font-weight"]);
	});
});

describe("Table.css", () => {
	const css = readStylesheet("Table.css");

	it("pins the shared divider fallback (pre-consolidation `.table` value)", () => {
		expect(declarations(ruleBody(css, ":root"))).toMatchObject({
			"--shared-fallback-divider": "#eef5f1",
		});
	});

	it("declares the table chrome and reads the divider through the chain", () => {
		const table = declarations(ruleBody(css, ".tc-table"));
		expect(Object.keys(table).sort()).toEqual([
			"border-collapse",
			"font-size",
			"width",
		]);
		expect(table.width).toBe("100%");
		expect(table["font-size"]).toBe("0.9rem");
		const cell = declarations(ruleBody(css, ".tc-table th,\n.tc-table td"));
		expect(cell).toMatchObject({
			"text-align": "left",
			padding: "0.5rem",
		});
		expectTokenChain(cell["border-bottom"]);
	});

	it("keeps the scroll wrapper and the variants on their own rules", () => {
		const wrap = declarations(ruleBody(css, ".tc-table-wrap"));
		expect(Object.keys(wrap)).toEqual(["overflow-x"]);
		expect(wrap["overflow-x"]).toBe("auto");
		const head = declarations(ruleBody(css, ".tc-table--muted-head thead th"));
		expectTokenChain(head["font-weight"]);
		expect(head["font-weight"]).toContain("600");
		expectTokenChain(head.color);
		const button = declarations(ruleBody(css, ".tc-table th button"));
		expectTokenChain(button["font-weight"]);
		expect(button["font-weight"]).toContain("600");
		const nowrap = declarations(
			ruleBody(css, ".tc-table--nowrap-first td:first-child"),
		);
		expect(nowrap["white-space"]).toBe("nowrap");
	});
});

describe("Tabs.css", () => {
	const css = readStylesheet("Tabs.css");

	it("pins the strip baseline (pre-extraction Details `.tabs` values)", () => {
		const strip = declarations(ruleBody(css, ".tc-tabs"));
		expect(Object.keys(strip).sort()).toEqual([
			"border-bottom",
			"display",
			"gap",
		]);
		expect(strip.display).toBe("flex");
		expect(strip.gap).toBe("0.35rem");
		expect(strip["border-bottom"]).toBe(
			"1px solid var(--app-border, var(--shared-fallback-border, #d6e3dc))",
		);
	});

	it("pins the tab baseline (pre-extraction Details `.tabs button` values)", () => {
		const tab = declarations(ruleBody(css, ".tc-tabs-tab"));
		expect(tab).toMatchObject({
			border: "none",
			"border-bottom": "2px solid transparent",
			background: "none",
			padding: "0.55rem 0.75rem",
			font: "inherit",
			cursor: "pointer",
		});
		expectTokenChain(tab.color);
	});

	it("keeps the focus ring and active delta on the chain", () => {
		const ring = declarations(ruleBody(css, ".tc-tabs-tab:focus-visible"));
		expect(Object.keys(ring)).toEqual(["outline", "outline-offset"]);
		expectTokenChain(ring.outline);
		const active = declarations(ruleBody(css, ".tc-tabs-tab--active"));
		expect(Object.keys(active).sort()).toEqual([
			"border-bottom-color",
			"color",
			"font-weight",
		]);
		expectTokenChain(active["font-weight"]);
		expect(active["font-weight"]).toContain("600");
		expectTokenChain(active["border-bottom-color"]);
		expectTokenChain(active.color);
	});

	it("wins the [hidden] display fight the caller's grid would start", () => {
		// author `display` (panelClass grid) outranks the UA `[hidden]` rule
		expect(declarations(ruleBody(css, ".tc-tabs-panel[hidden]"))).toEqual({
			display: "none",
		});
	});
});

describe("Button.css", () => {
	const css = readStylesheet("Button.css");

	it("pins the shared skeleton (cursor and border geometry)", () => {
		expect(declarations(ruleBody(css, ".tc-btn"))).toEqual({
			"border-style": "solid",
			"border-width": "1px",
			cursor: "pointer",
		});
	});

	it("pins the standard box (pre-consolidation toolbar/dialog values)", () => {
		expect(declarations(ruleBody(css, ".tc-btn--md"))).toMatchObject({
			"border-radius": "10px",
			font: "inherit",
			padding: "0.5rem 0.75rem",
		});
	});

	it("pins the compact box (pre-consolidation row values)", () => {
		expect(declarations(ruleBody(css, ".tc-btn--sm"))).toMatchObject({
			"border-radius": "8px",
			"font-size": "0.8rem",
			padding: "0.2rem 0.65rem",
		});
	});

	it("declares each variant's colours through the token chain only", () => {
		for (const selector of [
			".tc-btn--primary",
			".tc-btn--secondary",
			".tc-btn--outline",
		]) {
			const body = declarations(ruleBody(css, selector));
			expect(Object.keys(body).sort()).toEqual([
				"background",
				"border-color",
				"color",
			]);
			expectTokenChain(Object.values(body).join("\n"));
		}
	});

	it("pins the disabled gate and the focus ring", () => {
		expect(declarations(ruleBody(css, ".tc-btn:disabled"))).toEqual({
			cursor: "not-allowed",
			opacity: "0.55",
		});
		const ring = declarations(ruleBody(css, ".tc-btn:focus-visible"));
		expect(Object.keys(ring).sort()).toEqual(["outline", "outline-offset"]);
		expectTokenChain(ring.outline);
	});
});
