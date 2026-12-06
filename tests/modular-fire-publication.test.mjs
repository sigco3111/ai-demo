import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'parse5';
import { discoverPreviews } from '../scripts/prepare-pages.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const existingPreviews = [
  'habitat-interactive-home/dist/index.html',
  'orbit-heatpump-washer-dryer/dist/index.html',
  'boeing-787-digital-twin/dist/index.html',
  'sunny-side-kindergarten/dist/index.html',
  'hydrogen-energy-system/index.html',
  'campus-3d-dashboard/index.html',
  'mcb-2p-c16-blender-animation/index.html',
  'voxel-construction-site/preview.html',
  'voxel-ramen-stall/preview.html',
  'sakura-station-corner/dist/index.html',
  'sanfang-qixiang-atlas/dist/index.html',
  'terra-728-tractor-blender-animation/index.html',
  'sunset-flight-study/dist/index.html',
  'warehouse-demo/dist/client/index.html',
];
const firePreview = 'modular-fire-response/dist/index.html';
const fireTitle = 'FIRELINK · 分布式智能消防';
const roadsterPreview = 'roadster-escape-toll/index.html';
const roadsterTitle = 'Roadster 逃离收费站';
const oceanPreview = 'ocean-shallows/index.html';
const oceanTitle = '浅海 · Ocean Shallows';
const shipPreview = 'ship-in-a-bottle/index.html';
const shipTitle = '瓶中沧海 · 前进·梅利号';
const cubePreview = 'rubiks-cube-lab/index.html';
const cubeTitle = '三阶魔方实验室 · CUBE / LAB';
const portPreview = 'miniature-port/index.html';
const portTitle = '微缩港口 · Golden Hour Miniature Port';
const keyboardPreview = 'atelier-104/dist/index.html';
const keyboardTitle = 'ATELIER 104 · 机械键盘工作台';
const rainPreview = 'cyber-rain-district/index.html';
const rainTitle = '雨港 · 霓虹夜';
const basilicaPreview = 'sagrada-familia/index.html';
const basilicaTitle = 'Sagrada Família · 圣家堂建造时间线';
const townPreview = 'songfeng-town/dist/index.html';
const townTitle = '松风镇 · 体素乡村漫步';
const shipyardPreview = 'steel-tide-shipyard/dist/index.html';
const shipyardTitle = '钢潮入海 · 航母建造体素船厂';
const pianoPreview = 'largo-piano/index.html';
const pianoTitle = 'LARGO · 看键跟弹';
const trafficPreview = 'smart-traffic-intersection/dist/index.html';
const trafficTitle = '路序 · 智能交通路口';
const spiderPreview = 'spider-teardown/dist/index.html';
const spiderTitle = '机器人蜘蛛 · 八足拆解实验室';
const rexPreview = 'tyrant-rex/dist/index.html';
const rexTitle = 'TYRANT RX-01 · 机械霸王龙拆解档案';
const starshipPreview = 'starship-atlas/dist/index.html';
const starshipTitle = '星舰档案 · 第十五次飞行';
const dataCenterPreview = 'data-center-dashboard/index.html';
const dataCenterTitle = 'DC-01 · 机房运行态势';
const moltenPreview = 'molten-salt-tower/index.html';
const moltenTitle = '熔盐塔式发电站可视化';
const offroadPreview = 'offroad-expedition-4x4/index.html';
const offroadTitle = '荒野行者 · 复古四驱探险车';
const agrasPreview = 'agras-t50-teardown/dist/index.html';
const agrasTitle = 'DJI AGRAS T50 · 农业无人机 3D 拆解与飞行';
const chongqingPreview = 'chongqing-8d-rain-box/dist/index.html';
const chongqingTitle = '重庆 8D 山城雨夜微缩沙盘 · CHONGQING 8D RAIN BOX';
const qiniandianPreview = 'temple-of-heaven-qiniandian/dist/index.html';
const qiniandianTitle = '北京天坛 · 祈年殿';
const horizonPreview = 'horizon-05-helicopter/index.html';
const horizonTitle = '地平线 05 · 现代双发直升机';
const koiPondPreview = 'interactive-koi-pond/dist/index.html';
const koiPondTitle = '互动 3D 锦鲤池';
const wonderlightPreview = 'wonderlight-voxel-park/index.html';
const wonderlightTitle = '奇光乐园 · 浮空岛像素风游乐园';
const suitcasePreview = 'style-collector-suitcase/dist/index.html';
const suitcaseTitle = '画风收藏箱 · 四画风微缩旅行箱';
const sunsetCliffRvPreview = 'sunset-cliff-rv-diorama/dist/index.html';
const sunsetCliffRvTitle = '黄昏海崖房车营地 · 三渲二微缩景观';
const marineRanchPreview = 'offshore-marine-ranch/index.html';
const marineRanchTitle = '风渔共生 · 海上牧场立体沙盘';
const celestiaPreview = 'genshin-celestia/index.html';
const celestiaTitle = '原神 · 天空岛 Celestia';
const hongqiaoPreview = 'hongqiao-chunshi/dist/index.html';
const hongqiaoTitle = '虹桥春市 · 汴河三维体素长卷';
const airMailPreview = 'air-mail-skyship/index.html';
const airMailTitle = 'Air Mail · 浮空邮船';
const cologneCathedralPreview = 'cologne-cathedral/index.html';
const cologneCathedralTitle = '科隆大教堂 · Kölner Dom';
const iphoneDuoPreview = 'iphone-duo/dist/index.html';
const iphoneDuoTitle = 'DUO · 折叠之境 — iPhone Duo 3D 交互展示';
const theropodHallPreview = 'theropod-skeleton-hall/index.html';
const theropodHallTitle = '自然历史博物馆 · 兽脚类骨架展厅';
const cassetteWalkmanPreview = 'cassette-walkman/index.html';
const cassetteWalkmanTitle = 'FIELD TP-01 · 3D 便携磁带随身听';
const mochiFoundryPreview = 'mochi-foundry/index.html';
const mochiFoundryTitle = 'MOCHI FOUNDRY 星光工坊 · 匠人版';
const apolloRoverPreview = 'apollo-lunar-rover/index.html';
const apolloRoverTitle = '阿波罗月球车 · NASA LRV';
const tiangongPreview = 'tiangong-space-station/dist/index.html';
const tiangongTitle = '天宫空间站 · 高精度模块化 3D 数字孪生';
// 新项目一律追加到末尾，所以这个列表只会在尾部增长。
const appendedPreviews = [firePreview, roadsterPreview, oceanPreview, shipPreview, cubePreview, portPreview, keyboardPreview, rainPreview, basilicaPreview, townPreview, shipyardPreview, pianoPreview, trafficPreview, spiderPreview, rexPreview, starshipPreview, dataCenterPreview, moltenPreview, offroadPreview, agrasPreview, chongqingPreview, qiniandianPreview, horizonPreview, koiPondPreview, wonderlightPreview, suitcasePreview, sunsetCliffRvPreview, marineRanchPreview, celestiaPreview, hongqiaoPreview, airMailPreview, cologneCathedralPreview, iphoneDuoPreview, theropodHallPreview, cassetteWalkmanPreview, mochiFoundryPreview, apolloRoverPreview, tiangongPreview];

