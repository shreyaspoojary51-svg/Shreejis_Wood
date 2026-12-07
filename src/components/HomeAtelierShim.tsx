/**
 * Homepage-only entry point for the interactive 3D atelier.
 *
 * vite.config.ts redirects the `./WoodJoineryAtelier3D` import made by
 * HomePage.tsx to this file. The homepage therefore renders the viewport-aware
 * wrapper, which downloads the Three.js scene only when the visitor scrolls
 * near the section and releases the WebGL context when it is out of view.
 *
 * Every other importer (including ViewportAtelier3D's own lazy import)
 * resolves to the real scene module unchanged.
 */
export { ViewportAtelier3D as WoodJoineryAtelier3D } from './ViewportAtelier3D';
