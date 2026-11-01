import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { joinClasses } from "./className";
import "./ActionsRow.css";

export type ActionsRowProps = {
	ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
	class?: string;
	children?: JSX.Element;
} & Omit<JSX.HTMLAttributes<HTMLElement>, "class" | "ref" | "children">;

/**
 * Horizontal, wrapping toolbar for the buttons of a panel.
 *
 * Only the shared shape lives here (flex + wrap + the gap token). Per-view
 * spacing that differs between the apps' former `.actionsRow` rules stays in
 * those modules: they keep their own `margin-top`, and the desktop shell's
 * slightly wider 0.55rem gap is expressed as `--app-actions-gap` on its own
 * class, so the two never declare the same property.
 */
export function ActionsRow(props: ActionsRowProps) {
	const [local, rest] = splitProps(props, ["class", "ref", "children"]);

	return (
		<div
			ref={local.ref}
			class={joinClasses("tc-actions-row", local.class)}
			{...rest}
		>
			{local.children}
		</div>
	);
}
