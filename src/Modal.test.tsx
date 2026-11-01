import { describe, expect, it, vi } from "vitest";
import { Modal } from "./Modal";
import { mount } from "./testUtils";

function pressEscape() {
	document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
}

function openModal(onClose: () => void, dismissable?: boolean) {
	return mount(() => (
		<Modal
			title="Enter Admin Mode"
			description="Unlock administrative actions."
			onClose={onClose}
			dismissable={dismissable}
		>
			<form data-testid="body" />
		</Modal>
	));
}

describe("Modal", () => {
	it("renders the shell: overlay, an open dialog, the heading pair and the body", () => {
		const { container, q, cleanup } = openModal(() => {});
		expect(container.firstElementChild?.getAttribute("class")).toBe(
			"tc-modal-overlay",
		);
		const dialog = container.querySelector("dialog");
		expect(dialog?.hasAttribute("open")).toBe(true);
		expect(dialog?.getAttribute("aria-label")).toBe("Enter Admin Mode");
		expect(dialog?.getAttribute("class")).toContain("tc-modal");
		expect(dialog?.querySelector("h2")?.textContent).toBe("Enter Admin Mode");
		expect(dialog?.querySelector("p")?.textContent).toBe(
			"Unlock administrative actions.",
		);
		expect(q('[data-testid="body"]')).not.toBeNull();
		cleanup();
	});

	it("keeps the caller's extra class on the dialog (the exemplar's test hook)", () => {
		const { container, cleanup } = mount(() => (
			<Modal
				title="t"
				description="d"
				class="admin-password-modal"
				onClose={() => {}}
			>
				<span data-testid="hook-body" />
			</Modal>
		));
		const dialog = container.querySelector("dialog");
		expect(dialog?.getAttribute("class")).toContain("admin-password-modal");
		cleanup();
	});

	it("dismisses on Escape while dismissable", () => {
		const onClose = vi.fn();
		const { cleanup } = openModal(onClose);
		pressEscape();
		expect(onClose).toHaveBeenCalledTimes(1);
		cleanup();
	});

	it("keeps Escape inert while frozen mid-action", () => {
		const onClose = vi.fn();
		const { cleanup } = openModal(onClose, false);
		pressEscape();
		expect(onClose).not.toHaveBeenCalled();
		cleanup();
	});

	it("stops listening once disposed", () => {
		const onClose = vi.fn();
		const first = openModal(onClose);
		pressEscape();
		expect(onClose).toHaveBeenCalledTimes(1);
		first.cleanup();

		pressEscape();
		expect(onClose).toHaveBeenCalledTimes(1);
	});
});
