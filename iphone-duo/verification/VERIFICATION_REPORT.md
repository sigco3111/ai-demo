# VERIFICATION_REPORT.md — 「DUO · 折叠之境」实际验收与核对记录

> **验证日期**：2026-12-03  
> **运行环境**：Windows · Node.js `v22.21.1` · npm `10.9.4` · Python `3.13.15` · Playwright Chromium（Headless，启用 WebGL + 严格拦截全部 `http://` / `https://` 外网请求的离线 `file://` 模式）  
> **验收对象**：完整前端源码项目 + 同源构建生成的独立离线单文件 [iPhone-Duo.html](../iPhone-Duo.html)（`652.9 KB`）

---

## 一、工程命令与构建实测记录

| 检验项 | 执行命令 | 实测结果 | 状态 |
| :--- | :--- | :--- | :--- |
| 依赖安装 | `npm install` | 安装 24 个依赖包，0 vulnerabilities，耗时 ~7s | **实际验证通过** |
| 开发服务器启动 | `npx vite --port 5179 --strictPort` | 启动正常，`GET http://127.0.0.1:5179/` 返回 `HTTP 200`（1,063 bytes） | **实际验证通过** |
| 类型检查 + 生产构建 | `npm run build` (`tsc --noEmit && vite build`) | 0 TypeScript 错误，输出 `dist/`（1.05s） | **实际验证通过** |
| 单文件离线构建 | `npm run build:single` | 0 错误，同源打包生成根目录 `iPhone-Duo.html`（668,520 bytes，1.11s） | **实际验证通过** |
| 单文件静态安全审计 | `audit_html.py` | `@vite/client`: False；`localhost`: False；`type="module"`: False；外部 `<script>`/`<link>`: `[]`；仅含 W3C SVG/XHTML XML 命名空间常量 | **实际验证通过** |

---

## 二、`file://` 离线直接打开与自动化功能验证（`verify_results.json`）

以 `file:///f:/ai-project/002-iPhone%20Duo%20%E5%BB%BA%E6%A8%A1/iPhone-Duo.html` 直接加载，并在 Playwright 中通过 `context.route("**/*", ...)` 拦截并中止一切 `http://` 与 `https://` 请求，模拟严格无缓存断网环境：

| 验收项目 | 实测结果 | 状态 |
| :--- | :--- | :--- |
| `file://` 直接加载 WebGL 渲染 | `webgl_initialized: true`，画布正常渲染，无降级错误 | **实际验证通过** |
| 离线无外链网络请求 | `blocked_network_requests: []`（0 次外部请求） | **实际验证通过** |
| 控制台与页面异常 | `console_errors: []`，`page_errors: []` | **实际验证通过** |
| 22 轮连续折合 / 拆解 / 中途反向压力测试 | `stress_22_cycles_violations: []`（先平展再拆解、先组装再折叠规则 100% 遵守） | **实际验证通过** |
| 22 轮拆装后部件基准归位精度 | `assembly_drift_after_22_cycles: 0`（零位置/旋转/缩放漂移），`final_sync_ok: true` | **实际验证通过** |
| 拖动阈值防误选零件（5px） | 画布拖动 80px 后 `selectedPartId === null`（`drag_does_not_select_part: true`） | **实际验证通过** |
| 3D 屏面直接点按交互（解锁） | 闭合态直接点击 3D 外屏，状态由 `lock` 切换至 `home`（`screen_click_unlocked_to_home: true`） | **实际验证通过** |
| 拆解警告条与部件详情卡 | 拆解态持续显示「结构示意，非维修指导」（`explode_banner_visible: true`）；选中主板后显示分层说明卡（`inspector_visible_on_select: true`） | **实际验证通过** |
| 刷新恢复偏好 & 恢复默认隔离性 | 刷新后准确恢复配色/容量/布光/壁纸且不恢复拆解半途态（`reload_restored_prefs: true`）；点击「恢复本页默认设置」仅移除专用键 `duo_folding_realm_prefs_v1`，预先写入的同源无关键 `unrelated_user_app_key` 完好保留（`reset_preserves_other_keys: true`） | **实际验证通过** |
| 多视口零横向溢出检查 | `1440×900`、`1366×768`、`390×844`（视口模拟）均满足 `scrollWidth <= innerWidth` | **实际验证通过** |

