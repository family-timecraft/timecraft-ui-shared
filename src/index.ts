/**
 * `@timecraft/ui` — shared SolidJS component barrel.
 *
 * Components land here in extraction phases (see `docs/README.md` for the
 * roadmap): Phase 1 Card/ActionsRow → Button → state displays → Field
 * family; Phase 2 DataTable/SortableTh → Modal → SelectField → TabBar.
 *
 * House contract for every export:
 * - token-first styles (`var(--app-*, var(--shared-fallback-*, literal))`)
 * - forward `ref` explicitly; compose props with `splitProps`/`mergeProps`
 * - spread unknown props to the root element so `data-testid` and native
 *   attributes reach the DOM untouched (both apps' tests rely on them)
 */
export { ActionsRow } from "./ActionsRow";
export type { ActionsRowProps } from "./ActionsRow";
export { Button } from "./Button";
export type { ButtonProps } from "./Button";
export type { ButtonType } from "./button";
export { Card } from "./Card";
export type { CardProps, CardSize } from "./Card";
export { CheckboxField, SelectField, TextField } from "./Field";
export type { FieldProps, SelectFieldProps } from "./Field";
export { Modal } from "./Modal";
export type { ModalProps } from "./Modal";
export { DataTable, SortableTh } from "./Table";
export type { DataTableProps, SortableThProps } from "./Table";
export { TabBar } from "./TabBar";
export type { TabBarProps, TabDefinition } from "./TabBar";
export {
	EmptyState,
	ErrorMessage,
	LoadingState,
	NoticeMessage,
} from "./StateMessage";
export type { StateMessageProps } from "./StateMessage";
