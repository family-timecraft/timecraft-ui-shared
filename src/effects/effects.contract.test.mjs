import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Behaviour-freeze contract for the celebration stylesheet, in the shape
 * of `../styles.contract.test.mjs` (plain ESM on purpose: this package
 * must not grow `@types/node` just to read a stylesheet, and `tsc
 * --noEmit` skips `.mjs`).
 *
 * These assertions pin the guarantees apps build on:
 * - the layer is a fixed, transparent, click-through viewport;
 * - its z-index reads the house token chain (app override → shared
 *   fallback → literal 200, the rung between the desktop's toast stack
 *   at 100 and the session-lock overlay at 1000);
 * - reduced motion hides the layer outright;
 * - the spark flight keyframes keep the comet semantics (fade only
 *   after 70%, shrink toward the tail).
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

const css = readStylesheet("effects.css");

describe("effects.css layer", () => {
	it("pins the click-through fixed viewport", () => {
		const layer = declarations(ruleBody(css, ".tc-fx-layer"));
		expect(layer.position).toBe("fixed");
		expect(layer.inset).toBe("0");
		expect(layer["pointer-events"]).toBe("none");
		expect(layer.overflow).toBe("hidden");
	});

	it("reads the z-index through the full token chain", () => {
		const layer = declarations(ruleBody(css, ".tc-fx-layer"));
		expect(layer["z-index"]).toBe(
			"var(--app-fx-z, var(--shared-fallback-fx-z, 200))",
		);
	});

	it("hides the layer entirely under prefers-reduced-motion", () => {
		expect(css).toContain("@media (prefers-reduced-motion: reduce)");
		const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion"));
		expect(declarations(ruleBody(reduced, ".tc-fx-layer"))).toEqual({
			display: "none",
		});
	});
});

describe("effects.css spark", () => {
	it("pins the comet geometry and preset-driven animation", () => {
		const spark = declarations(ruleBody(css, ".tc-fx-spark"));
		expect(spark.position).toBe("fixed");
		// The rotate/scale pivot stays at the trail's tail — the engine's
		// angle math assumes it.
		expect(spark["transform-origin"]).toBe("center top");
		expect(spark["pointer-events"]).toBe("none");
		expect(spark.height).toBe("var(--tc-fx-len, 16px)");
		// Duration and easing come from the preset, per play.
		expect(spark.animation).toContain("var(--tc-fx-dur, 900ms)");
		expect(spark.animation).toContain("var(--tc-fx-ease,");
	});

	it("keeps opacity through the travel and only then fades", () => {
		const frames = ruleBody(css, "@keyframes tc-fx-spark-fly");
		const at70 = frames.indexOf("70% {");
		const at100 = frames.indexOf("100% {");
		expect(at70).toBeGreaterThan(-1);
		expect(at100).toBeGreaterThan(at70);
		expect(frames.slice(at70, frames.indexOf("}", at70))).toContain(
			"opacity: 1",
		);
		expect(frames.slice(at100)).toContain("opacity: 0");
		// The destination folds the travel delta in — CSS cannot
		// accumulate transforms across keyframes.
		expect(frames.slice(at100)).toContain(
			"calc(var(--tc-fx-x) + var(--tc-fx-dx))",
		);
	});
});