---

## 三、多角度视觉核对与迭代修正记录

所有截图均由 `file://` 打开最终 `iPhone-Duo.html` 实拍并逐张对照 Apple 官方产品图与 CAD 尺寸图人工目视复核：

| 截图文件 | 核对角度与内容 | 发现问题与实际修正 | 仍保留的示意近似 |
| :--- | :--- | :--- | :--- |
| [01_hero_1440x900_night_sky.png](./screenshots/01_hero_1440x900_night_sky.png) | 1440×900 首屏 3/4 总览（夜空色 122° 半展） | 初版半展时两半钛金属内框边在折缝处轻微压住柔屏中央；已修正铰链双轴间距 `sin(α)` 运动学与柔性内屏中心曲线 `zApex`，并精简副标题消除单字换行 | 中间折角为展示姿态；柔屏表面未做微米级折痕光学散射模拟 |
| [02_closed_front_star_white.png](./screenshots/02_closed_front_star_white.png) | 闭合正面 0°（星光白色 5.4" 外屏） | 初版柔光棚下外屏环境反射偏白且取景偏紧；已将取景拉远至 24.8 并按抗反射镀膜调低屏面 `envMapIntensity`，右上角单圆孔前摄与听筒微缝准确清晰 | 屏面锁屏与相册 UI 为 Canvas 网页模拟，非真实 iOS 27 |
| [03_closed_back_star_white.png](./screenshots/03_closed_back_star_white.png) | 闭合背面 0°（星光白色背板与双摄底座） | 初版从正面切背面相机直线穿模、底座边缘法线过渡略硬；已改为球面轨道插值绕机身旋转，并平滑融合摄像头底座裙边法线至背板法向 | 镜组内部光学镀膜与传感器位移结构为光学层次示意 |
| [04_closed_back_night_sky.png](./screenshots/04_closed_back_night_sky.png) | 闭合背面 0°（夜空色） | 核对深蓝抛光钛边框、深蓝哑光超瓷晶背板、同色深光面 Apple 标识与暗钛镜头圈响应 | 同上 |
| [05_side_buttons.png](./screenshots/05_side_buttons.png) | 闭合侧边按键（触控 ID 侧键 + 相机控制） | 核实两键仅位于背板侧半边，触控 ID 凸起 0.45 mm、蓝宝石相机控制近齐平 0.075 mm，上下天线隔条对齐 | 按键内部微动开关与电容感应排线为拆解简化表示 |
| [06_bottom_ports.png](./screenshots/06_bottom_ports.png) | 闭合底部接口（USB-C、4 颗螺丝、4+4 声学开孔） | 初版闭合态铰链护壳略微偏外形成微缝；已重新标定护壳截面宽度（10.8 mm）与闭合回缩位，实现零间隙包裹并调亮底部五角螺丝 | USB-C 内部金属引脚细节做简化几何 |
| [07_hinge_detail_star_white.png](./screenshots/07_hinge_detail_star_white.png) | 铰链特写（星光白色 115°） | 初版内部跨轴排线与铰链翼板在半展态穿透背板/外屏；已将内部机构独立归入内腔组，闭合与半展态完全隐藏于机身内腔、仅在拆解时展开，实现零穿模；清晰呈现镜面抛光边框与微珠喷砂铰链护壳对比 | 铰链内部百余微型齿轮、弹簧与弧形导轨以 3 组凸轮节 + 中央支撑条作示意近似 |
| [08_open_inner_180_home_demo.png](./screenshots/08_open_inner_180_home_demo.png) | 展开 180° 内屏与相册网页演示 | 初版左侧图库卡片文字因 Canvas `textAlign` 未重置而左偏裁切，且卡片折角数字未随 180° 刷新；两处均已修复，呈现 iOS 27 右侧竖向程序坞与完整图库 | 网页 Canvas 模拟交互界面 |
| [09_exploded_rear_34_labels.png](./screenshots/09_exploded_rear_34_labels.png) & [10_exploded_selected_logic_board.png](./screenshots/10_exploded_selected_logic_board.png) | 100% 分层拆解、3D 避让标签与选中主板详情卡 | 初版标签遮挡屏幕/镜头且深层部件未做遮挡隐藏；已升级为射线遮挡剔除 + 左右页边蓝图式引导线排布，点击「完全拆解」自动切至斜 3/4 视角展示双钢壳电池（L 形电池 1 + 矩形电池 2）、单层主板 + 铜色 VC 均热板、双摄、I/O 副板、Taptic Engine、扬声器与 MagSafe 线圈 | 芯片微小阻容、焊点与排线多层铜箔做简化示意；全程标注「结构示意，非维修指导」 |
| [11_dark_monolith_studio.png](./screenshots/11_dark_monolith_studio.png) | 深色展台摄影棚布光模式 | 验证 3D 环境贴图、灯光与页面暗色玻璃 UI 联动切换，无无关硬件灯效 | 摄影棚布光属视觉照明模拟 |
| [12_desktop_1366x768.png](./screenshots/12_desktop_1366x768.png) | 1366×768 紧凑桌面视口 | 首屏无需滚动即可同时看到完整 3D 手机、全部核心控件、配置摘要与次要折叠项 | — |
| [13_mobile_390x844.png](./screenshots/13_mobile_390x844.png) & [14_mobile_390x844_drawer.png](./screenshots/14_mobile_390x844_drawer.png) | 390×844 移动端视口模拟（收起态与配置抽屉态） | 初版竖屏下展开机身边角裁切；已加入按视口纵横比自动补偿的水平 FOV 距距缩放，实现竖屏整机完整入镜、底部快捷栏直达与分页抽屉无横向溢出 | 属桌面 Playwright 移动视口模拟，非物理真机实测 |

