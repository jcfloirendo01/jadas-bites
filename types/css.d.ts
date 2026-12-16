// Global stylesheets are imported for their side effect (import "./globals.css").
// TypeScript 6 checks side-effect imports, so it needs to know .css files are modules.
declare module "*.css";
