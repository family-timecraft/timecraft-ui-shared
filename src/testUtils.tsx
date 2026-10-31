import type { JSX } from "solid-js";
import { render } from "solid-js/web";

/**
 * Mount a component into a detached container for a test.
 *
 * Shared by the component suites in this package (the rendering setup the
 * apps also use: `render` from `solid-js/web` under jsdom — see
 * vitest.config.ts).
 */
export function mount(build: () => JSX.Element) {
	const container = document.createElement("div");
	document.body.appendChild(container);
	const dispose = render(build, container);
	return {
		container,
		/** Query within the mounted tree (type the result when you need members). */
		q: <T extends Element = Element>(selector: string) =>
			container.querySelector(selector) as T | null,
		cleanup: () => {
			dispose();
			container.remove();
		},
	};
}