function* walk(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* walk(child);
}

const attribute = (node, name) => node?.attrs?.find(attr => attr.name === name)?.value;
const hasClass = (node, name) => (attribute(node, 'class') ?? '').split(/\s+/u).includes(name);
const text = node => [...walk(node)].filter(child => child.nodeName === '#text').map(child => child.value).join('').trim();
const nodes = [...walk(parse(html))];

/** 按标题取卡片，而不是按位置——位置会随新项目追加而变。 */
function cardByTitle(title) {
  const card = nodes.filter(node => hasClass(node, 'card'))
    .find(node => text([...walk(node)].find(child => child.tagName === 'h2')) === title);
  assert.ok(card, `首页缺少标题为「${title}」的卡片`);
  return [...walk(card)];
}

/** 卡片内的可交互预览链接。 */
function coverHref(cardNodes) {
  return attribute(cardNodes.find(node => node.tagName === 'a' && hasClass(node, 'badge') && hasClass(node, 'cover')), 'href');
}

test('collection appends new previews in the indexed order after the fourteen original pages', () => {
  assert.deepEqual(discoverPreviews(html), [...existingPreviews, ...appendedPreviews]);
});

test('homepage metadata advertises the number of runnable projects', () => {
  const description = nodes.find(node => node.tagName === 'meta' && attribute(node, 'name') === 'description');
  const count = /(?:^|\D)(\d+) 个可运行项目/u.exec(attribute(description, 'content'));
  assert.equal(Number(count?.[1]), existingPreviews.length + appendedPreviews.length);
});

test('Roadster card presents an offline mini-game with preview and prompt links', () => {
  const cardNodes = cardByTitle(roadsterTitle);
  const preview = cardNodes.find(node => node.tagName === 'a' && hasClass(node, 'badge') && hasClass(node, 'cover'));
  assert.equal(attribute(preview, 'href'), `./${roadsterPreview}`);
  const prompt = cardNodes.find(node => node.tagName === 'a' && hasClass(node, 'prompt-link'));
  assert.equal(attribute(prompt, 'href'), 'https://github.com/fanhuayishiy/ai-demo/blob/main/roadster-escape-toll/README.md');
  assert.equal(attribute(prompt, 'target'), '_blank');
  for (const rel of ['noopener', 'noreferrer']) assert.ok(attribute(prompt, 'rel').split(/\s+/u).includes(rel));
  const description = text(cardNodes.find(node => node.tagName === 'p'));
  for (const concept of ['冷气推进器', '车道', '翻滚', '补气', '本地排行榜', '离线']) {
    assert.ok(description.includes(concept), `Roadster description must mention ${concept}`);
  }
});

