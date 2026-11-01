/**
 * Ambient declaration for stylesheet imports.
 *
 * Components import their own stylesheets (`import "./Card.css"`).
 * `vite/client` would provide this too, but `vite` is not a declared
 * dependency of this package, so the single shape used here is declared
 * instead of reaching for an undeclared type package.
 */
declare module "*.css";
