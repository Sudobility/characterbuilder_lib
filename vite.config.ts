import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const r = (rel: string) => fileURLToPath(new URL(rel, import.meta.url));

export default defineConfig({
  build: {
    lib: {
      entry: r('src/index.ts'),
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      external: [
        // Externalize react AND its subpaths (react/jsx-runtime,
        // react/jsx-dev-runtime), not just bare "react". Bundling the JSX
        // runtime in emits an esbuild `__require("react")` named require that
        // Metro cannot resolve ("Unknown named module: react") in the React
        // Native consumer (characterbuilder_app_rn). Matched via regex so every
        // subpath stays external.
        /^react(\/|$)/,
        /^@tanstack\/react-query(\/|$)/,
        /^zustand(\/|$)/,
        '@sudobility/characterbuilder_types',
        '@sudobility/characterbuilder_client',
        '@sudobility/routing',
      ],
    },
    sourcemap: true,
    minify: false,
  },
});
