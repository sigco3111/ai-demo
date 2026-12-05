/**
 * iPhone Duo (Model A3721 - China Mainland official specs & Apple Developer Dimensional Drawings)
 * Scale convention: 1 Three.js world unit = 10 mm (1 cm).
 */
export const MM = 0.1;

export type FinishId = 'night-sky' | 'star-white';
export type StorageId = '256GB' | '512GB' | '1TB' | '2TB';
export type LightingPresetId = 'soft-studio' | 'dark-monolith' | 'raking-key';
export type ScreenModeId = 'lock' | 'home' | 'camera';
export type WallpaperId = 'dusk-dunes' | 'dawn-dunes' | 'archway' | 'titanium-aurora' | 'custom';
export type EvidenceLevel = '官方确认' | '图片可见' | '示意近似';

export interface FinishSpec {
  id: FinishId;
  nameZh: string;
  nameEn: string;
  swatchHex: string;
  swatchEdgeHex: string;
  frameColor: number;
  hingeSpineColor: number;
  backGlassColor: number;
  plateauColor: number;
  logoColor: number;
  logoMetalness: number;
  logoRoughness: number;
  cameraRingColor: number;
  antennaColor: number;
  buttonColor: number;
  innerTrimColor: number;
  summaryNote: string;
}

export const FINISH_SPECS: Record<FinishId, FinishSpec> = {
  'night-sky': {
    id: 'night-sky',
    nameZh: '夜空色',
    nameEn: 'Night Sky',
    swatchHex: '#253242',
    swatchEdgeHex: '#152030',
    frameColor: 0x263547,        // Mirror-polished deep blue-slate Grade 5 Titanium
    hingeSpineColor: 0x354457,   // Bead-blasted satin 3D-printed Titanium contrast
    backGlassColor: 0x2a3748,    // Matte Ceramic Shield slate-navy glass
    plateauColor: 0x243141,      // Contoured frosted-satin plateau
    logoColor: 0x131b26,         // Subtle deep glossy Apple mark
    logoMetalness: 0.45,
    logoRoughness: 0.14,
    cameraRingColor: 0x29394d,   // Dark polished titanium lens bezel
    antennaColor: 0x3c4b5d,      // Ceramic-fiber antenna insert
    buttonColor: 0x28384c,
    innerTrimColor: 0x11151b,
    summaryNote: '深蓝抛光 5 级钛金属边框 · 微珠喷砂铰链护壳 · 哑光超瓷晶背板'
  },
  'star-white': {
    id: 'star-white',
    nameZh: '星光白色',
    nameEn: 'Star White',
    swatchHex: '#EAE7E0',
    swatchEdgeHex: '#C5C0B6',
    frameColor: 0xd9d5cc,        // Mirror-polished warm silver-champagne Grade 5 Titanium
    hingeSpineColor: 0xc9c4ba,   // Bead-blasted matte warm titanium spine
    backGlassColor: 0xf1efe9,    // Porcelain warm-white Ceramic Shield back glass
    plateauColor: 0xebe8e1,      // Smooth warm-white sculpted camera plateau
    logoColor: 0xdcd9d1,         // Soft translucent-silver Apple mark
    logoMetalness: 0.35,
    logoRoughness: 0.16,
    cameraRingColor: 0xd6d2c9,   // Mirror-polished silver titanium camera bezel
    antennaColor: 0xcbc7be,      // Subtle warm ceramic-fiber antenna insert
    buttonColor: 0xd8d4cb,
    innerTrimColor: 0x15171a,
    summaryNote: '浅银抛光 5 级钛金属边框 · 微珠喷砂铰链护壳 · 暖白超瓷晶背板'
  }
};

export const STORAGE_OPTIONS: StorageId[] = ['256GB', '512GB', '1TB', '2TB'];

/**
 * Dimensions directly sourced from Apple official CN tech specs &
 * Apple Developer Dimensional Drawings (iphone-duo.pdf, 2026-09-09).
 */