---

## 四、明确区分：已验证 / 已实现尚未真机验证 / 已知限制

### 1. 实际验证通过
- 依赖安装、`vite` 开发服务、`npm run build` 生产构建、`npm run build:single` 单文件离线构建；
- `file://` 直接打开 `iPhone-Duo.html` 且拦截全部外部网络请求下的零报错完整加载（0 外部依赖）；
- 闭合/半展/展开/侧边/底部/铰链/拆解多角度视觉核对、22 轮连续折拆与中途反向压力测试（归位漂移 `0`）、5px 拖动防误选、3D 屏面点按解锁、配色/容量/布光/壁纸持久化与「恢复默认」隔离验证、`1440×900` / `1366×768` / `390×844` 视口模拟无横向溢出。

### 2. 已实现但尚未在对应真实硬件环境验证
- **物理移动真机（iOS Safari / Android Chrome）**：触摸单指旋转、双指缩放、屏幕旋转自适应与系统级输入法/相册文件选择器已在代码层按 Pointer Events + `touch-action` + `orientationchange` 实现，但受当前 Windows 自动化环境限制，**未在真机设备上实际测试**；
- **macOS Safari 桌面端**：WebGL 渲染与 `file://` 双击运行未在物理 macOS Safari 上实测；
- **本地图片文件选择器（`<input type="file">`）**：压缩写入 `localStorage` 与双屏同步、配额降级提示均已在代码实现，自动化脚本中主要验证了内置壁纸持久化路径，用户交互选择本地大图文件尚未逐一覆盖所有图片格式。

### 3. 仍有限制
- **内部微结构精度边界**：受公开拆机资料分辨率与 WebGL 单文件体积限制，内部主板微小器件、铰链百余精密齿轮/弹簧与螺丝螺纹以结构示意建模；微机分 WekiHome 视频样机的地区 SKU 未从原帧独立核验，外观按中国大陆 `A3721`（双 eSIM 无实体卡槽）统一呈现。
- **帧率声明边界**：实测自动化环境为 Windows Playwright Chromium，不同终端显卡性能存在差异，故不声称在所有移动或低功耗设备上固定达到 60fps（代码已采用 `dpr <= 2` 限制、按需重算柔屏几何、移除昂贵全屏透射双通道以兼顾流畅度）。
