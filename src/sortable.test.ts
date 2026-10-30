import { describe, expect, it } from "vitest";
import { resolveAriaSort, resolveSortLabel } from "./sortable";

describe("resolveSortLabel", () => {
	it("returns the bare label while the column is inactive", () => {
		expect(resolveSortLabel("Duration", false, "asc")).toBe("Duration");
		expect(resolveSortLabel("Duration", false, "desc")).toBe("Duration");
	});

	it("appends the direction arrow only when active", () => {
		expect(resolveSortLabel("Duration", true, "asc")).toBe("Duration ↑");
		expect(resolveSortLabel("Duration", true, "desc")).toBe("Duration ↓");
	});
});

describe("resolveAriaSort", () => {
	it("reports none for an inactive column", () => {
		expect(resolveAriaSort(false, "asc")).toBe("none");
		expect(resolveAriaSort(false, "desc")).toBe("none");
	});

	it("maps the sort order to ARIA's direction names", () => {
		expect(resolveAriaSort(true, "asc")).toBe("ascending");
		expect(resolveAriaSort(true, "desc")).toBe("descending");
	});
});