test('FIRELINK card keeps its preview and reproduction prompt links', () => {
  const cardNodes = cardByTitle(fireTitle);
  const preview = cardNodes.find(node => node.tagName === 'a' && hasClass(node, 'badge') && hasClass(node, 'cover'));
  assert.equal(attribute(preview, 'href'), `./${firePreview}`);
  const prompt = cardNodes.find(node => node.tagName === 'a' && hasClass(node, 'prompt-link'));
  assert.equal(attribute(prompt, 'href'), 'https://github.com/fanhuayishiy/ai-demo/blob/main/modular-fire-response/docs/RECREATE_PROMPT.zh-CN.md');
  assert.equal(attribute(prompt, 'target'), '_blank');
  for (const rel of ['noopener', 'noreferrer']) assert.ok(attribute(prompt, 'rel').split(/\s+/u).includes(rel));
  const description = text(cardNodes.find(node => node.tagName === 'p'));
  for (const concept of ['概念', '分布式调度', '两架承托无人机', '一架末端喷射机', '共用一根水带', '移动增压', '循环补水', '重载无人机物资投送']) {
    assert.ok(description.includes(concept), `FIRELINK description must mention ${concept}`);
  }
});

test('the newest project sits last in the homepage grid without displacing its predecessor', () => {
  const cards = nodes.filter(node => hasClass(node, 'card'));
  const tiangongStation = [...walk(cards.at(-1))];
  assert.equal(text(tiangongStation.find(node => node.tagName === 'h2')), tiangongTitle);
  assert.equal(coverHref(tiangongStation), `./${tiangongPreview}`);
  const apolloRover = [...walk(cards.at(-2))];
  assert.equal(text(apolloRover.find(node => node.tagName === 'h2')), apolloRoverTitle);
  assert.equal(coverHref(apolloRover), `./${apolloRoverPreview}`);
  const mochiFoundry = [...walk(cards.at(-3))];
  assert.equal(text(mochiFoundry.find(node => node.tagName === 'h2')), mochiFoundryTitle);
  assert.equal(coverHref(mochiFoundry), `./${mochiFoundryPreview}`);
  const cassetteWalkman = [...walk(cards.at(-4))];
  assert.equal(text(cassetteWalkman.find(node => node.tagName === 'h2')), cassetteWalkmanTitle);
  assert.equal(coverHref(cassetteWalkman), `./${cassetteWalkmanPreview}`);
  const theropodHall = [...walk(cards.at(-5))];
  assert.equal(text(theropodHall.find(node => node.tagName === 'h2')), theropodHallTitle);
  assert.equal(coverHref(theropodHall), `./${theropodHallPreview}`);
  const iphoneDuo = [...walk(cards.at(-6))];
  assert.equal(text(iphoneDuo.find(node => node.tagName === 'h2')), iphoneDuoTitle);
  assert.equal(coverHref(iphoneDuo), `./${iphoneDuoPreview}`);
  const cologneCathedral = [...walk(cards.at(-7))];
  assert.equal(text(cologneCathedral.find(node => node.tagName === 'h2')), cologneCathedralTitle);
  assert.equal(coverHref(cologneCathedral), `./${cologneCathedralPreview}`);
  const airMail = [...walk(cards.at(-8))];
  assert.equal(text(airMail.find(node => node.tagName === 'h2')), airMailTitle);
  assert.equal(coverHref(airMail), `./${airMailPreview}`);
  const hongqiao = [...walk(cards.at(-9))];
  assert.equal(text(hongqiao.find(node => node.tagName === 'h2')), hongqiaoTitle);
  assert.equal(coverHref(hongqiao), `./${hongqiaoPreview}`);
  const celestia = [...walk(cards.at(-10))];
  assert.equal(text(celestia.find(node => node.tagName === 'h2')), celestiaTitle);
  assert.equal(coverHref(celestia), `./${celestiaPreview}`);
  const marineRanch = [...walk(cards.at(-11))];
  assert.equal(text(marineRanch.find(node => node.tagName === 'h2')), marineRanchTitle);
  assert.equal(coverHref(marineRanch), `./${marineRanchPreview}`);
  const sunsetCliffRv = [...walk(cards.at(-12))];
  assert.equal(text(sunsetCliffRv.find(node => node.tagName === 'h2')), sunsetCliffRvTitle);
  assert.equal(coverHref(sunsetCliffRv), `./${sunsetCliffRvPreview}`);
  const suitcase = [...walk(cards.at(-13))];
  assert.equal(text(suitcase.find(node => node.tagName === 'h2')), suitcaseTitle);
  assert.equal(coverHref(suitcase), `./${suitcasePreview}`);
  const wonderlight = [...walk(cards.at(-14))];
  assert.equal(text(wonderlight.find(node => node.tagName === 'h2')), wonderlightTitle);
  assert.equal(coverHref(wonderlight), `./${wonderlightPreview}`);
  const koiPond = [...walk(cards.at(-15))];
  assert.equal(text(koiPond.find(node => node.tagName === 'h2')), koiPondTitle);
  assert.equal(coverHref(koiPond), `./${koiPondPreview}`);
  const horizon = [...walk(cards.at(-16))];
  assert.equal(text(horizon.find(node => node.tagName === 'h2')), horizonTitle);
  assert.equal(coverHref(horizon), `./${horizonPreview}`);
  const qiniandian = [...walk(cards.at(-17))];
  assert.equal(text(qiniandian.find(node => node.tagName === 'h2')), qiniandianTitle);
  assert.equal(coverHref(qiniandian), `./${qiniandianPreview}`);
  const chongqing = [...walk(cards.at(-18))];
  assert.equal(text(chongqing.find(node => node.tagName === 'h2')), chongqingTitle);
  assert.equal(coverHref(chongqing), `./${chongqingPreview}`);
  const agras = [...walk(cards.at(-19))];
  assert.equal(text(agras.find(node => node.tagName === 'h2')), agrasTitle);
  assert.equal(coverHref(agras), `./${agrasPreview}`);
  const offroad = [...walk(cards.at(-20))];
  assert.equal(text(offroad.find(node => node.tagName === 'h2')), offroadTitle);
  assert.equal(coverHref(offroad), `./${offroadPreview}`);
  const molten = [...walk(cards.at(-21))];
  assert.equal(text(molten.find(node => node.tagName === 'h2')), moltenTitle);
  assert.equal(coverHref(molten), `./${moltenPreview}`);
  const dataCenter = [...walk(cards.at(-22))];
  assert.equal(text(dataCenter.find(node => node.tagName === 'h2')), dataCenterTitle);
  assert.equal(coverHref(dataCenter), `./${dataCenterPreview}`);
  const starship = [...walk(cards.at(-23))];
  assert.equal(text(starship.find(node => node.tagName === 'h2')), starshipTitle);
  assert.equal(coverHref(starship), `./${starshipPreview}`);
  const rex = [...walk(cards.at(-24))];
  assert.equal(text(rex.find(node => node.tagName === 'h2')), rexTitle);
  assert.equal(coverHref(rex), `./${rexPreview}`);
  const spider = [...walk(cards.at(-25))];
  assert.equal(text(spider.find(node => node.tagName === 'h2')), spiderTitle);
  assert.equal(coverHref(spider), `./${spiderPreview}`);
  const traffic = [...walk(cards.at(-26))];
  assert.equal(text(traffic.find(node => node.tagName === 'h2')), trafficTitle);
  assert.equal(coverHref(traffic), `./${trafficPreview}`);
  const last = [...walk(cards.at(-27))];
  assert.equal(text(last.find(node => node.tagName === 'h2')), pianoTitle);
  assert.equal(coverHref(last), `./${pianoPreview}`);

  const previous = [...walk(cards.at(-28))];
  assert.equal(text(previous.find(node => node.tagName === 'h2')), shipyardTitle);
  assert.equal(coverHref(previous), `./${shipyardPreview}`);
  const town = [...walk(cards.at(-29))];
  assert.equal(text(town.find(node => node.tagName === 'h2')), townTitle);
  assert.equal(coverHref(town), `./${townPreview}`);
  const basilica = [...walk(cards.at(-30))];
  assert.equal(text(basilica.find(node => node.tagName === 'h2')), basilicaTitle);
  assert.equal(coverHref(basilica), `./${basilicaPreview}`);
  const rain = [...walk(cards.at(-31))];
  assert.equal(text(rain.find(node => node.tagName === 'h2')), rainTitle);
  assert.equal(coverHref(rain), `./${rainPreview}`);
  const keyboard = [...walk(cards.at(-32))];
  assert.equal(text(keyboard.find(node => node.tagName === 'h2')), keyboardTitle);
  assert.equal(coverHref(keyboard), `./${keyboardPreview}`);

  // 新卡片沿用全站统一的真实截图结构。
  for (const [card, dir, label] of [[tiangongStation, 'tiangong-space-station', '天宫空间站'], [apolloRover, 'apollo-lunar-rover', '阿波罗月球车'], [mochiFoundry, 'mochi-foundry', 'MOCHI FOUNDRY'], [cassetteWalkman, 'cassette-walkman', 'FIELD TP-01'], [theropodHall, 'theropod-skeleton-hall', '兽脚类骨架展厅'], [iphoneDuo, 'iphone-duo', 'iPhone Duo'], [cologneCathedral, 'cologne-cathedral', '科隆大教堂'], [airMail, 'air-mail-skyship', '浮空邮船'], [hongqiao, 'hongqiao-chunshi', '虹桥春市'], [celestia, 'genshin-celestia', '天空岛'], [marineRanch, 'offshore-marine-ranch', '风渔共生'], [sunsetCliffRv, 'sunset-cliff-rv-diorama', '黄昏海崖房车营地'], [suitcase, 'style-collector-suitcase', '画风收藏箱'], [wonderlight, 'wonderlight-voxel-park', '奇光乐园'], [koiPond, 'interactive-koi-pond', '锦鲤池'], [horizon, 'horizon-05-helicopter', '地平线 05'], [qiniandian, 'temple-of-heaven-qiniandian', '祈年殿'], [chongqing, 'chongqing-8d-rain-box', '重庆 8D'], [agras, 'agras-t50-teardown', 'AGRAS T50'], [offroad, 'offroad-expedition-4x4', '荒野行者'], [molten, 'molten-salt-tower', '熔盐塔式发电站'], [dataCenter, 'data-center-dashboard', '机房运行态势'], [starship, 'starship-atlas', '星舰档案'], [rex, 'tyrant-rex', '机械霸王龙'], [spider, 'spider-teardown', '机器人蜘蛛'], [traffic, 'smart-traffic-intersection', '路序'], [last, 'largo-piano', 'LARGO'], [previous, 'steel-tide-shipyard', '钢潮入海'], [town, 'songfeng-town', '松风镇']]) {
  const shot = card.find(node => node.tagName === 'img' && hasClass(node, 'project-shot'));
  assert.equal(attribute(shot, 'src'), `./assets/project-thumbnails/${dir}.webp`);
  assert.equal(attribute(shot, 'width'), '640');
  assert.equal(attribute(shot, 'height'), '360');
  assert.equal(attribute(shot, 'loading'), 'lazy');
  assert.equal(attribute(shot, 'decoding'), 'async');
  assert.ok(attribute(shot, 'alt').includes(label));
  const prompt = card.find(node => node.tagName === 'a' && hasClass(node, 'prompt-link'));
  assert.equal(attribute(prompt, 'href'), `https://github.com/fanhuayishiy/ai-demo/blob/main/${dir}/README.md`);
  }
});

