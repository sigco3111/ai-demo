import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const name = path.basename(directory);
const teardown = path.resolve(directory, process.env.TEARDOWN_DIR || '.teardown');
const dependencies = process.env.TEARDOWN_DEPS
  ? path.resolve(directory, process.env.TEARDOWN_DEPS)
  : path.join(teardown, 'node_modules');
const output = path.join(directory, 'teardown-out');
execFileSync(process.execPath, [path.join(teardown, 'sims', 'build.mjs'), directory], {
  cwd: directory, env: {...process.env, TEARDOWN_DEPS: dependencies, TEARDOWN_OUT: output}, stdio: 'inherit',
});

const bundled = path.join(output, 'dist', `${name}.html`);
const licenses = [
  ['Teardown', path.join(teardown, 'LICENSE')],
  ['Three.js', path.join(dependencies, 'three/LICENSE')],
  ['Inter', path.join(dependencies, '@fontsource-variable/inter/LICENSE')],
  ['JetBrains Mono', path.join(dependencies, '@fontsource/jetbrains-mono/LICENSE')],
].map(([label, file]) => label + '\n' + fs.readFileSync(file, 'utf8')).join('\n\n');

const html = fs.readFileSync(bundled, 'utf8')
  .replace('<html lang="en">', '<html lang="ko">')
  .replace(`<title>${name}</title>`, [
    '<title>DJI AGRAS T50 · 농업 드론 3D 분해와 비행</title>',
    '<meta name="description" content="왼쪽 색인으로 DJI T50 농업 드론을 분해하고, 이륙·전진·살포·착륙 3D 애니메이션을 감상하세요.">',
    '<meta name="theme-color" content="#f3f6f6">',
    '<link rel="icon" href="data:,">',
  ].join('\n'))
  .replace('</head>', '<!-- Third-party licenses\n' + licenses.replaceAll('--', '—') + '\n-->\n</head>');
fs.mkdirSync(path.join(directory, 'dist'), {recursive: true});
fs.writeFileSync(path.join(directory, 'dist', 'index.html'), html);
console.log('dist/index.html · ' + (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB · 오프라인 단일 파일');
