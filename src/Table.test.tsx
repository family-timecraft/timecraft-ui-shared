import { describe, expect, it } from "vitest";
import { DataTable, SortableTh } from "./Table";
import { mount } from "./testUtils";

describe("DataTable", () => {
	it("renders the table with the caller's class and testid", () => {
		const { q, cleanup } = mount(() => (
			<DataTable class="styles-table" data-testid="details-table">
				<caption>Rows</caption>
			</DataTable>
		));
		const table = q('[data-testid="details-table"]');
		expect(table?.tagName).toBe("TABLE");
		expect(table?.getAttribute("class")).toBe("styles-table");
		expect(table?.querySelector("caption")?.textContent).toBe("Rows");
		cleanup();
	});

	it("has no wrapper unless wrapClass is given", () => {
		const { container, cleanup } = mount(() => (
			<DataTable>
				<tbody />
			</DataTable>
		));
		expect(container.firstElementChild?.tagName).toBe("TABLE");
		expect(container.children).toHaveLength(1);
		cleanup();
	});

	it("wraps in the caller's scroll div when wrapClass is supplied", () => {
		const { q, cleanup } = mount(() => (
			<DataTable wrapClass="styles-tableWrap" data-testid="rules-table">
				<tbody />
			</DataTable>
		));
		const table = q('[data-testid="rules-table"]');
		const wrapper = table?.parentElement;
		expect(wrapper?.tagName).toBe("DIV");
		expect(wrapper?.getAttribute("class")).toBe("styles-tableWrap");
		expect(wrapper?.querySelector("table")).not.toBeNull();
		cleanup();
	});
});

describe("SortableTh", () => {
	it("maps every sort state to the right aria-sort", () => {
		const ariaSort = (active: boolean, order: "asc" | "desc") => {
			const { q, cleanup } = mount(() => (
				<SortableTh
					data-testid="th"
					label="Duration"
					active={active}
					order={order}
				/>
			));
			const value =
				q('[data-testid="th"]')?.parentElement?.getAttribute("aria-sort");
			cleanup();
			return value;
		};
		expect(ariaSort(false, "asc")).toBe("none");
		expect(ariaSort(true, "asc")).toBe("ascending");
		expect(ariaSort(true, "desc")).toBe("descending");
	});

	it("keeps the testid and click on the button, and arrows only while active", () => {
		let clicks = 0;
		const { q, cleanup } = mount(() => (
			<SortableTh
				data-testid="details-sort-totalMs"
				label="Duration"
				active
				order="desc"
				onClick={() => (clicks += 1)}
			/>
		));
		const inner = q('[data-testid="details-sort-totalMs"]');
		const cell = inner?.parentElement;
		expect(inner?.tagName).toBe("BUTTON");
		expect(cell?.tagName).toBe("TH");
		expect(inner?.textContent).toBe("Duration ↓");
		inner?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
		expect(clicks).toBe(1);
		cleanup();

		const idle = mount(() => (
			<SortableTh
				data-testid="th"
				label="Duration"
				active={false}
				order="asc"
			/>
		));
		expect(idle.q('[data-testid="th"]')?.textContent).toBe("Duration");
		idle.cleanup();
	});
});