test('README lists the same projects in the same order, newest last', () => {
  const rows = readme.split(/\r?\n/u).filter(line => line.startsWith('|') && /\]\(\.\/[a-z][\w-]+\/README\.md\)/u.test(line));
  const expectedProjects = [...existingPreviews, ...appendedPreviews].map(preview => preview.split('/')[0]);
  assert.deepEqual(rows.map(row => /\]\(\.\/([a-z][\w-]+)\/README\.md\)/u.exec(row)[1]), expectedProjects);
  const trailingPreviews = [tiangongPreview, apolloRoverPreview, mochiFoundryPreview, cassetteWalkmanPreview, theropodHallPreview, iphoneDuoPreview, cologneCathedralPreview, airMailPreview, hongqiaoPreview, celestiaPreview, marineRanchPreview, sunsetCliffRvPreview, suitcasePreview, wonderlightPreview, koiPondPreview, horizonPreview, qiniandianPreview, chongqingPreview, agrasPreview, offroadPreview, moltenPreview, dataCenterPreview, starshipPreview, rexPreview, spiderPreview, trafficPreview, pianoPreview, shipyardPreview, townPreview, basilicaPreview, rainPreview, keyboardPreview];
  for (const [index, preview] of trailingPreviews.entries()) {
    const project = preview.split('/')[0];
    const row = rows.at(-1 - index);
    const livePath = preview.replace(/index\.html$/u, '');
    assert.ok(row.includes(`[在线](https://fanhuayishiy.github.io/ai-demo/${livePath})`));
    assert.ok(row.includes(`[README](./${project}/README.md)`));
    assert.ok(row.includes(`./assets/project-thumbnails/${project}.webp`));
  }
});

