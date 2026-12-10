import { EFFECT_DEFAULTS, type EffectPreset, randomBetween } from "./presets";
import "./effects.css";

/**
 * Full-screen celebration engine — sparks and fireworks drawn on one
 * fixed overlay above every section of the app.
 *
 * ## How a burst works (the template this hardened)
 *
 * Each spark is a `<span>` whose flight is described entirely by CSS
 * custom properties, so JavaScript only writes style *once* per spark and
 * the compositor does the rest:
 *
 * - `--tc-fx-x/y` place the spark at the shell's origin;
 * - `--tc-fx-dx/dy` are the travel vector. `dy` gets the preset's
 *   gravity added, which bends the straight radial line into an arc;
 * - `--tc-fx-angle` rotates the element so its vertical axis (the
 *   gradient trail) points along the travel vector: `atan2(dy, dx) +
 *   90°`, because a `0deg` rotation points the trail *down* while the
 *   un-rotated element already trails downward from its origin point;
 * - `transform-origin: center top` (in the stylesheet) keeps the rotate
 *   pivot at the spark's tail, so scaling `scaleY` shrinks the trail
 *   toward its head as it dies out — a comet, not a shrinking dash;
 * - `--tc-fx-dur` / `--tc-fx-ease` come from the preset, which is how
 *   two platforms read differently from the same keyframes.
 *
 * ## Why the wrapper exists around the template
 *
 * 1. **One shared layer.** The template creates its overlay at module
 *    load; here the layer is created lazily, idempotently and is reusable
 *    across plays, so repeated bonuses never stack overlays.
 * 2. **Cleanup that cannot leak.** The template removes sparks on
 *    `animationend` only — in environments where CSS animations never run
 *    (jsdom tests, frozen documents) every spark would accumulate
 *    forever. Each spark gets *both* the `animationend` path and a
 *    safety-net timer at `duration + 150ms`; whichever fires first wins.
 * 3. **Multi-shell plays with stagger.** Presets can fire several shells
 *    (`shells`, `staggerMs`) for a fuller celebration; the stagger timers
 *    are tracked so `resetEffects()` can cancel them.
 * 4. **A spark ceiling.** Hammering Preview must not grow the DOM
 *    without bound — once `MAX_SPARKS` are alive the play is skipped.
 * 5. **Guards the CSS cannot express.** `prefers-reduced-motion` and a
 *    hidden tab are checked in JS before anything is created, so a
 *    reduced-motion user gets no DOM churn at all (the stylesheet's
 *    `@media` block is the belt to this suspenders).
 *
 * The engine is deliberately mechanism-only: it knows a catalog of
 * presets, not which event maps to which preset. Event mapping,
 * persistence and trigger wiring live in each app (see the desktop's
 * `application/bonus-effect.ts`), which is what lets the desktop and the
 * children's PWA celebrate the same bonus differently.
 */

/** The one overlay element class — also the test hook (`data-testid`). */
const LAYER_CLASS = "tc-fx-layer";
const SPARK_CLASS = "tc-fx-spark";
const LAYER_TESTID = "tc-fx-layer";

/**
 * Upper bound on live sparks. One preset plays ≤ `shells * count`
 * sparks (~350 with the default volley); the cap only bites when plays
 * overlap heavily, and it degrades by skipping the *newest* play rather
 * than dropping sparks mid-flight from a running one.
 */
const MAX_SPARKS = 1200;

/** Extra grace after the animation's duration for the cleanup timer. */
const CLEANUP_GRACE_MS = 150;

/** Catalog + runtime state; reconfigured wholesale by `configureEffects`. */
let presets: readonly EffectPreset[] = [];
let layer: HTMLElement | null = null;
let liveSparks = 0;
/**
 * Every timer the engine schedules — staggered shells *and* per-spark
 * safety nets. Tracked centrally so `resetEffects()` can cancel the
 * whole show: a timer firing after its test environment tore down (or
 * after an app shutdown) would otherwise touch a dead `window`.
 */
const pendingTimers = new Set<ReturnType<typeof setTimeout>>();

/** Reduced motion: no celebration at all — honoured in JS *and* CSS. */
function prefersReducedMotion(): boolean {
	return (
		typeof window.matchMedia === "function" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	);
}

/**
 * The shared overlay: `position: fixed; inset: 0`, created once and
 * re-attached if something removed it. Appended to `document.body`
 * (outside any component tree) so it spans the whole viewport and
 * survives every route/section switch unmount — the layer *is* the
 * app-wide mount point.
 */
function ensureLayer(): HTMLElement {
	if (layer?.isConnected) return layer;
	const created = document.createElement("div");
	created.className = LAYER_CLASS;
	created.setAttribute("aria-hidden", "true");
	created.setAttribute("data-testid", LAYER_TESTID);
	document.body.appendChild(created);
	layer = created;
	return created;
}

/**
 * Register the catalog this app plays. Called once per app at bootstrap
 * (module scope of the app's bonus-effect module); tests call it per
 * case. Replacing the catalog does not touch an already-running show.
 */
export function configureEffects(config: {
	presets: readonly EffectPreset[];
}): void {
	presets = config.presets;
}

/** The registered catalog — what Settings selects list. */
export function getEffectPresets(): readonly EffectPreset[] {
	return presets;
}

/** Look one preset up by id; `undefined` for unknown/stale ids. */
export function getEffectPreset(id: string): EffectPreset | undefined {
	return presets.find((preset) => preset.id === id);
}

/**
 * Play one preset full-screen now. Returns `false` when nothing was
 * drawn — unknown id, reduced motion, or a hidden tab (the data change
 * still lands; the celebration is skipped, never queued for later).
 */
