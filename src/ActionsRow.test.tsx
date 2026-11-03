import { describe, expect, it } from "vitest";
import { ActionsRow } from "./ActionsRow";
import { mount } from "./testUtils";

describe("ActionsRow", () => {
	it("renders the toolbar class alone, so equal-height rows keep the stretch baseline", () => {
		const { q, cleanup } = mount(() => (
			<ActionsRow data-testid="row">
				<button type="button">One</button>
			</ActionsRow>
		));
		expect(q('[data-testid="row"]')?.className).toBe("tc-actions-row");
		cleanup();
	});

	it("adds the centering modifier only when a row asks for it", () => {
		const { q, cleanup } = mount(() => (
			<ActionsRow align="center" class="caller-row" data-testid="row">
				<button type="button">One</button>
			</ActionsRow>
		));
		expect(q('[data-testid="row"]')?.className).toBe(
			"tc-actions-row tc-actions-row--center caller-row",
		);
		cleanup();
	});
});
