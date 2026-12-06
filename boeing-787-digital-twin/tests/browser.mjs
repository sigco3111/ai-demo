import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('test-results', { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1,
});
const errors = [],
  warnings = [],
  evidence = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
  if (message.type() === 'warning') warnings.push(message.text());
});

async function screenshot(name) {
  await page.mouse.move(0, 0);
  await page.screenshot({ path: `test-results/${name}.png`, fullPage: true });
}
function differenceFraction(before, after) {
  const a = PNG.sync.read(before),
    b = PNG.sync.read(after);
  assert.equal(a.data.length, b.data.length);
  let changed = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    if (
      Math.abs(a.data[i] - b.data[i]) +
        Math.abs(a.data[i + 1] - b.data[i + 1]) +
        Math.abs(a.data[i + 2] - b.data[i + 2]) >
      60
    )
      changed++;
  }
  return changed / (a.width * a.height);
}
async function canvasEvidence(label) {
  const dataUrl = await page
    .getByTestId('aircraft-canvas')
    .evaluate((canvas) => canvas.toDataURL('image/png'));
  const buffer = Buffer.from(dataUrl.split(',')[1], 'base64');
  const png = PNG.sync.read(buffer);
  let bright = 0;
  for (let i = 0; i < png.data.length; i += 4)
    if (png.data[i] > 125 && png.data[i + 1] > 130 && png.data[i + 2] > 130) bright++;
  const fraction = bright / (png.width * png.height);
  assert.ok(fraction > 0.008, `${label}: visible aircraft occupies ${fraction}`);
  evidence.push({
    label,
    canvas: [png.width, png.height],
    brightPixels: bright,
    brightFraction: fraction,
  });
  return buffer;
}
async function noOverflow(label) {
  const dimensions = await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    height: innerHeight,
    scrollHeight: document.documentElement.scrollHeight,
  }));
  assert.ok(
    dimensions.scrollWidth <= dimensions.width + 1,
    `${label}: horizontal overflow ${JSON.stringify(dimensions)}`,
  );
  evidence.push({ label, dimensions });
  if (dimensions.width > 1100) {
    const collisions = await page.evaluate(() => {
      const issues = [];
      for (const selector of ['.left-rail', '.right-rail', '.assembly-section']) {
        const rail = document.querySelector(selector),
          railBox = rail.getBoundingClientRect();
        for (const child of rail.children) {
          if (child.getBoundingClientRect().bottom > railBox.bottom + 1)
            issues.push(`${selector} > ${child.className} overflows`);
        }
      }
      const lastPart = document.querySelector('.assembly-item:last-child').getBoundingClientRect();
      const summary = document.querySelector('.assembly-summary').getBoundingClientRect();
      if (lastPart.bottom > summary.top) issues.push('assembly list overlaps summary');
      const tools = document.querySelector('.viewer-side-tools').getBoundingClientRect();
      const presets = document.querySelector('.view-presets').getBoundingClientRect();
      if (tools.bottom > presets.top && tools.left < presets.right && tools.right > presets.left)
        issues.push('camera controls overlap');
      return issues;
    });
    assert.deepEqual(collisions, [], `${label}: layout collisions`);
  }
}

