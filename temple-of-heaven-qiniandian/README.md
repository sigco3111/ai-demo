# 北京天坛 · 祈年殿 — WebGL 程序化三维建筑

纯运行时代码程序化生成的北京天坛**祈年殿（祈谷坛）**三维交互展示项目，不加载任何 `.glb` / `.gltf` / `.obj` / `.fbx` 或外部贴图与字体资源。

[在线预览](https://fanhuayishiy.github.io/ai-demo/temple-of-heaven-qiniandian/dist/) · [主生成提示（原文）](#主生成提示原文) · [返回项目合集](../README.md)

![北京天坛祈年殿实际运行画面](../assets/project-thumbnails/temple-of-heaven-qiniandian.webp)

## 生成模型信息

- **AI 模型**：Gemini 4 Neon (XHigh)
- **协作环境**：Antigravity IDE（TypeScript + Three.js 全程序化建模、Canvas2D 程序纹理与 GLSL 晴空着色器、Vite 静态构建与 Chromium 实景自检）

## 功能亮点

- **三层蓝色琉璃瓦攒尖顶与鎏金宝顶**：采用清式“举折”凹曲面轮廓与微翘屋檐（`LatheGeometry`），配置封闭彩绘檐底与连檐瓦口，并通过 `InstancedMesh` 程序化生成筒瓦、垂脊、瓦当、滴水与檐椽；顶部配置多瓣莲花座鎏金宝顶。
- **圆形殿身、二十八柱、蓝绿金彩绘与斗拱**：完整还原四根龙井柱、十二根金柱、十二根檐柱（共二十八柱），三层蓝绿金“金龙和玺彩画”额枋、三层环绕多构件斗拱（坐斗、华拱、瓜拱、翘昂、贴金斗口）、“祈年殿”蓝底金字御匾，以及三交六椀菱花隔扇门与槛窗。
- **三层汉白玉祈谷台基**：须弥座曲线剖面、四向石阶与南向丹陛石龙凤御路浮雕、环绕螭首排水兽首，以及 `InstancedMesh` 构建的三层汉白玉栏板与莲花望柱。
- **北京晴空场景与电影级渲染**：自定义 GLSL 北京蓝天与高空卷云穹顶、程序化 PMREM 环境反射贴图、青石板广场、丹陛御道、远景坛墙与实例化天坛古柏群落；使用 `DirectionalLight` 软阴影（`PCFSoftShadowMap`）搭配 `HemisphereLight`、`AmbientLight`、`GTAOPass` 屏幕空间环境遮蔽与 `ACESFilmicToneMapping`。
- **交互与错峰爆炸／重组动画**：
  - 支持 `OrbitControls` 平滑旋转、缩放、平移与可开关的缓慢自动环绕展示。
  - 点击「爆炸拆解 / 合拢重组」按钮（或按 `Space`）触发代码驱动的错峰分层动画：鎏金宝顶、三层琉璃瓦屋顶、斗拱、彩绘额枋、墙体、门窗、二十八柱、栏杆、石阶与三层台基按层次平滑散开，并精确归零复原；同时支持拆解进度滑块与环境遮蔽开关。

## 技术栈

TypeScript 5.7、Three.js 0.174、Vite 6、WebGL 2、Canvas2D 程序纹理与 GLSL 自定义着色器。全部建筑几何、纹理与动画均在本地运行时程序化生成，零外部模型与 CDN 依赖。

## 运行与构建

需要 Node.js 18+ 与 npm。

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. TypeScript 类型检查与生产构建
npm run build

# 4. 预览生产构建产物
npm run preview
```

## 目录结构

| 文件 | 用途 |
| --- | --- |
| `dist/index.html`、`dist/assets/*` | 可直接部署运行的静态构建产物 |
| `src/main.ts`、`src/styles.css` | 应用入口、渲染循环与响应式展陈界面 |
| `src/core/SceneManager.ts`、`LightingAndSky.ts`、`PostProcessing.ts` | ACES 色调映射渲染器、OrbitControls、GLSL 北京蓝天、日光阴影与 GTAO 环境遮蔽 |
| `src/geometry/RoofCurve.ts` | 清式举折曲线与微翘屋檐几何、筒瓦曲线生成器 |
| `src/textures/*` | 霁蓝琉璃瓦、蓝绿金和玺彩画、汉白玉与丹陛石、朱红木纹与菱花门窗程序纹理 |
| `src/builders/*` | 统一尺寸基准与台基、栏杆、二十八柱、殿身、门窗、斗拱、屋顶与广场古柏构建器 |
| `src/animation/ExplodeController.ts`、`src/ui/UIController.ts` | 错峰爆炸/重组状态机（含 `InstancedMesh` 实例矩阵插值）与控件交互 |

## 验证与边界

- 已验证 `tsc --noEmit && vite build` 零错误通过，并在 Chromium 浏览器实测 `1280×800` 桌面端与 `412×820` 移动端渲染（0 控制台报错、0 页面未捕获异常），完成装配视图、100% 错峰爆炸、0% 精确重组、自动环绕开关、GTAO 环境遮蔽开关、鼠标拖拽旋转与重置视角验收。
- 未在多款物理手机/核显与 Safari/Firefox 浏览器上做实机 FPS 压测，未编写单元测试。建筑模型为面向 WebGL 实时交互的程序化艺术复原，不作为文物测绘工程图纸。

## 主生成提示（原文）

```text
请用 TypeScript + Three.js 创建完整可运行的北京天坛祈年殿 WebGL 项目。所有建筑几何、纹理和动画必须由代码在运行时程序化生成，禁止加载 .glb、.gltf、.obj、.fbx 等外部模型。

建筑还原：
三层不同尺寸与高度的蓝色琉璃瓦圆顶、鎏金宝顶、红色圆柱、圆形殿身、蓝绿金色彩绘、斗拱及门窗。
屋顶使用曲线轮廓、旋转体或自定义几何，表现舒展、微翘的屋檐，不能用简单圆锥代替。
白色汉白玉三层圆形台基，配中央石阶、栏杆和立柱；整体比例协调、层次清晰。
程序化生成瓦片纹理和装饰，重复构件优先使用 InstancedMesh。

场景与交互：
北京蓝天、广场地面与少量绿化；使用 DirectionalLight 搭配 AmbientLight／HemisphereLight，开启阴影、环境遮蔽和适度电影色调映射。
支持 OrbitControls 旋转、缩放，以及可开关的缓慢自动环绕展示。
按钮切换“爆炸／重组”：屋顶、柱子、斗拱、墙体、门窗、栏杆和台基按层次平滑散开，再准确恢复原位。动画须由代码驱动，有错峰节奏，避免瞬移。

直接交付完整项目及启动说明。页面应响应式适配窗口，具备高质量视觉效果和流畅交互，并通过实例化、合理几何细节及渲染优化兼顾普通桌面浏览器性能。代码模块清晰，方便扩展；验证构建与主要功能，如实说明未验证项。
```
