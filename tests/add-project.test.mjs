import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  appendProject, readHomeProjects, readReadmeProjects, README_TABLE_HEADER,
} from '../scripts/add-project.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const homeHtml = readFileSync(root + 'index.html', 'utf8');
const readmeMd = readFileSync(root + 'README.md', 'utf8');

const sample = {
  dir: 'sample-project',
  title: 'Sample',
  tag: 'TAG',
  summary: '一句话简介',
  desc: '两三句速览。',
};

const fixtureHome = '<div class="grid"><div class="card"><a class="badge cover" href="./existing/index.html">预览</a></div></div>';
function fixtureReadme(mode = 'four-col', existing = true) {
  const configs = {
    'four-col': {
      header: '| 项目名称 | 一句话简介 | 预览 | 详细文档 |',
      sep: '| --- | --- | --- | --- |',
      row: '| 既有示例项目 | 简介 | [在线](https://example.com/) | [README](./existing/README.md) |',
    },
    'five-col': {
      header: '| 截图 | 项目名称 | 一句话简介 | 预览 | 详细文档 |',
      sep: '| --- | --- | --- | --- | --- |',
      row: '| 待补截图 | 既有示例项目 | 简介 | [在线](https://example.com/) | [README](./existing/README.md) |',
    },
    'two-col': {
      header: README_TABLE_HEADER,
      sep: '| --- | --- |',
      row: '| 待补截图 | <strong>既有示例项目</strong><br>简介<br>[在线](https://example.com/) · [README](./existing/README.md) |',
    },
  };
  const cfg = configs[mode];
  return [cfg.header, cfg.sep, ...(existing ? [cfg.row] : []), '', '---', '', '## 新增项目'].join('\n');
}

for (const mode of ['four-col', 'five-col', 'two-col']) {
  const cols = mode === 'two-col' ? 2 : mode === 'five-col' ? 5 : 4;
  test(`兼容${cols}列表格，保持原有项目顺序并追加末尾`, () => {
    const readmeMd = fixtureReadme(mode);
    assert.deepEqual(readReadmeProjects(readmeMd), ['existing']);
    const result = appendProject({ homeHtml: fixtureHome, readmeMd, project: sample });
    assert.deepEqual(readReadmeProjects(result.readmeMd), ['existing', sample.dir]);
    const row = result.readmeMd.split('\n').find((line) => line.includes('[README](./sample-project/README.md)'));
    assert.equal(row.split('|').length - 2, cols);
    if (mode === 'two-col') {
      assert.ok(row.startsWith('| 待补截图 | <strong>Sample</strong><br>一句话简介<br>[在线](https://fanhuayishiy.github.io/ai-demo/sample-project/) · [README](./sample-project/README.md) |'));
    } else {
      assert.ok(row.includes(`| ${sample.title} |`));
      if (mode === 'five-col') assert.ok(row.startsWith('| 待补截图 |'));
    }
    assert.doesNotMatch(result.homeHtml, /class="project-shot"/u);
  });
}

test('两列截图表格为空时，第一条项目紧跟分隔行', () => {
  const result = appendProject({ homeHtml: '<div class="grid"></div>', readmeMd: fixtureReadme('two-col', false), project: sample });
  assert.match(result.readmeMd, /\| --- \| --- \|\n\| 待补截图 \| <strong>Sample<\/strong><br>/u);
});

test('两列表格可选截图生成卡片图片和240x135表格预览，并转义标题', () => {
  const title = 'Sample "A" & <B> \'C\'';
  const screenshot = './assets/project-thumbnails/sample-project.webp';
  const result = appendProject({ homeHtml: fixtureHome, readmeMd: fixtureReadme('two-col'), project: { ...sample, title, screenshot } });
  const alt = 'Sample &quot;A&quot; &amp; &lt;B&gt; &#39;C&#39;';
  assert.ok(result.homeHtml.includes(`<img class="project-shot" src="${screenshot}" width="640" height="360" loading="lazy" decoding="async" alt="${alt}">`));
  assert.ok(result.readmeMd.includes(`<a href="${screenshot}"><img src="${screenshot}" width="240" height="135" alt="${alt}"></a>`));
  assert.ok(result.readmeMd.includes(`<strong>${alt}</strong><br>${sample.summary}<br>[在线](https://fanhuayishiy.github.io/ai-demo/sample-project/) · [README](./sample-project/README.md)`));
  assert.deepEqual(readHomeProjects(result.homeHtml), ['existing', sample.dir]);
  assert.deepEqual(readReadmeProjects(result.readmeMd), ['existing', sample.dir]);
});

test('旧五列表格仍支持320x180预览兼容', () => {
  const title = 'Sample "A" & <B> \'C\'';
  const screenshot = './assets/project-thumbnails/sample-project.webp';
  const result = appendProject({ homeHtml: fixtureHome, readmeMd: fixtureReadme('five-col'), project: { ...sample, title, screenshot } });
  const alt = 'Sample &quot;A&quot; &amp; &lt;B&gt; &#39;C&#39;';
  assert.ok(result.readmeMd.includes(`<a href="${screenshot}"><img src="${screenshot}" width="320" height="180" alt="${alt}"></a>`));
  assert.ok(result.readmeMd.includes(`| ${title} |`));
});

test('旧表格仍可为卡片提供截图，且保留四列格式', () => {
  const result = appendProject({ homeHtml: fixtureHome, readmeMd: fixtureReadme('four-col'), project: { ...sample, screenshot: 'assets/project-thumbnails/sample.png' } });
  assert.match(result.homeHtml, /src="assets\/project-thumbnails\/sample\.png"/u);
  assert.match(result.readmeMd, /\| Sample \| 一句话简介 \| \[在线\]/u);
});

