import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import dts from 'vite-plugin-dts'
import { resolve } from 'path'

const dirname = import.meta.dirname

export default defineConfig(({ command }) => ({
  resolve: {
    alias: { '@': resolve(dirname, 'src') },
  },
  define:
    command === 'build'
      ? { 'process.env.NODE_ENV': 'process.env.NODE_ENV' }
      : undefined,
  plugins: [
    react(),
    tailwindcss(),
    dts({
      tsconfigPath: resolve(dirname, 'tsconfig.app.json'),
      exclude: ['src/main.tsx', 'src/App.tsx', 'src/App.css', 'src/tests/', 'src/stories/', 'src/demo/', 'src/lib/'],
    }),
  ],
  build: {
    lib: {
      entry: resolve(dirname, 'src/index.ts'),
      name: 'ui-primitives',
      formats: ['es', 'cjs'],
      fileName: 'ui-primitives',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
  },
}))