export const DIMS = {
  // Overall physical dimensions (mm)
  unfoldedWidth: 164.60,
  unfoldedHeight: 117.80,
  unfoldedBodyDepth: 5.20,     // Official Apple marketing thickness (body)
  cadHalfDepth: 5.48,          // CAD drawing half depth incl. inner trim rim
  closedWidth: 84.10,
  closedHeight: 117.80,
  closedDepth: 11.30,
  weightGrams: 254,

  // Derived half geometry (mm)
  // Unfolded: left half spans [-82.30, -0.55], right half spans [+0.55, +82.30]
  halfOuterEdge: 82.30,
  hingeHalfSeam: 0.55,         // Tight visual seam when flat (180°)
  halfWidth: 81.75,            // 82.30 - 0.55
  halfThickness: 5.20,
  innerTrimLip: 0.28,          // Raised protective inner display trim (5.20 + 0.28 = 5.48 mm)
  closedHalfGap: 0.34,         // Cushion gap between trims when closed (2*5.48 + 0.34 = 11.30 mm)

  // Corner radii (mm) - Detail A & Detail AY
  outerCornerRadius: 16.50,    // G2 continuous squircle outer corner
  hingeCornerRadius: 2.40,     // Tight hinge-side corner (Detail AY)
  frameEdgeBevel: 1.35,        // Rounded polished titanium rail profile (Detail B)

  // Outer 5.4-inch Display (Sheet 1)
  outerDisplayW: 77.17,
  outerDisplayH: 112.28,
  outerGlassW: 79.93,
  outerGlassH: 115.04,
  outerBezelOuter: 2.71,       // Outer/top/bottom housing exterior to active area
  outerBezelHinge: 4.13,       // Hinge exterior to active area (closed width 84.10 -> 2.33 from half seam)
  outerCamFromOuterEdge: 10.71,// 84.10 - 73.39 = 10.71 mm from outer right edge
  outerCamFromTop: 10.62,
  outerCamDiameter: 6.07,
  receiverSlitWidth: 13.12,    // 49.22 - 36.10 mm
  receiverSlitFromTop: 1.40,

  // Inner 7.6-inch Display (Sheet 4)
  innerBorder: 3.45,
  innerDisplayW: 157.70,       // 164.60 - 2*3.45
  innerDisplayH: 110.90,       // 117.80 - 2*3.45
  innerCamFromCenterX: 25.58,  // 107.88 - 82.30 = +25.58 mm (right half!)
  innerCamFromTop: 10.55,      // 117.80 - 107.25

  // Rear Camera Plateau (Sheet 1 Detail D & Sheet 3 Detail N)
  // Coordinates measured from BACK GLASS outer edge (left when viewing back, i.e. +X outer edge of right half!)
  plateauFromOuterEdge: 4.94,
  plateauLength: 55.62,        // 60.56 - 4.94 mm flat capsule top
  plateauFromTop: 4.70,
  plateauHeight: 21.10,        // 25.80 - 4.70 mm
  plateauProtrusion: 3.64,     // Back plate to camera plateau top
  lensTotalProtrusion: 5.72,   // Back plate to sapphire camera glass
  lensRingDiameter: 16.20,     // 2x Ø16.20 mm
  lens1FromOuterEdge: 15.25,   // 48MP Ultra Wide (closer to outer edge)
  lens2FromOuterEdge: 32.98,   // 48MP Fusion Main (closer to hinge)
  lensFromTop: 15.25,
  flashFromOuterEdge: 49.58,
  flashFromTop: 19.70,
  flashDiameter: 3.75,
  rearMicFromOuterEdge: 49.58,
  rearMicFromTop: 10.95,
  rearMicWidth: 3.32,
  rearMicHeight: 1.50,

  // Buttons (Sheet 1 & Sheet 2) - ALL on Back Glass Half (Right half when facing inner display)
  sideBtnFromTop: 42.87,       // Touch ID / Side Button
  sideBtnLength: 15.67,
  sideBtnWidth: 2.83,
  sideBtnProtrusion: 0.45,

  camCtrlFromTop: 84.97,       // Camera Control capacitive sapphire strip
  camCtrlLength: 17.44,
  camCtrlWidth: 2.80,
  camCtrlProtrusion: 0.075,

  volDownFromHinge: 44.35,     // Top edge of Back Glass half (measured from closed hinge exterior)
  volUpFromHinge: 57.73,
  volBtnLength: 10.88,
  volBtnWidth: 2.40,
  volBtnProtrusion: 0.45,

  // Bottom / Top Ports (Sheet 1 Detail C)
  usbcFromHinge: 42.70,        // Bottom edge of Outer Display half
  usbcWidth: 8.59,
  usbcHeight: 2.67,
  screw1FromHinge: 38.42,
  screw2FromHinge: 46.99,
  screwDiameter: 1.50,
  portHoleDiameter: 1.53,
  bottomLeftHoles: [17.78, 20.03, 22.29, 24.54],
  bottomRightHoles: [60.85, 63.10, 65.36, 67.61],
  topSpeakerHoles: [37.0, 39.28, 41.56, 43.84, 46.12, 48.40],

  // MagSafe coil & Apple Logo on Back Glass (Sheet 5)
  magsafeDiameter: 61.50,
  magsafeCenterFromOuterEdge: 41.30,
  magsafeCenterFromTop: 61.31
} as const;

