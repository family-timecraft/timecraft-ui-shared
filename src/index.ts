/**
 * `@timecraft/ui` — shared SolidJS component barrel.
 *
 * Component order (see `docs/README.md` for scope): Card/ActionsRow →
 * Button → state displays → error displays → Field family → Logo;
 * DataTable/SortableTh → Modal → SelectField → TabBar → Tabs; effects
 * engine (`configureEffects`/`playEffect`) last — mechanism only, each
 * app owns its preset catalog and event mapping.
 *
 * House contract for every export:
 * - token-first styles (`var(--app-*, var(--shared-fallback-*, literal))`)
 * - forward `ref` explicitly; compose props with `splitProps`/`mergeProps`
 * - spread unknown props to the root element so `data-testid` and native
 *   attributes reach the DOM untouched (both apps' tests rely on them)
 */

export type { ActionsRowProps } from "./ActionsRow";
export { ActionsRow } from "./ActionsRow";
export type { ButtonProps } from "./Button";
export { Button } from "./Button";
export type { ButtonSize, ButtonType, ButtonVariant } from "./button";
export type { CardProps } from "./Card";
export { Card } from "./Card";
export type { CardHeading, CardParagraphs, CardSize } from "./card";
export type { FieldErrorProps, FormErrorProps } from "./ErrorDisplay";
export { FieldError, FormError } from "./ErrorDisplay";
export {
	configureEffects,
	getEffectPreset,
	getEffectPresets,
	playEffect,
	resetEffects,
} from "./effects/engine";
export type { EffectPreset } from "./effects/presets";
export { EFFECT_DEFAULTS } from "./effects/presets";
export type {
	FieldProps,
	SelectFieldProps,
	TextAreaProps,
	TextFieldProps,
} from "./Field";
export {
	CheckboxField,
	RadioField,
	SelectField,
	TextArea,
	TextField,
} from "./Field";
export type { LogoProps } from "./Logo";
export { Logo } from "./Logo";
export type { ModalProps } from "./Modal";
export { Modal } from "./Modal";
export type { SpinnerProps } from "./Spinner";
export { Spinner } from "./Spinner";
export type { StateMessageProps } from "./StateMessage";
export {
	EmptyState,
	ErrorMessage,
	LoadingState,
	NoticeMessage,
} from "./StateMessage";
export type { TabBarProps, TabDefinition } from "./TabBar";
export { TabBar } from "./TabBar";
export type { DataTableProps, SortableThProps } from "./Table";
export { DataTable, SortableTh } from "./Table";
export type { TabsProps } from "./Tabs";
export { Tabs } from "./Tabs";