test('root README omits redundant overview sections while keeping table links to every project README', () => {
  assert.equal(readme.includes('## 项目速览'), false);
  const headings = readme.split(/\r?\n/u).filter(line => line.startsWith('## '));
  assert.deepEqual(headings, ['## 关注风花AI实验室', '## 项目列表', '## 本地运行', '## 新增项目']);
  const rows = readme.split(/\r?\n/u).filter(line => line.startsWith('|') && /\]\(\.\/[a-z][\w-]+\/README\.md\)/u.test(line));
  assert.equal(rows.length, existingPreviews.length + appendedPreviews.length);
  for (const row of rows) {
    const project = /\]\(\.\/([a-z][\w-]+)\/README\.md\)/u.exec(row)[1];
    assert.ok(row.includes(`[README](./${project}/README.md)`), `${project} row must link to its own README`);
  }
});

test('town publication includes the original request and real local static assets', () => {
  const projectReadme = readFileSync(new URL('../songfeng-town/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../songfeng-town/dist/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('请帮我制作一个可在浏览器中游玩的 3D 体素小镇'));
  assert.ok(projectReadme.includes('先确保移动、碰撞、镜头和互动正常，再完善画面'));
  for (const pattern of [/src="(\.\/assets\/[^"]+\.js)"/u, /href="(\.\/assets\/[^"]+\.css)"/u]) {
    const match = pattern.exec(entry);
    assert.ok(match, 'built entry must use relative bundled assets');
    assert.ok(readFileSync(new URL(`../songfeng-town/dist/${match[1]}`, import.meta.url)).length > 100);
  }
  assert.doesNotMatch(entry, /src="https?:/u);
});

test('new project README declares the original prompt unverifiable and supplies a separate reproduction prompt', () => {
  const projectReadme = readFileSync(new URL('../miniature-port/README.md', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.match(projectReadme, /原文未能核验/u);
  assert.match(projectReadme, /## 一键复现提示词/u);
  assert.match(projectReadme, /不是历史原文/u);
  for (const verbatim of ['优化一下性能，当前太卡了', '还是很卡而且很糊，优化到60fps', '提交到https://github.com/fanhuayishiy/ai-demo上']) {
    assert.ok(projectReadme.includes(verbatim), `可逐字核验的请求缺失：${verbatim}`);
  }
});

test('basilica publication includes the original request and distinguishes historical progress from the planned completion', () => {
  const projectReadme = readFileSync(new URL('../sagrada-familia/README.md', import.meta.url), 'utf8');
  const preview = readFileSync(new URL('../sagrada-familia/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('默认为蓝调，整体再对一下'));
  assert.ok(projectReadme.includes('2026 年指耶稣塔外部落成'));
  assert.ok(projectReadme.includes('并非测绘模型'));
  assert.match(preview, /<body class="night">/u);
  assert.match(preview, /night=1,nightTarget=1/u);
  assert.match(preview, /id="year" min="1882" max="2026" step="1"/u);
});

test('qiniandian publication records AI model info, verbatim prompt, and local relative assets', () => {
  const projectReadme = readFileSync(new URL('../temple-of-heaven-qiniandian/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../temple-of-heaven-qiniandian/dist/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('请用 TypeScript + Three.js 创建完整可运行的北京天坛祈年殿 WebGL 项目'));
  for (const pattern of [/src="(\.\/assets\/[^"]+\.js)"/u, /href="(\.\/assets\/[^"]+\.css)"/u]) {
    const match = pattern.exec(entry);
    assert.ok(match, 'built entry must use relative bundled assets');
    assert.ok(readFileSync(new URL(`../temple-of-heaven-qiniandian/dist/${match[1]}`, import.meta.url)).length > 100);
  }
  assert.doesNotMatch(entry, /src="https?:/u);

  const cardNodes = cardByTitle(qiniandianTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Qiniandian card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Qiniandian card summary must include AI model info');
});

test('horizon-05-helicopter publication records AI model info, verbatim prompt, and offline single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../horizon-05-helicopter/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../horizon-05-helicopter/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('用 Three.js 和 WebGL，在单个 HTML 文件中创建一个细节丰富的现代直升机交互式 3D 场景'));
  assert.ok(entry.length > 500000, 'single-file entry must embed Three.js runtime for offline use');
  assert.doesNotMatch(entry, /src="https?:/u);

  const cardNodes = cardByTitle(horizonTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Horizon 05 card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Horizon 05 card summary must include AI model info');
});

test('koi pond publication records AI model info, verbatim prompt, and local relative assets', () => {
  const projectReadme = readFileSync(new URL('../interactive-koi-pond/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../interactive-koi-pond/dist/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('使用 Three.js + WebGL 构建一个精美的全屏互动锦鲤池'));
  for (const pattern of [/src="(\.\/assets\/[^"]+\.js)"/u, /href="(\.\/assets\/[^"]+\.css)"/u]) {
    const match = pattern.exec(entry);
    assert.ok(match, 'built entry must use relative bundled assets');
    assert.ok(readFileSync(new URL(`../interactive-koi-pond/dist/${match[1]}`, import.meta.url)).length > 100);
  }
  assert.doesNotMatch(entry, /src="https?:/u);

  const cardNodes = cardByTitle(koiPondTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Koi Pond card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Koi Pond card summary must include AI model info');
});

test('wonderlight-voxel-park publication records AI model info, verbatim prompt, and offline single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../wonderlight-voxel-park/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../wonderlight-voxel-park/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('使用 Three.js，在漂浮岛上打造名为 Wonderlight 的互动 3D 像素风游乐园'));
  assert.ok(entry.length > 500000, 'single-file entry must embed Three.js runtime for offline use');
  assert.doesNotMatch(entry, /src="https?:/u);

  const cardNodes = cardByTitle(wonderlightTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Wonderlight card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Wonderlight card summary must include AI model info');
});

test('style-collector-suitcase publication records AI model info, verbatim prompt, and local relative assets', () => {
  const projectReadme = readFileSync(new URL('../style-collector-suitcase/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../style-collector-suitcase/dist/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('请制作一件完整、精致、可交互的3D艺术作品：《画风收藏箱》。'));
  for (const pattern of [/src="(\.\/assets\/[^"]+\.js)"/u, /href="(\.\/assets\/[^"]+\.css)"/u]) {
    const match = pattern.exec(entry);
    assert.ok(match, 'built entry must use relative bundled assets');
    assert.ok(readFileSync(new URL(`../style-collector-suitcase/dist/${match[1]}`, import.meta.url)).length > 100);
  }
  assert.doesNotMatch(entry, /src="https?:/u);

  const cardNodes = cardByTitle(suitcaseTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Style Collector Suitcase card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Style Collector Suitcase card summary must include AI model info');
});

test('sunset-cliff-rv-diorama publication records AI model info, verbatim prompt, and local relative assets', () => {
  const projectReadme = readFileSync(new URL('../sunset-cliff-rv-diorama/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../sunset-cliff-rv-diorama/dist/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('请制作一个黄昏海崖房车营地小场景'));
  const jsMatch = /src="(\.\/assets\/[^"]+\.js)"/u.exec(entry);
  assert.ok(jsMatch, 'built entry must use relative bundled JS asset');
  assert.ok(readFileSync(new URL(`../sunset-cliff-rv-diorama/dist/${jsMatch[1]}`, import.meta.url)).length > 100);
  assert.doesNotMatch(entry, /src="https?:/u);

  const cardNodes = cardByTitle(sunsetCliffRvTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Sunset Cliff RV card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Sunset Cliff RV card summary must include AI model info');
});

test('offshore-marine-ranch publication records AI model info, verbatim prompt, and offline single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../offshore-marine-ranch/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../offshore-marine-ranch/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('用 Three.js 在单个 HTML 文件里做一件正方形海洋立体剖面沙盘'));
  assert.ok(entry.length > 500000, 'single-file entry must embed Three.js runtime for offline use');
  assert.doesNotMatch(entry, /src="https?:/u);

  const cardNodes = cardByTitle(marineRanchTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Marine Ranch card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Marine Ranch card summary must include AI model info');
});

test('genshin-celestia publication records AI model info, verbatim prompt, and offline single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../genshin-celestia/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../genshin-celestia/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('使用 Three.js + TypeScript + WebGL，高度还原《原神》天空岛（Celestia）的标志性外观'));
  assert.ok(entry.length > 500000, 'single-file entry must embed Three.js runtime for offline use');
  assert.doesNotMatch(entry, /src="https?:/u);

  const cardNodes = cardByTitle(celestiaTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Celestia card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Celestia card summary must include AI model info');
});

test('hongqiao-chunshi publication records AI model info, verbatim prompt, local relative assets, and offline single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../hongqiao-chunshi/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../hongqiao-chunshi/dist/index.html', import.meta.url), 'utf8');
  const standalone = readFileSync(new URL('../hongqiao-chunshi/dist/虹桥春市.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('以《清明上河图》中虹桥及周边市井舟运的场景为创作原型'));
  for (const pattern of [/src="(\.\/assets\/[^"]+\.js)"/u, /href="(\.\/assets\/[^"]+\.css)"/u]) {
    const match = pattern.exec(entry);
    assert.ok(match, 'built entry must use relative bundled assets');
    assert.ok(readFileSync(new URL(`../hongqiao-chunshi/dist/${match[1]}`, import.meta.url)).length > 100);
  }
  assert.doesNotMatch(entry, /src="https?:/u);
  assert.ok(standalone.length > 500000, 'standalone single-file HTML must embed Three.js runtime for offline use');
  assert.doesNotMatch(standalone, /src="https?:/u);

  const cardNodes = cardByTitle(hongqiaoTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Hongqiao Chunshi card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Hongqiao Chunshi card summary must include AI model info');
});

test('air-mail-skyship publication records AI model info, verbatim prompt, and zero-dependency single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../air-mail-skyship/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../air-mail-skyship/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('生成主题《Air Mail 浮空邮船》。仅用原生HTML+CSS+JavaScript实现，无任何外部库、图片和字体，可直接浏览器运行。'));
  assert.ok(entry.length > 30000, 'single-file entry must contain complete native WebGL scene');
  assert.doesNotMatch(entry, /(?:src|href)="https?:/u);

  const cardNodes = cardByTitle(airMailTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Air Mail card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Air Mail card summary must include AI model info');
});

test('cologne-cathedral publication records AI model info, verbatim prompt, and single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../cologne-cathedral/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../cologne-cathedral/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('科隆大教堂'));
  assert.ok(entry.length > 50000);

  const cardNodes = cardByTitle(cologneCathedralTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Cologne Cathedral card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Cologne Cathedral card summary must include AI model info');
});

test('iphone-duo publication records AI model info, verbatim prompt, local relative assets, and offline single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../iphone-duo/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../iphone-duo/dist/index.html', import.meta.url), 'utf8');
  const standalone = readFileSync(new URL('../iphone-duo/iPhone-Duo.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('创建一个名为 **「DUO · 折叠之境」** 的 **iPhone Duo 高保真 3D 交互式产品展示与配置页面**'));
  for (const pattern of [/src="(\.\/assets\/[^"]+\.js)"/u, /href="(\.\/assets\/[^"]+\.css)"/u]) {
    const match = pattern.exec(entry);
    assert.ok(match, 'built entry must use relative bundled assets');
    assert.ok(readFileSync(new URL(`../iphone-duo/dist/${match[1]}`, import.meta.url)).length > 100);
  }
  assert.doesNotMatch(entry, /src="https?:/u);
  assert.ok(standalone.length > 500000, 'standalone single-file HTML must embed Three.js runtime for offline use');
  assert.doesNotMatch(standalone, /src="https?:/u);

  const cardNodes = cardByTitle(iphoneDuoTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'iPhone Duo card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'iPhone Duo card summary must include AI model info');
});

test('theropod-skeleton-hall publication records AI model info, verbatim prompt, and zero-dependency single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../theropod-skeleton-hall/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../theropod-skeleton-hall/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('【自然历史博物馆 · 兽脚类骨架展厅】'));
  assert.ok(entry.length > 100000, 'single-file entry must contain complete procedural WebGL museum scene');
  assert.doesNotMatch(entry, /https?:\/\//u);

  const cardNodes = cardByTitle(theropodHallTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Theropod Skeleton Hall card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Theropod Skeleton Hall card summary must include AI model info');
});

test('cassette-walkman publication records AI model info, verbatim prompt, and zero-dependency single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../cassette-walkman/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../cassette-walkman/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Hydrogen'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('做一个独立的 HTML 文件，用原生WebGL2 和手写 GLSL ES 3.00 渲染一台可交互的3D 磁带随身听。'));
  assert.ok(entry.length > 80000, 'single-file entry must contain complete procedural WebGL2 scene');
  assert.doesNotMatch(entry, /https?:\/\//u);

  const cardNodes = cardByTitle(cassetteWalkmanTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 HYDROGEN'), 'Cassette Walkman card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Hydrogen'), 'Cassette Walkman card summary must include AI model info');
});

test('mochi-foundry publication records AI model info, verbatim prompt, and zero-dependency single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../mochi-foundry/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../mochi-foundry/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Hydrogen'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('制作一款完整、独立的单文件 HTML5 Canvas + DOM 游戏，标题为“MOCHI FOUNDRY 星光工坊 · 匠人版”'));
  assert.ok(entry.length > 500000 && entry.length < 1980000, 'single-file HTML must stay under 1.98 MB');
  assert.doesNotMatch(entry, /https?:\/\//u);

  const cardNodes = cardByTitle(mochiFoundryTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 HYDROGEN'), 'Mochi Foundry card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Hydrogen'), 'Mochi Foundry card summary must include AI model info');
});

test('apollo-lunar-rover publication records AI model info, verbatim prompt, and standalone single-file HTML', () => {
  const projectReadme = readFileSync(new URL('../apollo-lunar-rover/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../apollo-lunar-rover/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('参照 NASA 的资料，做一辆可以仔细查看的月球车（Lunar Roving Vehicle）。'));
  assert.ok(entry.length > 500000 && entry.length < 1500000, 'single-file HTML must stay compact and self-contained');
  assert.doesNotMatch(entry, /<script[^>]+src=["']https?:/iu);

  const cardNodes = cardByTitle(apolloRoverTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Apollo Lunar Rover card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Apollo Lunar Rover card summary must include AI model info');
});

test('tiangong-space-station publication records AI model info, verbatim prompt, and relative-asset dist preview', () => {
  const projectReadme = readFileSync(new URL('../tiangong-space-station/README.md', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../tiangong-space-station/dist/index.html', import.meta.url), 'utf8');
  assert.match(projectReadme, /## 生成模型信息/u);
  assert.ok(projectReadme.includes('Gemini 4 Neon'));
  assert.match(projectReadme, /## 主生成提示（原文）/u);
  assert.ok(projectReadme.includes('请联网检索并核实天宫空间站的官方设定与结构特征'));
  assert.match(entry, /\.\/assets\/index-[^"']+\.js/u);
  assert.doesNotMatch(entry, /<script[^>]+src=["']https?:/iu);

  const cardNodes = cardByTitle(tiangongTitle);
  const tagText = text(cardNodes.find(node => hasClass(node, 'tag')));
  assert.ok(tagText.includes('GEMINI 4 NEON'), 'Tiangong card tag must include AI model info');
  const cardDesc = text(cardNodes.find(node => node.tagName === 'p'));
  assert.ok(cardDesc.includes('Gemini 4 Neon'), 'Tiangong card summary must include AI model info');
});
