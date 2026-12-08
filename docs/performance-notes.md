# Build performance note

The current production build emits two warning-sized JavaScript chunks:

- `WebGLErrorBoundary` shared runtime: about 924 kB minified (244 kB gzip).
- `index` application and navigation runtime: about 523 kB minified (155 kB gzip).

The large shared runtime contains React Three Fiber, Drei, and Three.js, which power the portfolio's existing cinematic and interactive 3D scenes. The application runtime includes the welcome experience, navigation hub, and 3D orchestration. The direct portfolio sections are already loaded with React lazy imports and emitted as separate small chunks.

The warning remains because the shared 3D engine is used by the entry experience and the world, so splitting it further risks duplicating shared modules or delaying core scenes without removing the engine's payload. Keep the current code split unless a later change introduces a reliable 3D loading boundary and browser tests demonstrate the existing world still renders correctly.

The live browser smoke check also reports a `THREE.Clock` deprecation warning from the 3D runtime; no JavaScript console errors were observed. This warning originates in the shared rendering dependency path rather than portfolio code.
