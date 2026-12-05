import { defineConfig, Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Copies the single-file bundle to root `iPhone-Duo.html` and ensures
 * classic-script compatibility on `file://` if needed.
 */
function emitRootSingleHtml(): Plugin {
  return {
    name: 'emit-root-single-html',
    closeBundle() {
      const builtPath = path.resolve(__dirname, 'dist-single/index.html');
      const targetPath = path.resolve(__dirname, 'iPhone-Duo.html');
      if (fs.existsSync(builtPath)) {
        let html = fs.readFileSync(builtPath, 'utf-8');
        // Replace <script type="module" crossorigin> with classic defer-safe inline script
        // since Rollup format is iife, ensuring 100% file:// compatibility across all browsers.
        html = html.replace(/<script\s+type="module"[^>]*>/gi, '<script>');
        fs.writeFileSync(targetPath, html, 'utf-8');
        console.log(`\n[build:single] Generated standalone HTML -> ${targetPath} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [
    viteSingleFile({
      removeViteModuleLoader: true
    }),
    emitRootSingleHtml()
  ],
  build: {
    outDir: 'dist-single',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2020',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true
      }
    }
  }
});