export interface PartMetadata {
  id: string;
  nameZh: string;
  nameEn: string;
  category: 'exterior' | 'display' | 'power' | 'compute' | 'camera' | 'hinge' | 'acoustic';
  half: 'left' | 'right' | 'center';
  evidenceLevel: EvidenceLevel;
  sourceRef: string;
  functionDesc: string;
  confirmedDetail: string;
  approximationNote: string;
}

export const PART_CATALOG: PartMetadata[] = [
  {
    id: 'inner-display',
    nameZh: '7.6 英寸可折叠内屏总成',
    nameEn: '7.6" Foldable Inner Display',
    category: 'display',
    half: 'center',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 中国大陆规格页 / Support 127676 EV_ID / 新闻稿',
    functionDesc: '7.6 英寸超视网膜 XDR OLED 可折叠全面屏（1878×2670，430 ppi），表面带纳米纹理抗眩光表层与高刚度聚合物保护层。',
    confirmedDetail: '展开尺寸 157.70×110.90 mm 可视区、3.45 mm 四边等宽边框、内屏四周保护压条（Inner display trim）及底部钛金属支撑背板。',
    approximationNote: '折叠弯折采用保持弧长的连续网格变形模拟水滴曲率，未做微观多层滑移粘合剂力学仿真。'
  },
  {
    id: 'outer-display',
    nameZh: '5.4 英寸超瓷晶外屏',
    nameEn: '5.4" Outer Display (Ceramic Shield 2)',
    category: 'display',
    half: 'left',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 中国大陆规格页 / CAD Sheet 1 & 3 / Support 127676 EV_CG',
    functionDesc: '闭合态主交互屏（1398×2034，460 ppi），覆盖抗刮划能力提升至 3 倍的超瓷晶面板 2，支持 120Hz ProMotion 与全天候显示。',
    confirmedDetail: '可视区 77.17×112.28 mm，右上角单圆形前置挖孔（Ø6.07 mm），顶部极窄听筒微缝（13.12 mm）。',
    approximationNote: '屏面显示内容为 HTML Canvas 网页模拟，并非真实 iOS 系统运行。'
  },
  {
    id: 'back-glass',
    nameZh: '超瓷晶背板与 MagSafe 线圈',
    nameEn: 'Ceramic Shield Back Glass & MagSafe',
    category: 'exterior',
    half: 'right',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 规格页 / CAD Sheet 1 & 5 / Support 127676 EV_BG',
    functionDesc: '保护背部内部组件并集成一体成型的水平胶囊摄像头底座，内侧贴合 MagSafe（最高 15W）与 Qi2 无线充电磁吸线圈。',
    confirmedDetail: '背板平整哑光玻璃与光滑过渡的凸起底座（高 3.64 mm），内置 Ø61.50 mm MagSafe 磁吸环与 NFC 配件识别区。',
    approximationNote: '背板内侧线圈走线与石墨导热贴膜依据公开结构做简化几何表现。'
  },
  {
    id: 'enclosure-left',
    nameZh: '左侧 5 级钛金属中框（外屏侧）',
    nameEn: 'Left Grade 5 Titanium Frame (Outer Display Side)',
    category: 'exterior',
    half: 'left',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 新闻稿 / CAD Sheet 1 & 5 / Support 127676 Internal_View_CG',
    functionDesc: '外屏侧主结构承重框架，采用镜面抛光 5 级钛金属配陶瓷纤维天线隔条，承载顶部扬声器、电池 2 与 USB-C 接口。',
    confirmedDetail: '外侧边框光滑无物理按键；顶边 6 孔扬声器开孔；底边居中 USB-C 开孔与 2 颗 PL1.1 五角螺丝；全球纯 eSIM 无卡槽。',
    approximationNote: '中框内部 CNC 加强筋与微小螺柱按 127676 俯视图做了结构简化。'
  },
  {
    id: 'enclosure-right',
    nameZh: '右侧 5 级钛金属中框（背板侧）',
    nameEn: 'Right Grade 5 Titanium Frame (Back Glass Side)',
    category: 'exterior',
    half: 'right',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 新闻稿 / CAD Sheet 1 & 2 / Support 127676 Internal_View_BG',
    functionDesc: '背板侧主结构承重框架，承载后置双摄、A20 Pro 主板、L 形电池 1、触感引擎及全部侧边/顶部物理控制按键。',
    confirmedDetail: '顶边音量减/加按键（长 10.88 mm）；右侧触控 ID 侧边按钮（长 15.67 mm）与近乎齐平的相机控制条（长 17.44 mm）；底边对称 4+4 声学开孔与 2 颗螺丝。',
    approximationNote: '内部屏蔽卡扣与按键微动排线采用简化几何表示。'
  },
  {
    id: 'hinge-assembly',
    nameZh: '3D 打印钛金属铰链与中央转轴',
    nameEn: '3D-Printed Titanium Hinge & Spine',
    category: 'hinge',
    half: 'center',
    evidenceLevel: '图片可见',
    sourceRef: 'Apple 新闻稿 / CAD Sheet 7 / Support 127676 EV_CG / WekiHome 拆解',
    functionDesc: '由 100 多个精密组件构成的双轴联动转轴系统，展开时提供中央平整支撑，闭合时容纳水滴弯折空间，外侧覆盖 100% 再生钛 3D 打印微珠喷砂护壳。',
    confirmedDetail: '铰链护壳呈对比鲜明的微珠喷砂哑光钛质感；展开时护壳内收齐平，闭合时外露使整机宽达 84.10 mm；双宽幅跨铰链柔性排线（Interposer Flex）穿越其中。',
    approximationNote: '内部百余微型齿轮、扭簧、弧形导轨与铰链石墨导热通路以模块化支撑板与联动骨架作示意近似，非完整机械仿真。'
  },
  {
    id: 'rear-camera',
    nameZh: '4800 万像素融合式双摄模组',
    nameEn: '48MP Dual Fusion Camera Module',
    category: 'camera',
    half: 'right',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 规格页 / CAD Sheet 1 & 3 / Support 127676 Internal_View_BG #1',
    functionDesc: '包含 4800 万像素融合式超广角（13 mm ƒ/2.2）与 4800 万像素融合式主摄（26 mm ƒ/1.6，传感器位移式 OIS，支持 2 倍光学品质长焦），配原彩闪光灯与后置降噪麦克风。',
    confirmedDetail: '水平双镜筒位于背板左上角（外侧为超广角、内侧为主摄），金属镜头圈直径 16.20 mm、总凸起 5.72 mm，透明/金属支架固定。',
    approximationNote: '镜头内部多片式镜组与传感器位移音圈马达内部结构为光学层次示意。'
  },
  {
    id: 'under-display-camera',
    nameZh: '内屏屏下 FaceTime 摄像头',
    nameEn: 'Under-Display FaceTime Camera',
    category: 'camera',
    half: 'right',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 规格页 / CAD Sheet 4 / Support 127676 Internal_View_BG #2',
    functionDesc: '隐藏于 7.6 英寸内屏右上方像素层下的前置视频通话镜头（ƒ/1.8，1080p 人物居中），闲置时与屏幕融为一体。',
    confirmedDetail: '紧邻后置主摄内侧（距铰链中心右侧 25.58 mm、顶边 10.55 mm），配有独立屏蔽压盖（FaceTime camera cowling）。',
    approximationNote: '微米级屏下透明像素排布仅以极微弱视觉区域提示。'
  },
  {
    id: 'outer-front-camera',
    nameZh: '外屏 1200 万像素 Center Stage 前摄',
    nameEn: 'Outer 12MP Center Stage Camera',
    category: 'camera',
    half: 'left',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 规格页 / CAD Sheet 1 & 3 / Support 127676 Internal_View_CG #2',
    functionDesc: '位于 5.4 英寸外屏右上角的 1200 万像素 Center Stage 摄像头（ƒ/2.2），支持自动构图人物居中与任意方向自拍。',
    confirmedDetail: '独立方形金属壳模组坐落于外屏半边右上角，与外屏 Ø6.07 mm 圆形开孔同轴对齐。',
    approximationNote: '镜头内部光学镜片与传感器封装采用简化表示。'
  },
  {
    id: 'logic-board',
    nameZh: 'A20 Pro 单层主板与 VC 均热板',
    nameEn: 'A20 Pro Logic Board & Vapor Chamber',
    category: 'compute',
    half: 'right',
    evidenceLevel: '图片可见',
    sourceRef: 'Apple 新闻稿 / Support 127676 Internal_View_BG #3 / WekiHome & iFixit 拆解',
    functionDesc: '搭载 2nm 制程 A20 Pro 芯片（6 核 CPU / 7 核 GPU / 双 16 核神经网络引擎）、Apple C2 蜂窝调制解调器与 N1 无线芯片，直连特制 VC 均热板实现高效散热。',
    confirmedDetail: '位于背板侧右上方（紧贴铰链内侧），阶梯竖条状单层 PCB 布局，覆盖黑色石墨/EMI 屏蔽罩并预留双跨轴排线接口。',
    approximationNote: '具体微小阻容元件、芯片丝印编号与内部铜粉烧结均热微通道为示意近似，不虚构未核实器件型号。'
  },
  {
    id: 'battery-1',
    nameZh: '钢壳电池 1（背板侧 L 形电芯）',
    nameEn: 'Battery 1 (Steel-Cased L-Cell)',
    category: 'power',
    half: 'right',
    evidenceLevel: '官方确认',
    sourceRef: 'Support 127676 Internal_View_BG #8 (661-66166) / WekiHome & iFixit 拆解',
    functionDesc: '双电芯架构中的背板侧 L 形高密度钢壳锂离子电池（拆解实测约 1921 mAh / 7.5 Wh），与电池 2 协同实现最高 44 小时外屏视频播放。',
    confirmedDetail: '特征鲜明的 L 形不锈钢外壳，紧密贴合后摄模组下方与单层主板左侧/下方空隙，采用低电压电敏脱胶技术固定。',
    approximationNote: '钢壳表面激光铭文为工艺纹理示意；电芯内部卷绕极片未展开。'
  },
  {
    id: 'battery-2',
    nameZh: '钢壳电池 2（外屏侧主电芯）',
    nameEn: 'Battery 2 (Steel-Cased Primary Cell)',
    category: 'power',
    half: 'left',
    evidenceLevel: '官方确认',
    sourceRef: 'Support 127676 Internal_View_CG #3 (661-66165) / WekiHome & iFixit 拆解',
    functionDesc: '双电芯架构中容量更大的外屏侧大面积矩形钢壳锂离子电池（拆解实测约 2962 mAh / 11.6 Wh；双电芯合计约 4883 mAh / 19.1 Wh）。',
    confirmedDetail: '占据外屏侧主体中部空间的大尺寸银灰不锈钢电池壳，右下角留有 I/O 板避让缺口，同样采用电敏脱胶固定。',
    approximationNote: '电池标签文字与保护板微焊点为简化工艺示意。'
  },
  {
    id: 'io-usbc',
    nameZh: 'I/O 副板与模块化 USB-C 接口',
    nameEn: 'I/O Board & Modular USB-C Port',
    category: 'compute',
    half: 'left',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 规格页 / Support 127676 Internal_View_CG #6 & #7',
    functionDesc: '负责外屏侧供电管理、内外屏显示连接、跨铰链高速信号中转及 USB 3（10Gb/s）/ DisplayPort / 60W 快充接口。',
    confirmedDetail: '位于外屏侧底部，由独立 I/O 副板（带金属屏蔽盖与压盖）和可单独更换的模块化 USB-C 端口总成组成。',
    approximationNote: '板上细微芯片型号与微米级 BTB 针脚采用示意几何。'
  },
  {
    id: 'taptic-engine',
    nameZh: 'Taptic Engine 线性触感引擎',
    nameEn: 'Taptic Engine',
    category: 'acoustic',
    half: 'right',
    evidenceLevel: '官方确认',
    sourceRef: 'CAD Sheet 5 / Support 127676 Internal_View_BG #9 (923-15994)',
    functionDesc: '提供清脆精准的系统触感反馈、按键模拟震动与相机控制触觉回馈。',
    confirmedDetail: '横置于背板侧底部靠近铰链一侧，扁平深灰金属长条壳体，与底部扬声器并排布局。',
    approximationNote: '内部线圈与配重振子未拆开展示。'
  },
  {
    id: 'speakers',
    nameZh: '对称立体声扬声器系统（顶/底）',
    nameEn: 'Stereo Speaker System (Top & Bottom)',
    category: 'acoustic',
    half: 'center',
    evidenceLevel: '官方确认',
    sourceRef: 'Apple 规格页 / Support 127676 Internal_View_CG #1 & BG #11',
    functionDesc: '上下错落分布的双立体声扬声器（外屏侧顶部扬声器 + 背板侧底部扬声器）与主麦克风，支持空间音频与杜比全景声外放。',
    confirmedDetail: '顶部扬声器位于外屏侧左上（对应顶边 6 孔）；底部扬声器位于背板侧左下（对应底边开孔），紧邻主麦克风（#10）。',
    approximationNote: '音腔内部发声单元振膜与泡沫吸音颗粒未剖切展示。'
  },
  {
    id: 'interposer-flex',
    nameZh: '跨铰链互联排线组',
    nameEn: 'Interposer Flex Cables',
    category: 'hinge',
    half: 'center',
    evidenceLevel: '图片可见',
    sourceRef: 'Support 127676 Internal_View_BG #5 & CG #9 / EV_BG #9',
    functionDesc: '连接左右两半机身主板、I/O 副板、双电池及内外屏高速显示通道的高耐折柔性电路排线。',
    confirmedDetail: '双条宽幅黑色柔性排线分别从背板侧主板中部与外屏侧 I/O 板底部穿入铰链轴腔形成弯折桥接。',
    approximationNote: '拆解态以平滑拱形折带示意路径与跨轴连接关系，未建模完整多层聚酰亚胺铜箔叠层。'
  }
];