try {
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
  await page.getByText('3D 장면 준비 완료').waitFor();
  await page.getByRole('button', { name: '알루미늄 합금 비율 보기', exact: true }).click();
  await page.mouse.move(0, 0);
  assert.equal(await page.locator('.donut-center strong').innerText(), '20%');
  assert.equal(await page.locator('.donut-center small').innerText(), '알루미늄 합금');
  await page.getByRole('button', { name: '티타늄 합금 비율 보기', exact: true }).focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.donut-center strong').innerText(), '15%');
  await page.getByRole('button', { name: '복합재 비율 보기', exact: true }).click();
  await page.mouse.move(0, 0);
  await page.getByRole('button', { name: '전체 기체 뷰', exact: true }).click();
  await page.waitForTimeout(900);
  await screenshot('desktop-assembled');
  await canvasEvidence('1920 assembled');
  await noOverflow('1920 desktop');
  console.log('Initial buttons:', await page.getByRole('button').allTextContents());
  await page.getByRole('button', { name: '분해 뷰', exact: true }).click();
  await page.waitForFunction(
    () => Number(document.querySelector('canvas[data-testid]').dataset.explosion) > 0.7,
  );
  await screenshot('desktop-exploded');
  const explosionPixels = await canvasEvidence('1920 exploded');
  await page.getByRole('slider', { name: '해체 정도' }).fill('100');
  await page.waitForFunction(
    () => Number(document.querySelector('canvas[data-testid]').dataset.explosion) > 0.99,
  );
  await screenshot('desktop-exploded-full');
  await canvasEvidence('1920 full explosion');
  await page.getByRole('slider', { name: '해체 정도' }).fill('10');
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: '해체 시연 재생', exact: true }).click();
  await page.waitForTimeout(750);
  await page.getByRole('button', { name: '해체 시연 일시 정지', exact: true }).click();
  const pauseValue = await page.getByTestId('aircraft-canvas').getAttribute('data-explosion');
  await page.waitForTimeout(600);
  const pausedValue = await page.getByTestId('aircraft-canvas').getAttribute('data-explosion');
  assert.ok(
    Math.abs(Number(pausedValue) - Number(pauseValue)) < 0.025,
    'pausing freezes decomposition',
  );
  await page.getByRole('button', { name: '단면 뷰', exact: true }).click();
  await page.waitForTimeout(1400);
  await screenshot('desktop-cutaway');
  const cutawayPixels = await canvasEvidence('1920 cutaway');
  assert.notDeepEqual(explosionPixels, cutawayPixels);
  await page.locator('.assembly-item').filter({ hasText: '왼쪽 엔진' }).click();
  await page.locator('.component-inspector h3').filter({ hasText: '왼쪽 엔진' }).waitFor();
  const beforeFocus = await canvasEvidence('before component focus');
  await page.getByRole('button', { name: '선택한 부품에 초점', exact: true }).click();
  await page.waitForTimeout(1600);
  assert.equal(
    await page.getByTestId('aircraft-canvas').getAttribute('data-focused-part'),
    'engine-left',
  );
  assert.ok(differenceFraction(beforeFocus, await canvasEvidence('engine focused')) > 0.01);
  await screenshot('desktop-engine-detail');
  await page.getByRole('button', { name: '전체 기체로 돌아가기', exact: true }).click();
  await page.waitForTimeout(1400);
  assert.equal(await page.getByTestId('aircraft-canvas').getAttribute('data-focused-part'), '');
  assert.equal(
    await page.getByRole('button', { name: '단면 뷰', exact: true }).getAttribute('aria-pressed'),
    'true',
  );
  await page.getByRole('button', { name: '부품 점검 보고서 보기' }).click();
  await page.locator('dialog[open]').waitFor();
  assert.equal(await page.locator('dialog tbody tr').count(), 1);
  assert.match(await page.locator('.report-result').innerText(), /98\.8/);
  const reportDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'JSON 보고서 다운로드' }).click();
  assert.equal((await reportDownload).suggestedFilename(), 'B787-9-structural-report.json');
  await page.getByRole('button', { name: '보고서 닫기' }).click();
  await page.getByRole('button', { name: '뷰 초기화' }).click();
  await page.waitForTimeout(1000);
  await page.locator('.assembly-item').filter({ hasText: '객실과 바닥 보' }).click();
  assert.equal(
    await page.getByRole('button', { name: '단면 뷰', exact: true }).getAttribute('aria-pressed'),
    'true',
  );
  assert.equal(
    await page.getByRole('button', { name: '구조 해체', exact: true }).getAttribute('aria-current'),
    'page',
  );
  await page.getByRole('button', { name: '뷰 초기화' }).click();
  await page.waitForTimeout(1000);
  const beforeZoom = await canvasEvidence('before zoom');
  await page.getByRole('button', { name: '확대', exact: true }).click();
  await page.waitForTimeout(300);
  assert.notDeepEqual(beforeZoom, await canvasEvidence('after zoom'));
  const imageDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: '뷰 내보내기', exact: true }).click();
  assert.equal((await imageDownload).suggestedFilename(), 'B787-9-assembled.png');
  await page.getByRole('button', { name: '위에서 보기', exact: true }).click();
  await page.waitForTimeout(1400);
  await screenshot('desktop-top');
  await canvasEvidence('top view');
  for (const [name, file] of [
    ['옆에서 보기', 'side'],
    ['앞에서 보기', 'front'],
  ]) {
    await page.getByRole('button', { name, exact: true }).click();
    await page.waitForTimeout(1800);
    await canvasEvidence(`${file} view`);
    await screenshot(`desktop-${file}`);
  }
  await page.getByRole('button', { name: '부품 라벨', exact: true }).click();
  assert.equal(await page.locator('.annotation:visible').count(), 0);
  await page.getByRole('button', { name: '좌표 그리드', exact: true }).click();
  await page.getByRole('button', { name: '뷰 초기화' }).click();
  await page.waitForTimeout(1800);
  const nosePoint = await page.locator('[data-annotation="nose"] .annotation-point').boundingBox();
  assert.ok(nosePoint);
  await page.mouse.move(nosePoint.x + nosePoint.width / 2, nosePoint.y + nosePoint.height / 2);
  await page.waitForFunction(
    () => document.querySelector('canvas[data-testid]').dataset.hoveredPart === 'nose',
  );
  assert.match(await page.locator('.assembly-item.hovered').innerText(), /기수와 조종석/);
  await page.mouse.click(nosePoint.x + nosePoint.width / 2, nosePoint.y + nosePoint.height / 2);
  await page.locator('.component-inspector h3').filter({ hasText: '기수와 조종석' }).waitFor();
  await page.getByRole('button', { name: '부품 선택 취소' }).click();
  const beforeRotate = await canvasEvidence('rotation baseline');
  await page.getByRole('button', { name: '자동 회전', exact: true }).click();
  await page.waitForTimeout(1800);
  const rotateDifference = differenceFraction(
    beforeRotate,
    await canvasEvidence('rotating aircraft'),
  );
  assert.ok(rotateDifference > 0.002, `real camera rotation changes image: ${rotateDifference}`);
  await page.getByRole('button', { name: '자동 회전', exact: true }).click();
  const beforeDrag = await canvasEvidence('orbit baseline');
  const canvasBox = await page.getByTestId('aircraft-canvas').boundingBox();
  await page.mouse.move(canvasBox.x + canvasBox.width * 0.4, canvasBox.y + canvasBox.height * 0.48);
  await page.mouse.down();
  await page.mouse.move(
    canvasBox.x + canvasBox.width * 0.55,
    canvasBox.y + canvasBox.height * 0.5,
    { steps: 10 },
  );
  await page.mouse.up();
  await page.waitForTimeout(400);
  assert.ok(differenceFraction(beforeDrag, await canvasEvidence('dragged aircraft')) > 0.01);
  assert.equal(await page.locator('.component-inspector').count(), 0, 'orbit drag is not a click');
  await page.getByRole('button', { name: '시스템 모니터링', exact: true }).click();
  await page.getByText('핵심 시스템 가동률').waitFor();
  await page.getByText('유압 시스템', { exact: true }).waitFor();
  await page.getByRole('combobox', { name: '스트레인 추이 시간 범위' }).selectOption('15');
  assert.equal(await page.getByRole('combobox', { name: '스트레인 추이 시간 범위' }).inputValue(), '15');
  await page.getByRole('button', { name: '전체 화면 표시', exact: true }).click();
  await page.waitForFunction(() => Boolean(document.fullscreenElement));
  await page.getByRole('button', { name: '전체 화면 종료', exact: true }).click();
  await page.waitForFunction(() => !document.fullscreenElement);
  await page.getByRole('button', { name: '뷰 초기화' }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(1300);
  await screenshot('desktop-1440');
  await canvasEvidence('1440 assembled');
  await noOverflow('1440 desktop');
  for (const [width, height] of [
    [1366, 768],
    [2560, 1440],
    [1024, 768],
    [768, 1024],
    [320, 740],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(700);
    await noOverflow(`${width}x${height}`);
    await canvasEvidence(`${width}x${height} canvas`);
    await screenshot(`viewport-${width}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1300);
  await screenshot('mobile-assembled');
  await canvasEvidence('390 mobile assembled');
  await noOverflow('390 mobile');
  await page.getByRole('button', { name: '분해 뷰', exact: true }).click();
  await page.waitForTimeout(1300);
  await screenshot('mobile-exploded');
  await canvasEvidence('390 mobile exploded');
  const labelCollisions = await page.locator('.annotation-label:visible').evaluateAll((labels) => {
    const boxes = labels.map((label) => label.getBoundingClientRect());
    return boxes.some((a, i) =>
      boxes
        .slice(i + 1)
        .some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top),
    );
  });
  assert.equal(labelCollisions, false, 'mobile annotations do not overlap');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByText('3D 장면 준비 완료').waitFor();
  await canvasEvidence('390 reduced motion');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForTimeout(400);
  await screenshot('showcase');
  assert.deepEqual(errors, []);
  await writeFile(
    'test-results/evidence.json',
    JSON.stringify({ evidence, errors, warnings }, null, 2),
  );
  console.log(JSON.stringify({ evidence, errors, warnings }, null, 2));
} finally {
  console.log('Browser errors:', errors);
  await browser.close();
}
