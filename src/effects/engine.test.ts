import { afterEach, describe, expect, it, vi } from "vitest";
import {
	configureEffects,
	getEffectPreset,
	getEffectPresets,
	playEffect,
	resetEffects,
} from "./engine";
import { EFFECT_DEFAULTS, type EffectPreset } from "./presets";

/**
 * Engine behaviour: the layer contract (one fixed overlay, aria-hidden,
 * app-wide), the preset → spark CSS-variable translation, the two
 * cleanup paths, the accessibility guards, and the show lifecycle that
 * `resetEffects()` owns in tests.
 */

const SPARK = ".tc-fx-spark";
const LAYER = ".tc-fx-layer";

/**
 * jsdom defines `matchMedia`/`hidden` on prototypes (or not at all), and
 * `vi.stubGlobal` only touches `globalThis` — the engine reads them off
 * `window`/`document`, so shadow them as own properties and restore the
 * exact original descriptor afterwards.
 */
const matchMediaDescriptor = Object.getOwnPropertyDescriptor(
	window,
	"matchMedia",
);
const hiddenDescriptor = Object.getOwnPropertyDescriptor(document, "hidden");

function stubMatchMedia(matches: boolean): void {
	Object.defineProperty(window, "matchMedia", {
		configurable: true,
		writable: true,
		value: () => ({ matches }),
	});
}

function stubHidden(hidden: boolean): void {
	Object.defineProperty(document, "hidden", {
		configurable: true,
		get: () => hidden,
	});
}

const PRESETS: EffectPreset[] = [
	{ id: "test-burst", label: "Test burst", colors: ["#111111", "#222222"] },
	{
		id: "test-stagger",
		label: "Test stagger",
		colors: ["#333333"],
		shells: 3,
		count: 4,
		staggerMs: 500,
		// Long enough that no safety-net timer fires while the stagger
		// windows are still being advanced through.
		durationMs: [4000, 4000],
	},
	{ id: "test-wide", label: "Test wide", colors: ["#444444"], count: 1300 },
];

function layer(): HTMLElement | null {
	return document.querySelector(LAYER);
}

function sparks(): NodeListOf<HTMLElement> {
	return document.querySelectorAll(SPARK);
}

/** Parse a custom property as a number (px values become bare numbers). */
function customNumber(el: HTMLElement, name: string): number {
	const raw = el.style.getPropertyValue(name);
	expect(raw).not.toBe("");
	return Number.parseFloat(raw);
}

afterEach(() => {
	resetEffects();
	vi.useRealTimers();
	if (matchMediaDescriptor) {
		Object.defineProperty(window, "matchMedia", matchMediaDescriptor);
	} else {
		delete (window as { matchMedia?: unknown }).matchMedia;
	}
	if (hiddenDescriptor) {
		Object.defineProperty(document, "hidden", hiddenDescriptor);
	} else {
		delete (document as { hidden?: unknown }).hidden;
	}
	// A stale layer left by a failed assertion must not leak into the
	// next case — the engine treats a detached layer as absent anyway,
	// but the DOM should start clean here.
	layer()?.remove();
});

describe("catalog", () => {
	it("registers presets and looks them up by id", () => {
		configureEffects({ presets: PRESETS });
		expect(getEffectPresets()).toEqual(PRESETS);
		expect(getEffectPreset("test-burst")?.label).toBe("Test burst");
		expect(getEffectPreset("missing")).toBeUndefined();
	});
});