export interface CameraPreset {
  id: string;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  requiredFold?: number;    // If set, transitions fold angle per coordination rules
  requiredExplode?: number; // If set, transitions explode progress
}

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero',
    label: '3/4 总览',
    shortLabel: '总览',
    position: [14.2, 5.8, 25.8],
    target: [0, 0, 0]
  },
  {
    id: 'closed-front',
    label: '闭合正面',
    shortLabel: '闭合正面',
    position: [-1.8, 0.5, 24.8],
    target: [0, 0, 0],
    requiredFold: 0,
    requiredExplode: 0
  },
  {
    id: 'closed-back',
    label: '闭合背面',
    shortLabel: '背面双摄',
    position: [2.0, 0.8, -24.8],
    target: [0, 0, 0],
    requiredFold: 0,
    requiredExplode: 0
  },
  {
    id: 'open-inner',
    label: '展开内屏',
    shortLabel: '展开内屏',
    position: [0.0, 0.4, 29.2],
    target: [0, 0, 0],
    requiredFold: 180,
    requiredExplode: 0
  },
  {
    id: 'side-buttons',
    label: '侧边按键',
    shortLabel: '侧边按键',
    position: [22.8, 1.8, 5.8],
    target: [3.2, 0, 0],
    requiredFold: 0,
    requiredExplode: 0
  },
  {
    id: 'bottom-ports',
    label: '底部接口',
    shortLabel: '底部接口',
    position: [2.6, -19.8, 11.8],
    target: [0, -4.2, 0],
    requiredFold: 0,
    requiredExplode: 0
  },
  {
    id: 'hinge-detail',
    label: '铰链特写',
    shortLabel: '铰链',
    position: [-16.8, 4.2, -17.5],
    target: [0, 0, -0.4],
    requiredFold: 115,
    requiredExplode: 0
  }
];

