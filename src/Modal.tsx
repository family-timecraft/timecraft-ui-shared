import { onCleanup, onMount, splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { isEscapeDismissal } from "./modal";
import { joinClasses } from "./className";
import "./Modal.css";

export type ModalProps = Omit<
	JSX.DialogHtmlAttributes<HTMLDialogElement>,
	"children" | "class" | "ref"
> & {
	/** Heading rendered as the dialog's `<h2>` and `aria-label`. */
	title: string;
	/**
	 * Sub-heading. Required rather than optional: the only modal today
	 * always renders one, and optionality would need a conditional that
	 * adds structure the current DOM does not have (Rule 2).
	 */
	description: string;
	/** Called when the modal should close — Escape, today. */
	onClose: () => void;
	/**
	 * Whether Escape may dismiss (defaults to yes). Pass `false` to freeze
	 * the modal while an action is in flight, which is what the exemplar
	 * does with its loading state.
	 */
	dismissable?: boolean;
	/** Extra classes for the `<dialog>` (the exemplar keeps a test hook). */
	class?: string;
	ref?: HTMLDialogElement | ((el: HTMLDialogElement) => void);
	children?: JSX.Element;
};

/**
 * Modal shell: a fixed overlay holding a native `<dialog open>`, the heading
 * pair, and the caller's body.
 *
 * - The backdrop stays purely visual — dismissal is explicit (Escape, or the
 *   caller's own buttons), so there is no mouse-only click handler, exactly
 *   as the exemplar had it. The Escape listener is attached for the
 *   component's lifetime and removed on cleanup.
 * - `<dialog open>` is unconditional because callers mount the whole modal
 *   behind a `<Show>` (both of them do), which is why there is no `open`
 *   prop; there is also no `footer` slot — the exemplar's action row must
 *   stay *inside* its `<form>` or its submit button would stop submitting,
 *   and no second modal exists to justify shipping an unused slot.
 * - `class` lands on the dialog (extra hooks); the shell's own classes come
 *   from Modal.css, which absorbed the app's four shell rules.
 */
export function Modal(props: ModalProps) {
	const [local, rest] = splitProps(props, [
		"title",
		"description",
		"onClose",
		"dismissable",
		"class",
		"ref",
		"children",
	]);

	onMount(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (isEscapeDismissal(event.key, local.dismissable)) local.onClose();
		};
		document.addEventListener("keydown", onKeyDown);
		onCleanup(() => document.removeEventListener("keydown", onKeyDown));
	});

	return (
		<div class="tc-modal-overlay">
			<dialog
				open
				ref={local.ref}
				class={joinClasses("tc-modal", local.class)}
				aria-label={local.title}
				{...rest}
			>
				<h2 class="tc-modal-title">{local.title}</h2>
				<p class="tc-modal-description">{local.description}</p>
				{local.children}
			</dialog>
		</div>
	);
}
