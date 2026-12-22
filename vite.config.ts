import { defineConfig, loadEnv, type Plugin } from 'vite';
import { federation } from '@module-federation/vite';

/**
 * In dev, the library's dev server compiles its components for React Refresh, which
 * expects the host page to install the refresh "preamble" first. Load it from the
 * library server so its components run (and hot-reload) inside the admin.
 * Production builds of the library do not need this.
 */
function wcLibraryRefreshPreamble(remoteEntryUrl: string): Plugin {
  const libraryBase = remoteEntryUrl.replace(/remoteEntry\.js(\?.*)?$/, '');
  return {
    name: 'wc-library-refresh-preamble',
    apply: 'serve',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          attrs: { type: 'module' },
          injectTo: 'head-prepend',
          children: [
            `import { injectIntoGlobalHook } from "${libraryBase}@react-refresh";`,
            'injectIntoGlobalHook(window);',
            'window.$RefreshReg$ = () => {};',
            'window.$RefreshSig$ = () => (type) => type;',
            'window.__vite_plugin_react_preamble_installed__ = true;',
          ].join('\n'),
        },
      ];
    },
  };
}

/**
 * The library reads its runtime settings (VITE_API_URL, VITE_TENANT_NAME, ...) from
 * `window._env_`, like its Docker env.sh does. Publish the admin's VITE_* variables there
 * so the library components talk to the backend configured in the admin's .env.
 */
function wcLibraryRuntimeEnv(env: Record<string, string>): Plugin {
  const runtimeEnv = Object.fromEntries(Object.entries(env).filter(([key]) => key.startsWith('VITE_')));
  return {
    name: 'wc-library-runtime-env',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          injectTo: 'head-prepend',
          children: `window._env_ = Object.assign(${JSON.stringify(runtimeEnv)}, window._env_ || {});`,
        },
      ];
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  // Shared OctoSuite web component library (Docker-wc-library), served on port 3003 by default.
  const wcLibraryUrl = env.VITE_WC_LIB_URL || 'http://localhost:3003/wc/remoteEntry.js';

  return {
    server: {
      port: 3002,
      strictPort: true,
      host: '0.0.0.0',
    },
    preview: {
      port: 3002,
      strictPort: true,
    },
    plugins: [
      wcLibraryRuntimeEnv(env),
      wcLibraryRefreshPreamble(wcLibraryUrl),
      federation({
        name: 'octosuite_admin',
        dts: false,
        remotes: {
          web_component_library: {
            type: 'module',
            name: 'web_component_library',
            entry: wcLibraryUrl,
          },
        },
        shared: {
          react: { singleton: true },
          'react-dom': { singleton: true },
          'react/jsx-runtime': { singleton: true },
          'react/jsx-dev-runtime': { singleton: true },
          zustand: { singleton: true },
          recharts: { singleton: true },
        },
      }),
    ],
    build: {
      outDir: 'dist',
      sourcemap: false,
      target: 'esnext',
      rollupOptions: {
        onwarn(warning, warn) {
          if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('"use client"')) {
            return;
          }
          warn(warning);
        },
      },
    },
  };
});
