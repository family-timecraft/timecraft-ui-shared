/**
 * Preset data for the full-screen effect engine (`engine.ts`).
 *
 * A preset is the effect analogue of an audio track in Settings →
 * Notifications: a named, selectable configuration that an event maps to.
 * Each app owns its catalog — the desktop and the children's PWA ship
 * different packs for the same events — and its event → preset mapping,
 * while this package owns only the shape and the fallback defaults. A
 * future Settings row can therefore add, re-map or persist presets
 * without touching the engine.
 *
 * Every numeric field is optional; the engine falls back to
 * `EFFECT_DEFAULTS` so a minimal preset is `{ id, label, colors }`.
 */
export type EffectPreset = {
	/** Stable id — the value an event mapping stores (e.g. `"gold-burst"`). */
	id: string;
	/** Human label for Settings selects. */
	label: string;
	/**
	 * Spark colours, cycled across a shell's sparks (`colors[i % length]`).
	 * Effect colours are content, not chrome, so they intentionally bypass
	 * the token chain — the preset *is* the palette.
	 */
	colors: readonly string[];
	/** Shells fired per play; each shell staggers `staggerMs` after the last. */
	shells?: number;
	/** Sparks per shell — the ring's resolution. */
	count?: number /**
	 * Travel distance range in px before gravity bends the arc. Wider
	 * ranges read as a bigger, looser burst; narrow ones as a tight pop.
	 */;
	distance?: readonly [number, number];
	/**
	 * Downward pull added to every spark's vertical travel, in px. Higher
	 * values droop the trails faster (a heavy "coin shower" feel); lower
	 * ones float (a lighter, confetti-like feel).
	 */
	gravity?: number;
	/** Per-spark lifetime range in ms — also drives the cleanup fallback. */
	durationMs?: readonly [number, number];
	/** Per-spark trail length range in px (the element's height). */
	lengthPx?: readonly [number, number];
	/**
	 * CSS timing function for the flight. A slight overshoot
	 * (`cubic-bezier(0.2, 1.35, 0.36, 1)`) reads bouncy and child-like;
	 * the eased-out default reads calm and adult.
	 */
	easing?: string;
	/** Horizontal origin band as viewport-width fractions (x = w * band). */
	originX?: readonly [number, number];
	/** Vertical origin band as viewport-height fractions (y = h * band). */
	originY?: readonly [number, number];
	/** Delay between staggered shells, in ms. */
	staggerMs?: number;
};

/**
 * Fallback geometry — the template values a bare preset inherits.
 * Held as data (not scattered `??` literals) so tests can pin the
 * contract and tuning happens in one place.
 *
 * The defaults describe the show both platforms put on: eight shells
 * launched 400 ms apart spread their flashes across the viewport for
 * ≈2.8 s (plus each shell's ~1 s flight — about three seconds of
 * activity), from origins covering almost the whole screen instead of
 * just the top band the single-shot template used.
 */
export const EFFECT_DEFAULTS = {
	shells: 8,
	count: 32,
	distance: [90, 260] as const,
	gravity: 95,
	durationMs: [750, 1200] as const,
	lengthPx: [12, 26] as const,
	/** The template's calm ease-out. */
	easing: "cubic-bezier(0.12, 0.8, 0.25, 1)",
	originX: [0.06, 0.94] as const,
	originY: [0.1, 0.8] as const,
	staggerMs: 400,
} as const;

/**
 * Random in `[min, max)` — the one helper every geometry decision goes
 * through so ranges stay half-open and consistent.
 */
export function randomBetween(min: number, max: number): number {
	return min + Math.random() * (max - min);
}