/**
 * Fold kinematics reference curve derived from Apple Developer CAD Sheet 7 (0°–90° half-angle).
 * User-facing foldAngle: 0° = Closed, 180° = Fully Flat Unfolded.
 * Internal halfFoldAngle alpha = (180 - foldAngle) / 2 in [0°, 90°].
 */
export function computeHingeKinematics(foldAngleDeg: number) {
  const clamped = Math.max(0, Math.min(180, foldAngleDeg));
  const tClose = 1 - clamped / 180; // 0 = flat (180°), 1 = closed (0°)
  const halfAngleRad = (tClose * Math.PI) / 2; // 0 (flat) -> PI/2 (closed)

  // Center-to-pivot half offset matching Apple CAD Sheet 7:
  // Using sin(halfAngleRad) ensures pivotHalfGap ALWAYS exceeds (halfThickness/2)*sin(alpha)
  // at every intermediate fold angle so the two titanium inner rails NEVER collide or clip the OLED!
  // Flat (alpha=0): 0.55 mm seam; Closed (alpha=PI/2): 2.91 mm half-center (11.30 mm total thickness!)
  const sinA = Math.sin(halfAngleRad);
  const pivotHalfGapMm = DIMS.hingeHalfSeam + sinA * (2.91 - DIMS.hingeHalfSeam);

  // Hinge spine cover stays flush with rear plane when flat (-1.75 mm) and seats tightly
  // between the two closed halves (-0.45 mm -> crown reaches -1.85 mm = 84.10 mm closed width, ZERO gap!)
  const smooth = 0.5 - 0.5 * Math.cos(tClose * Math.PI);
  const spineRetractMm = 1.75 - smooth * 1.3;

  return {
    foldAngleDeg: clamped,
    tClose,
    halfAngleRad,
    pivotHalfGap: pivotHalfGapMm * MM,
    spineZ: -spineRetractMm * MM
  };
}
