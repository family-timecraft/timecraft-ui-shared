import solid from "vite-plugin-solid";
import { defineConfig } from "vitest/config";

/**
 * Test config for `@timecraft/ui`.
 *
 * Why this file exists (approved as a Rule 6/7 config change, together with
 * its two dependencies):
 *
 * `tsconfig.json` deliberately keeps `"jsx": "preserve"`, mirroring the two
 * consuming apps — their builds transform JSX through vite-plugin-solid
 * rather than esbuild. Without that plugin, vitest cannot transform any
 * `.tsx` here at all (Vite rejects the file with "make sure to not set jsx
 * to preserve"), which is why the package's tests were previously limited to
 * pure logic and stylesheet contracts, with rendered behaviour proven
 * through the apps' suites instead.
 *
 * So the config wires up exactly what the apps already use: the Solid
 * plugin for JSX, and jsdom as the DOM the components render into. No
 * tsconfig change was needed, and the runtime versions match the apps'
 * (`vite-plugin-solid ^2.11.14`, `jsdom ^30.1.2`).
 */
export default defineConfig({
	plugins: [solid()],
	test: {
		environment: "jsdom",
	},
});