test('拒绝远程、绝对、穿越目录和非图片截图路径', () => {
  for (const screenshot of ['https://example.com/a.png', '//example.com/a.png', '/assets/a.png', 'C:/a.png', '../a.png', './assets/../a.png', './assets/%2e%2e/a.png', './assets/a%2fb.png', './assets\\a.png', './assets/a.html', './assets/a.png?x=1', './assets/a.png#x', './assets/a.png" onerror="alert(1)', './assets/a\n.png']) {
    assert.throws(() => appendProject({ homeHtml: fixtureHome, readmeMd: fixtureReadme(), project: { ...sample, screenshot } }), /截图路径/u, screenshot);
  }
});

test('首页卡片顺序与 README 索引顺序完全一致，且根 README 不再冗余堆叠项目速览', () => {
  const home = readHomeProjects(homeHtml);
  const readme = readReadmeProjects(readmeMd);
  assert.deepEqual(home, readme, '首页卡片与「项目列表」必须同序，新项目只能追加到末尾');
  assert.equal(readmeMd.includes('## 项目速览'), false, '根 README 应保持精简，不再包含「项目速览」段落');
  const overviews = [...readmeMd.matchAll(/^## ([a-z0-9-]+) — /gmu)].map(match => match[1]);
  assert.equal(overviews.length, 0, '根 README 不再重复展开逐项目速览小节');
});

test('每个首页卡片都有对应的项目目录与 README', () => {
  const { existsSync } = process.getBuiltinModule('node:fs');
  for (const dir of readHomeProjects(homeHtml)) {
    assert.ok(existsSync(root + dir), `缺少项目目录 ${dir}`);
    assert.ok(existsSync(root + dir + '/README.md'), `缺少 ${dir}/README.md`);
  }
});

test('新项目被追加到卡片与表格的最后一位', () => {
  const { homeHtml: home, readmeMd: readme } = appendProject({
    homeHtml, readmeMd, project: sample,
  });
  const homeDirs = readHomeProjects(home);
  const readmeDirs = readReadmeProjects(readme);
  assert.equal(homeDirs.at(-1), sample.dir);
  assert.equal(readmeDirs.at(-1), sample.dir);
  assert.deepEqual(homeDirs, readmeDirs);
  // 既有项目一位都不许动
  assert.deepEqual(homeDirs.slice(0, -1), readHomeProjects(homeHtml));
});

test('新项目列表行包含项目名称、在线预览与项目 README 链接，且不向根 README 追加速览段落', () => {
  const { readmeMd: readme } = appendProject({ homeHtml, readmeMd, project: sample });
  const row = readme.split(/\r?\n/u).find((line) => line.includes(`[README](./${sample.dir}/README.md)`));
  assert.ok(row);
  assert.ok(row.includes(`<strong>${sample.title}</strong>`));
  assert.match(row, /\[在线\]\(https:\/\/fanhuayishiy\.github\.io\/ai-demo\/sample-project\/\)/u);
  assert.match(row, /\[README\]\(\.\/sample-project\/README\.md\)/u);
  assert.equal(readme.includes('## sample-project — Sample'), false);
});

test('重复追加同一个项目会被拒绝', () => {
  const once = appendProject({ homeHtml, readmeMd, project: sample });
  assert.throws(() => appendProject({ homeHtml: once.homeHtml, readmeMd: once.readmeMd, project: sample }), /已存在/u);
});

test('预览路径必须落在本项目目录内', () => {
  assert.throws(() => appendProject({
    homeHtml, readmeMd, project: { ...sample, preview: './other/index.html' },
  }), /预览路径/u);
});

test('项目目录名必须是小写 kebab-case', () => {
  assert.throws(() => appendProject({
    homeHtml, readmeMd, project: { ...sample, dir: 'Bad_Name' },
  }), /kebab-case/u);
});

test('缺少必填字段会被拒绝', () => {
  assert.throws(() => appendProject({
    homeHtml, readmeMd, project: { ...sample, summary: '  ' },
  }), /缺少字段 summary/u);
});

test('追加后的首页仍是可解析的 HTML，卡片带 badge cover 两个 class', () => {
  const { homeHtml: home } = appendProject({ homeHtml, readmeMd, project: sample });
  assert.match(home, /<a class="badge cover" href="\.\/sample-project\/index\.html">/u);
  assert.equal((home.match(/<div class="card">/gu) ?? []).length, readHomeProjects(home).length);
});

test('传入 model 时自动把 AI 模型信息体现到标签和简介中且不重复拼接', () => {
  const { homeHtml: home, readmeMd: readme } = appendProject({
    homeHtml: fixtureHome,
    readmeMd: fixtureReadme('two-col'),
    project: {
      ...sample,
      model: 'Gemini 4 Neon',
      summary: '纯代码生成的三维建筑。',
    },
  });
  assert.ok(home.includes('<div class="tag">TAG / GEMINI 4 NEON</div>'));
  assert.ok(home.includes('<p>纯代码生成的三维建筑（Gemini 4 Neon 生成）。</p>'));
  assert.ok(readme.includes('<strong>Sample</strong><br>纯代码生成的三维建筑（Gemini 4 Neon 生成）。<br>[在线]'));

  // 文本已含模型名时不重复附加
  const already = appendProject({
    homeHtml: fixtureHome,
    readmeMd: fixtureReadme('two-col'),
    project: {
      ...sample,
      tag: 'THREE.JS / GEMINI 4 NEON',
      model: 'Gemini 4 Neon',
      summary: '已注明（Gemini 4 Neon 生成）。',
    },
  });
  assert.equal((already.homeHtml.match(/GEMINI 4 NEON/gu) ?? []).length, 1);
  assert.equal((already.readmeMd.match(/Gemini 4 Neon/gu) ?? []).length, 1);
});