export function playEffect(presetId: string): boolean {
	if (typeof document === "undefined") return false;
	if (prefersReducedMotion()) return false;
	// A celebration nobody can see is wasted work, and animations in a
	// background tab fire their events late (the template paused its
	// timer for the same reason).
	if (document.hidden) return false;

	const preset = getEffectPreset(presetId);
	if (!preset) return false;

	const host = ensureLayer();
	const shells = preset.shells ?? EFFECT_DEFAULTS.shells;
	const stagger = preset.staggerMs ?? EFFECT_DEFAULTS.staggerMs;

	for (let shell = 0; shell < shells; shell++) {
		const launch = () => {
			// Staggered shells must not resurrect a reset show: if the
			// timer was cancelled (resetEffects) it never runs, and a
			// cancelled timer is removed from the set in the same call.
			launchShell(host, preset);
		};
		if (shell === 0) {
			launch();
		} else {
			const timer = setTimeout(() => {
				pendingTimers.delete(timer);
				launch();
			}, shell * stagger);
			pendingTimers.add(timer);
		}
	}
	return true;
}

/**
 * Fire one shell: a ring of `count` sparks from one origin point.
 *
 * The geometry mirrors the template: an even angular ring plus jitter,
 * a random radius per spark (so the ring has depth instead of a perfect
 * circle), and gravity folded into `dy` *after* the angle is computed —
 * the rotation therefore aims along the *resulting* arc, not the ideal
 * ray, which is what makes the trails read as falling embers.
 */
function launchShell(host: HTMLElement, preset: EffectPreset): void {
	if (liveSparks >= MAX_SPARKS) return;

	const width = window.innerWidth;
	const height = window.innerHeight;
	const [xFrom, xTo] = preset.originX ?? EFFECT_DEFAULTS.originX;
	const [yFrom, yTo] = preset.originY ?? EFFECT_DEFAULTS.originY;
	const x = width * randomBetween(xFrom, xTo);
	const y = height * randomBetween(yFrom, yTo);

	const count = preset.count ?? EFFECT_DEFAULTS.count;
	const [minDistance, maxDistance] =
		preset.distance ?? EFFECT_DEFAULTS.distance;
	const gravity = preset.gravity ?? EFFECT_DEFAULTS.gravity;
	const [minDur, maxDur] = preset.durationMs ?? EFFECT_DEFAULTS.durationMs;
	const [minLen, maxLen] = preset.lengthPx ?? EFFECT_DEFAULTS.lengthPx;
	const easing = preset.easing ?? EFFECT_DEFAULTS.easing;
	const colors = preset.colors.length > 0 ? preset.colors : ["#ffd166"];

	const fragment = document.createDocumentFragment();

	for (let i = 0; i < count && liveSparks < MAX_SPARKS; i++) {
		const spark = document.createElement("span");
		spark.className = SPARK_CLASS;

		// Even spacing around the ring, ±0.16 rad of jitter so the shell
		// never looks machine-perfect.
		const theta = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
		const distance = randomBetween(minDistance, maxDistance);
		const dx = Math.cos(theta) * distance;
		const dy = Math.sin(theta) * distance + gravity;
		// +90° because the element's trail points down at 0deg; aiming the
		// down-axis along (dx, dy) orients the comet along its path.
		const travelAngleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

		const durationMs = Math.round(randomBetween(minDur, maxDur));

		spark.style.setProperty("--tc-fx-x", `${x.toFixed(1)}px`);
		spark.style.setProperty("--tc-fx-y", `${y.toFixed(1)}px`);
		spark.style.setProperty("--tc-fx-dx", `${dx.toFixed(1)}px`);
		spark.style.setProperty("--tc-fx-dy", `${dy.toFixed(1)}px`);
		spark.style.setProperty("--tc-fx-angle", `${travelAngleDeg.toFixed(1)}deg`);
		spark.style.setProperty(
			"--tc-fx-len",
			`${Math.round(randomBetween(minLen, maxLen))}px`,
		);
		spark.style.setProperty("--tc-fx-dur", `${durationMs}ms`);
		spark.style.setProperty("--tc-fx-ease", easing);
		spark.style.setProperty("--tc-fx-color", colors[i % colors.length]);

		// Two removal paths, first one wins: the animation's own end
		// (normal browsers) or the safety timer (environments where the
		// animation never runs, e.g. jsdom). Both funnel through `retire`
		// so the live counter cannot drift.
		let retired = false;
		const retire = (): void => {
			if (retired) return;
			retired = true;
			clearTimeout(safetyNet);
			pendingTimers.delete(safetyNet);
			spark.remove();
			// `resetEffects()` may have zeroed the counter while this
			// spark's timer was still pending — clamp so the live count
			// never drifts negative and weakens the ceiling.
			liveSparks = Math.max(0, liveSparks - 1);
		};
		const safetyNet = setTimeout(retire, durationMs + CLEANUP_GRACE_MS);
		pendingTimers.add(safetyNet);
		spark.addEventListener("animationend", retire, { once: true });
		spark.addEventListener("animationcancel", retire, { once: true });

		fragment.appendChild(spark);
		liveSparks += 1;
	}

	host.appendChild(fragment);
}

/**
 * Tear every visual down now: sparks, the layer, pending stagger timers.
 * Test teardown and nothing else — real plays retire themselves, and the
 * app never cancels a celebration mid-flight.
 */
export function resetEffects(): void {
	for (const timer of pendingTimers) clearTimeout(timer);
	pendingTimers.clear();
	layer?.remove();
	layer = null;
	liveSparks = 0;
}
