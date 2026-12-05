import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const workspaceRoot = path.resolve(projectRoot, '..');

async function buildStandalone() {
  const start = Date.now();
  const entryJs = path.join(projectRoot, 'src', 'main.js');
  const cssPath = path.join(projectRoot, 'src', 'style.css');
  const htmlPath = path.join(projectRoot, 'index.html');

  // Bundle JS + Three.js into a single self-contained IIFE (works seamlessly on file:// and http://)
  const jsResult = await build({
    entryPoints: [entryJs],
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2020'],
    write: false,
  });

  const bundledJs = jsResult.outputFiles[0].text;
  const cssRaw = fs.readFileSync(cssPath, 'utf8');
  const htmlRaw = fs.readFileSync(htmlPath, 'utf8');

  // Escape closing script tags safely if any appear inside string literals
  const safeJs = bundledJs.replace(/<\/script>/gi, '<\\/script>');

  // 使用函数替换避免 minified JS/CSS 中的 $& / $' / $` 被 String.prototype.replace 误展开！
  const standaloneHtml = htmlRaw
    .replace(
      /<link\s+rel="stylesheet"\s+href="\.\/src\/style\.css"\s*\/?>/i,
      () => `<style>\n${cssRaw}\n</style>`
    )
    .replace(
      /<script\s+type="module"\s+src="\.\/src\/main\.js"\s*><\/script>/i,
      () => `<script>\n${safeJs}\n</script>`
    );

  const distDir = path.join(projectRoot, 'dist');
  fs.mkdirSync(distDir, { recursive: true });

  const distOut = path.join(distDir, '虹桥春市.html');
  const rootOut = path.join(workspaceRoot, '虹桥春市.html');

  fs.writeFileSync(distOut, standaloneHtml, 'utf8');
  fs.writeFileSync(rootOut, standaloneHtml, 'utf8');

  const sizeKB = (Buffer.byteLength(standaloneHtml, 'utf8') / 1024).toFixed(1);
  console.log(`Built standalone HTML in ${Date.now() - start}ms (${sizeKB} KB):`);
  console.log(`  - ${distOut}`);
  console.log(`  - ${rootOut}`);
}

buildStandalone().catch((err) => {
  console.error(err);
  process.exit(1);
});
