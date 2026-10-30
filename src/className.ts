/**
 * Join class-name fragments, dropping `undefined` and empty entries.
 *
 * Shared by the components in this package so the "base class + optional
 * variant + caller class" order is identical everywhere (callers' classes
 * always come last, matching how the apps already merge module classes).
 */
export function joinClasses(...parts: Array<string | undefined>): string {
	return parts.filter((part): part is string => Boolean(part)).join(" ");
}