describe("playEffect", () => {
	it("draws one shared, aria-hidden, click-through layer", () => {
		configureEffects({ presets: PRESETS });

		expect(playEffect("test-burst")).toBe(true);

		const host = layer();
		expect(host).not.toBeNull();
		expect(host?.getAttribute("aria-hidden")).toBe("true");
		expect(host?.getAttribute("data-testid")).toBe("tc-fx-layer");
		// Click-through (pointer-events: none) and the z-index rung are
		// stylesheet guarantees, pinned in effects.contract.test.mjs.
		expect(host?.className).toBe("tc-fx-layer");

		// A second play reuses the same layer — never stacks overlays.
		expect(playEffect("test-burst")).toBe(true);
		expect(document.querySelectorAll(LAYER)).toHaveLength(1);
	});

	it("translates the preset into per-spark CSS variables", () => {
		configureEffects({ presets: PRESETS });
		playEffect("test-burst");

		const drawn = sparks();
		expect(drawn).toHaveLength(32); // EFFECT_DEFAULTS.count
		for (const [i, spark] of [...drawn].entries()) {
			// Origin and travel are absolute px; the engine writes them
			// once and the keyframes do the rest.
			expect(customNumber(spark, "--tc-fx-x")).toBeGreaterThan(0);
			expect(customNumber(spark, "--tc-fx-y")).toBeGreaterThan(0);
			expect(Number.isFinite(customNumber(spark, "--tc-fx-dx"))).toBe(true);
			expect(Number.isFinite(customNumber(spark, "--tc-fx-dy"))).toBe(true);
			// Gravity is folded into dy on top of the ring's vertical
			// component, which spans ±distance — so dy stays inside
			// gravity ± the preset's max travel.
			const dy = customNumber(spark, "--tc-fx-dy");
			expect(dy).toBeLessThanOrEqual(
				EFFECT_DEFAULTS.gravity + EFFECT_DEFAULTS.distance[1],
			);
			expect(dy).toBeGreaterThanOrEqual(
				EFFECT_DEFAULTS.gravity - EFFECT_DEFAULTS.distance[1],
			);
			expect(customNumber(spark, "--tc-fx-dur")).toBeGreaterThanOrEqual(
				EFFECT_DEFAULTS.durationMs[0],
			);
			expect(spark.style.getPropertyValue("--tc-fx-ease")).toBe(
				EFFECT_DEFAULTS.easing,
			);
			// Colours cycle through the preset palette in order.
			expect(spark.style.getPropertyValue("--tc-fx-color")).toBe(
				i % 2 === 0 ? "#111111" : "#222222",
			);
		}
		// Half the ring points down: with 32 sparks at least one must
		// fall past the gravity line (a smoke check on the arc maths).
		expect(
			[...drawn].some(
				(spark) => customNumber(spark, "--tc-fx-dy") > EFFECT_DEFAULTS.gravity,
			),
		).toBe(true);
	});

	it("refuses unknown presets without creating anything", () => {
		configureEffects({ presets: PRESETS });

		expect(playEffect("nope")).toBe(false);
		expect(layer()).toBeNull();
		expect(sparks()).toHaveLength(0);
	});

	it("skips the whole show under prefers-reduced-motion", () => {
		configureEffects({ presets: PRESETS });
		stubMatchMedia(true);

		expect(playEffect("test-burst")).toBe(false);
		expect(layer()).toBeNull();
	});

	it("skips the show while the tab is hidden", () => {
		configureEffects({ presets: PRESETS });
		// The data change still lands elsewhere; the celebration is
		// dropped, never queued for when the tab returns.
		stubHidden(true);

		expect(playEffect("test-burst")).toBe(false);
		expect(layer()).toBeNull();
	});

	it("staggers additional shells and lets each retire itself", () => {
		configureEffects({ presets: PRESETS });
		vi.useFakeTimers();

		playEffect("test-stagger");
		expect(sparks()).toHaveLength(4); // shell one, immediately

		vi.advanceTimersByTime(500);
		expect(sparks()).toHaveLength(8); // shell two
		vi.advanceTimersByTime(500);
		expect(sparks()).toHaveLength(12); // shell three

		// No animation runs in jsdom, so the safety-net timer is what
		// retires the sparks — the template's animationend-only cleanup
		// would have leaked every one of them here. Shell three launched
		// at t=1000, so it retires last (1000 + 4000 + grace).
		vi.advanceTimersByTime(4000 + 150 + 1000);
		expect(sparks()).toHaveLength(0);
		// The layer itself persists, ready for the next play.
		expect(layer()).not.toBeNull();
	});

	it("caps live sparks so a hammering caller cannot grow the DOM", () => {
		configureEffects({ presets: PRESETS });
		playEffect("test-wide");

		expect(sparks()).toHaveLength(1200);
	});
});

describe("resetEffects", () => {
	it("tears the layer down and cancels pending shells", () => {
		configureEffects({ presets: PRESETS });
		vi.useFakeTimers();

		playEffect("test-stagger");
		expect(sparks()).toHaveLength(4);

		resetEffects();

		expect(layer()).toBeNull();
		// The two pending stagger timers were cancelled, not merely the
		// layer removed: advancing must not re-create anything.
		vi.advanceTimersByTime(5000);
		expect(layer()).toBeNull();
		expect(sparks()).toHaveLength(0);
	});
});
