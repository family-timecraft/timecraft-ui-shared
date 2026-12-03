/**
 * `@timecraft/ui` — shared SolidJS component barrel.
 *
 * Component order (see `docs/README.md` for scope): Card/ActionsRow →
 * Button → state displays → error displays → Field family → Logo;
 * DataTable/SortableTh → Modal → SelectField → TabBar → Tabs.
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
export type { ButtonSize, ButtonType, ButtonVariant } from "./button";
export { Card } from "./Card";
export type { CardProps } from "./Card";
export type { CardHeading, CardParagraphs, CardSize } from "./card";
export { FieldError, FormError } from "./ErrorDisplay";
export type { FieldErrorProps, FormErrorProps } from "./ErrorDisplay";
export {
	CheckboxField,
	RadioField,
	SelectField,
	TextArea,
	TextField,
} from "./Field";
export type {
	FieldProps,
	SelectFieldProps,
	TextAreaProps,
	TextFieldProps,
} from "./Field";
export { Logo } from "./Logo";
export type { LogoProps } from "./Logo";
export { Modal } from "./Modal";
export type { ModalProps } from "./Modal";
export { DataTable, SortableTh } from "./Table";
export type { DataTableProps, SortableThProps } from "./Table";
export { TabBar } from "./TabBar";
export type { TabBarProps, TabDefinition } from "./TabBar";
export { Tabs } from "./Tabs";
export type { TabsProps } from "./Tabs";
export {
	EmptyState,
	ErrorMessage,
	LoadingState,
	NoticeMessage,
} from "./StateMessage";
export type { StateMessageProps } from "./StateMessage";
export { Spinner } from "./Spinner";
export type { SpinnerProps } from "./Spinner";
