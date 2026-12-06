import type { ModuleGroupMeta, PartCatalogEntry } from '../models/types';

export const MODULE_GROUPS: ModuleGroupMeta[] = [
  {
    id: 'tianhe',
    name: '天和核心舱',
    englishName: 'Tianhe Core Module (TH)',
    accentColor: '#4DA6FF',
    summary: '空间站“T”字构型中轴与控制中枢，全长 16.6 米、最大直径 4.2 米、重约 22.5 吨。'
  },
  {
    id: 'wentian',
    name: '问天实验舱（右舷）',
    englishName: 'Wentian Lab Module I (WT)',
    accentColor: '#3EC9A7',
    summary: '永久停泊于右舷停泊口，长 17.9 米、重约 23 吨，集生命科学、出舱主通道与核心平台备份于一体。'
  },
  {
    id: 'mengtian',
    name: '梦天实验舱（左舷）',
    englishName: 'Mengtian Lab Module II (MT)',
    accentColor: '#E6A93B',
    summary: '永久停泊于左舷停泊口，长 17.88 米、重约 23 吨，专注微重力物理实验与自动化货物出舱。'
  },
  {
    id: 'shenzhou-nadir',
    name: '神舟载人飞船（径向常态）',
    englishName: 'Shenzhou Crewed Spacecraft · Nadir',
    accentColor: '#F07167',
    summary: '径向停靠于节点舱天底对接口，三舱一段构型，承担天地往返乘组运输与应急救生职责。'
  },
  {
    id: 'tianzhou',
    name: '天舟货运飞船（后向补给）',
    englishName: 'Tianzhou Cargo Spacecraft · Aft',
    accentColor: '#9B8CFF',
    summary: '对接于天和核心舱后向对接口，承担物资补给、在轨推进剂补加与废弃物下行销毁任务。'
  },
  {
    id: 'shenzhou-fwd',
    name: '神舟载人飞船（前向·轮换）',
    englishName: 'Shenzhou Crewed Spacecraft · Forward',
    accentColor: '#FF9F68',
    summary: '在轨乘组轮换期间停泊于节点舱前向对接口，构成“三舱三船”六人同时驻留构型。',
    handoverOnly: true
  }
];

export const PART_CATALOG: PartCatalogEntry[] = [
  // ===================== 1. 天和核心舱 (9 件) =====================
  {
    id: 'tianhe-node',
    moduleId: 'tianhe',
    name: '天和节点舱（六通球形枢纽）',
    englishName: 'Tianhe Docking Hub / Node Module',
    shortLabel: '节点舱',
    category: '对接枢纽 / 备用气闸',
    metrics: [
      { label: '主体直径', value: '≈ 2.8 m' },
      { label: '接口数量', value: '5 对接/停泊口 + 1 通道' },
      { label: '功能定位', value: '全站交通十字路口' },
      { label: '出舱门位', value: '天顶 (+Y) 备用气闸口' }
    ],
    summary:
      '位于天和核心舱最前端的球形六通加压枢纽，是整个空间站“T”字构型的机械与密封连接中心。前向口迎接来访飞船与实验舱初次对接，左右侧向口永久锁紧问天与梦天实验舱，天底径向口常态停泊神舟载人飞船，天顶设有出舱口。',
    highlights: [
      '采用异体同构周边式对接机构（APAS 衍生型），支持主动捕获与高刚度锁紧',
      '在问天实验舱入轨前承担了空间站首批航天员出舱活动的气闸舱任务',
      '问天、梦天均先对接前向口，再经平面转位机构转移至其左右舷永久停泊'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 0, -3.4],
    labelAnchor: [0, 2.2, 0]
  },
  {
    id: 'tianhe-small-cyl',
    moduleId: 'tianhe',
    name: '天和生活控制舱 · 小柱段',
    englishName: 'Tianhe Small Cylinder (Habitation Section)',
    shortLabel: '天和小柱段',
    category: '航天员生活区',
    metrics: [
      { label: '外径', value: '2.8 m' },
      { label: '轴向长度', value: '≈ 5.0 m' },
      { label: '舱内设施', value: '3 独立卧室 + 1 卫生区' },
      { label: '外径比', value: '大柱段的 2/3（便于整流罩包络）' }
    ],
    summary:
      '连接节点舱与大柱段的 2.8 米直径阶梯柱段。舱内布局 3 个独立静音睡眠区、太空卫生间与防辐射舷窗；较细的直径在发射时于长征五号B 整流罩内留出宝贵的环形空间，用于折叠收纳大型柔性太阳翼、中继天线与控制力矩陀螺。',
    highlights: [
      '每个独立睡眠区均配备定向通风、照明及面向太空的防辐射观察舷窗',
      '外壁对称集成太阳翼驱动机构（SADA）及多台控制力矩陀螺（CMG）组件',
      '表面覆以多层绝热组件（MLI）与航天员出舱防滑扶手及脚步限位器接口'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 0, 0],
    labelAnchor: [0, 1.9, 3.8]
  },
  {
    id: 'tianhe-large-cyl',
    moduleId: 'tianhe',
    name: '天和生活控制舱 · 大柱段与过渡锥',
    englishName: 'Tianhe Large Cylinder & Conical Transition',
    shortLabel: '天和大柱段',
    category: '全站控制与工作中心',
    metrics: [
      { label: '最大直径', value: '4.2 m' },
      { label: '活动空间', value: '核心舱约 50 m³' },
      { label: '外观标识', value: '五星红旗 · CMS · 天和' },
      { label: '核心机柜', value: '综控/环控/无容器/高微重力' }
    ],
    summary:
      '天和核心舱最宽敞的主体区段，经由 2.8 m → 4.2 m 过渡锥段与小柱段平滑相连。内部容纳空间站综合显示与控制台、就餐与健身区、医监医保区及高微重力/无容器材料科学实验机柜，是名副其实的空间站“大脑”。',
    highlights: [
      '4.2 米舱径超过常见地铁车厢宽度，显著改善长期在轨驻留的舒适度',
      '集成环控生保（再生水与氧气循环）核心设备，实现高闭合度物资再生',
      '舱壁外覆热控白漆与金属防微流星体护板，并装有大机械臂目标适配器'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 0, 3.8],
    labelAnchor: [0, 2.7, 9.8]
  },
  {
    id: 'tianhe-resource',
    moduleId: 'tianhe',
    name: '天和后端资源舱与后向对接通道',
    englishName: 'Tianhe Aft Resource Module & Rear Tunnel',
    shortLabel: '天和资源舱',
    category: '动力能源与货运对接',
    metrics: [
      { label: '结构形态', value: '环形非密封资源段 + 后端通道' },
      { label: '后向端口', value: '常态对接天舟货运飞船' },
      { label: '主推进', value: '双组元姿轨控 + 在轨补加管路' },
      { label: '热控系统', value: '深色环向辐射散热器' }
    ],
    summary:
      '套设于核心舱后端的环形非密封资源舱与内部密封通道，集中布置化学推进剂贮箱、轨控主发动机、高压气瓶与高效热辐射散热片，尾端设有后向对接口及推进剂在轨补加接口，供天舟货运飞船停泊并实施“太空加油”。',
    highlights: [
      '内外嵌套结构：中心为供航天员进入天舟搬运物资的加压通道，外环为非密封动力仓',
      '具备自动化管路对接能力，可直接从天舟货运飞船接收补加推进剂',
      '外周布置多组化学姿控推力器与热控辐射排热面'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 0, 7.6],
    labelAnchor: [0, 2.4, 13.6]
  },
  {
    id: 'tianhe-hall-thrusters',
    moduleId: 'tianhe',
    name: 'HET-80 霍尔电推进系统（4 台）',
    englishName: 'Quad HET-80 Hall-Effect Ion Thrusters',
    shortLabel: '霍尔电推进器',
    category: '高效轨道维持动力',
    metrics: [
      { label: '配置数量', value: '4 台 HET-80' },
      { label: '单台推力', value: '80 mN' },
      { label: '推进工质', value: '高纯度氙气 (Xe)' },
      { label: '历史地位', value: '国际首次载人航天器应用' }
    ],
    summary:
      '对称安装于天和核心舱后端资源舱外环的 4 台 80 毫牛级霍尔效应电推进器。通过磁场约束电子电离氙气并高速喷射离子流，以远超化学火箭的比冲持续补偿近地轨道稀薄大气阻力，极大减少推进剂补给频率。',
    highlights: [
      '人类载人航天器首次将霍尔电推进系统投入长期轨道维持实战运行',
      '常态工作时通常两台对称开启，喷口泛起标志性的幽蓝电离氙气羽流光晕',
      '相较纯化学推进可节省数倍燃料消耗，是空间站低成本长寿命运营的关键'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, -3.2, 10.2],
    labelAnchor: [0, -1.6, 14.3]
  },
  {
    id: 'tianhe-solar-stbd',
    moduleId: 'tianhe',
    name: '天和右舷柔性太阳电池翼',
    englishName: 'Tianhe Starboard Flexible Solar Array',
    shortLabel: '天和右太阳翼',
    category: '能源发电系统',
    metrics: [
      { label: '单翼长度', value: '12.6 m' },
      { label: '单翼面积', value: '67 m²' },
      { label: '自由度', value: '单自由度对日跟踪 (SADA)' },
      { label: '安装位置', value: '小柱段右舷外侧' }
    ],
    summary:
      '我国首次在航天器上工程应用的超薄大型柔性太阳电池翼。收拢时折叠如手风琴般紧贴小柱段外壁，入轨后由中心伸展机构拉展成 12.6 米长翼面，采用高转换效率三结砷化镓光伏电池，正面呈深蓝紫色、背面为琥珀金聚酰亚胺基底。',
    highlights: [
      '经实测与工程优化，在三舱 T 字构型建成后继续保留于小柱段提供冗余发电',
      '单翼展开厚度仅毫米级，面密度远低于传统刚性碳纤维基板太阳翼',
      '通过单自由度太阳翼驱动机构随轨道位置旋转，持续追踪太阳光'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [6.4, 1.8, 0.5],
    labelAnchor: [8.5, 0.8, 5.0]
  },
  {
    id: 'tianhe-solar-port',
    moduleId: 'tianhe',
    name: '天和左舷柔性太阳电池翼',
    englishName: 'Tianhe Port Flexible Solar Array',
    shortLabel: '天和左太阳翼',
    category: '能源发电系统',
    metrics: [
      { label: '单翼长度', value: '12.6 m' },
      { label: '双翼总面积', value: '134 m²' },
      { label: '单翼发电', value: '≈ 9 kW 级' },
      { label: '安装位置', value: '小柱段左舷外侧' }
    ],
    summary:
      '与右舷对称布置于天和核心舱小柱段外侧的柔性太阳翼。与右翼共同组成 134 平方米的光伏受光面积，在空间站建造初期独立承担天和与来访神舟/天舟飞船的全部电力供给，并在三舱合体后作为重要电源备份。',
    highlights: [
      '采用手风琴式二维折叠设计，大幅压缩发射包络体积',
      '光电转换效率超过 30%，配合锂离子蓄电池组保证阴影区不间断供电',
      '具备独立驱动轴与防遮挡构型裕度，与实验舱保持安全净距'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [-6.4, 1.8, 0.5],
    labelAnchor: [-8.5, 0.8, 5.0]
  },
  {
    id: 'tianhe-relay-antenna',
    moduleId: 'tianhe',
    name: '天链高增益中继通信天线',
    englishName: 'Tianlian High-Gain Relay Antenna',
    shortLabel: '中继通信天线',
    category: '天地测控通信',
    metrics: [
      { label: '安装位置', value: '小柱段天顶 (+Y) 支架' },
      { label: '通信链路', value: '对接地球同步轨道天链中继卫星' },
      { label: '双向驱动', value: '俯仰 / 方位双轴伺服云台' },
      { label: '核心作用', value: '天地高速语音/高清视频/遥测' }
    ],
    summary:
      '架设于天和核心舱小柱段天顶侧的抛物面高增益中继通信天线。它向上瞄准 3.6 万公里高空的“天链”数据中继卫星系统，搭建起覆盖率超 85% 的太空高速信息立交桥，保障“天宫课堂”高清直播与全天候天地实时通话。',
    highlights: [
      '双轴万向支架可自动锁定头顶飞越的地球同步轨道天链中继星',
      '打破地面测控站弧段限制，支持实时高清视频、高速科研数据下传',
      '天线反射面采用轻量化碳纤维复合材料与精密镀层'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 4.6, -0.4],
    labelAnchor: [0, 3.6, 3.1]
  },
  {
    id: 'tianhe-large-arm',
    moduleId: 'tianhe',
    name: '空间站大机械臂（10.2 m 七自由度）',
    englishName: 'Chinarm Large Robotic Arm (CMM)',
    shortLabel: '10.2m 大机械臂',
    category: '舱外智能作业机械臂',
    metrics: [
      { label: '展开总长', value: '10.2 m' },
      { label: '自由度', value: '7 DOF（肩3 / 肘1 / 腕3）' },
      { label: '最大承载', value: '25 吨（可转位整个实验舱）' },
      { label: '自重', value: '约 738 kg' }
    ],
    summary:
      '我国目前智能程度最高、规模与技术难度最大的空间机器人系统。采用中央对称的“肩-肘-腕”7 自由度结构，两端各配有相同的末端执行器，能像尺蠖一样利用遍布舱体的目标适配器在空间站表面自主“爬行”。',
    highlights: [
      '25 吨级超大承载能力，既可托举航天员开展出舱维修，也能抓取整舱实施转位',
      '双端对称末端执行器内置视觉相机与力传感器，实现大范围舱表爬行转移',
      '可与问天实验舱 5 米小机械臂在轨对接级联，形成长达 15 米的超级组合臂'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [3.2, 4.4, 4.2],
    labelAnchor: [2.8, 3.2, 9.2]
  },

  // ===================== 2. 问天实验舱 (6 件) =====================
  {
    id: 'wentian-docking',
    moduleId: 'wentian',
    name: '问天前向对接与平面转位机构',
    englishName: 'Wentian Docking Ring & Indexing Arm',
    shortLabel: '问天对接与转位机构',
    category: '舱段对接与转位',
    metrics: [
      { label: '对接方式', value: '异体同构周边式对接机构' },
      { label: '转位方式', value: '前向口 90° 平面转位至右舷' },
      { label: '气密通道', value: '直径 ≈ 0.8 m 双向承压门' },
      { label: '辅助机制', value: '单自由度专用转位机械臂' }
    ],
    summary:
      '位于问天实验舱最前端的核心连接组件。2022 年 7 月问天入轨时，先借此与天和前向对接口完成交会对接；随后通过自带的平面转位机构脱离前向口并平稳旋转 90°，永久锁紧于节点舱右舷（IV 象限）停泊口。',
    highlights: [
      '集成 12 组高强度电动锁钩，实现 23 吨级大型实验舱的刚性气密锁紧',
      '外侧折叠收纳专用转位机械臂，仅在舱段转位任务中展开驱动 90° 大角度摆动',
      '对接面内置电源、信息、热控流体跨舱互联盲插接口'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [-2.8, 0, 0],
    labelAnchor: [2.2, 1.8, 0]
  },
  {
    id: 'wentian-work',
    moduleId: 'wentian',
    name: '问天工作舱（生命科学实验室）',
    englishName: 'Wentian Pressurized Work Module',
    shortLabel: '问天工作舱',
    category: '生命科学 / 平台备份',
    metrics: [
      { label: '柱段直径', value: '4.2 m' },
      { label: '舱段长度', value: '≈ 9.5 m' },
      { label: '居住扩容', value: '新增 3 睡眠区 + 1 卫生区' },
      { label: '科学机柜', value: '生命生态/生物技术/科学手套箱/变重力' }
    ],
    summary:
      '目前我国尺寸最大的单舱载人密封工作舱。内部不仅布设了面向动植物培养与细胞研究的生命科学实验柜，还集成完整的能源、控制、再生生保系统及 3 个纵向布局睡眠区，使空间站具备双中心容错备份及 6 人轮换居住能力。',
    highlights: [
      '承担全站关键平台管理功能的冗余备份，核心舱异常时可无缝接管整站控制',
      '舱内睡眠区呈“竖立式”布局，配有防辐射舷窗，与天和 3 卧室合计支持 6 人同住',
      '配备宽阔的工作台与全景科学观察窗，完成过多次“天宫课堂”太空授课'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [0, 0, 0],
    labelAnchor: [7.5, 2.7, 0]
  },
  {
    id: 'wentian-airlock',
    moduleId: 'wentian',
    name: '问天“外方内圆”出舱气闸舱与暴露平台',
    englishName: 'Wentian EVA Airlock & 22-Port Exposure Platform',
    shortLabel: '问天气闸舱',
    category: '航天员主出舱通道',
    metrics: [
      { label: '建筑构型', value: '外方内圆（外桁架方盒 + 内圆柱加压室）' },
      { label: '内部空间', value: '12–13 m³（显著大于节点舱）' },
      { label: '出舱门径', value: 'Ø 1.0 m（面向天底 -Y 方向）' },
      { label: '舱外接口', value: '22 个标准暴露载荷适配器' }
    ],
    summary:
      '问天实验舱最具辨识度的外观标志：外部为切角方形承力框架与设备包络，内部则是耐压圆柱形气闸室。它取代天和节点舱成为空间站常态航天员出舱主通道，外部四壁密集集成 22 个标准舱外载荷适配器用于“即插即用”空间暴露实验。',
    highlights: [
      '1 米大口径圆形下置出舱门让身着“飞天”舱外服的航天员携大件工具进出更从容',
      '独立泄压与复压系统，出舱期间完全不干扰节点舱交通与核心舱正常运行',
      '外部方形桁架表面布置 22 个标准载荷适配器，支持机械臂全自动插拔更换实验包'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [3.6, 0, 0],
    labelAnchor: [14.0, 2.6, 0]
  },
  {
    id: 'wentian-small-arm',
    moduleId: 'wentian',
    name: '问天小机械臂（5 m 精细作业臂）',
    englishName: 'Wentian Small Robotic Arm (5 m)',
    shortLabel: '5m 小机械臂',
    category: '高精度舱外操作',
    metrics: [
      { label: '展开长度', value: '约 5.0 m' },
      { label: '自由度', value: '7 DOF（末端定位精度更高）' },
      { label: '最大负载', value: '3 吨' },
      { label: '组合模式', value: '与大臂级联成 15 m 组合臂' }
    ],
    summary:
      '安装于问天实验舱气闸舱外壁的轻巧高精度 7 自由度机械臂。相比 10.2 米大力士型大机械臂，小臂自重更轻、定位精度高出数倍，专门负责照料问天舱外暴露实验载荷，并可与大机械臂末端对接形成 15 米组合臂覆盖全站。',
    highlights: [
      '专为精细化科学载荷安装、插拔与舱外状态巡检优化设计',
      '同样具备双端对称末端执行器，可在实验舱表面自主爬行转移作业点',
      '大小臂级联后作业半径扩大至 15 米，几乎可触达三舱组合体任意角落'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [3.4, 4.4, -2.6],
    labelAnchor: [13.5, 3.0, -1.8]
  },
  {
    id: 'wentian-resource',
    moduleId: 'wentian',
    name: '问天资源舱与双自由度对日定向机构',
    englishName: 'Wentian Resource Module & Dual-Axis SADA',
    shortLabel: '问天资源舱',
    category: '能源动力尾段',
    metrics: [
      { label: '结构位置', value: '问天实验舱远端尾部' },
      { label: '定向机构', value: 'α + β 双自由度对日定向云台' },
      { label: '舱内配置', value: '推进剂贮箱 / 电源控制 / 储物' },
      { label: '防遮挡优势', value: '远离核心舱主干，视野无遮挡' }
    ],
    summary:
      '位于问天实验舱最外端的非密封收缩尾段，承担实验舱自主飞行期的推进与能源管理，尾部装设精密的双自由度太阳翼对日定向驱动机构（SADA），使巨型太阳翼能像向日葵一样在两个轴向同步追踪太阳光。',
    highlights: [
      '将大型驱动机构置于实验舱远端，彻底规避来访飞船和相邻舱段造成的阴影遮挡',
      '双自由度导电滑环支持超万瓦级大电流与控制信号无缠绕连续旋转传输',
      '配置姿控发动机组，在独立交会对接阶段为 23 吨重的问天舱提供精准姿态控制'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [7.4, 0, 0],
    labelAnchor: [17.8, 2.2, 0]
  },
  {
    id: 'wentian-solar-wings',
    moduleId: 'wentian',
    name: '问天双自由度巨型柔性太阳翼（55 m 翼展）',
    englishName: 'Wentian 55m Dual-Axis Flexible Solar Wings',
    shortLabel: '问天 55m 太阳翼',
    category: '主发电阵列',
    metrics: [
      { label: '单翼长度', value: '27 m（天顶/天底双翼对称）' },
      { label: '双翼总展', value: '≈ 55 m' },
      { label: '单套面积', value: '≈ 138 m²' },
      { label: '额定功率', value: '单翼可达 18 kW 级' }
    ],
    summary:
      '安装于问天资源舱最尾端的两幅超大型柔性太阳电池翼，总翼展约 55 米、展开面积堪比标准篮球场。双翼通过中心三角形自动伸展桁架绷紧柔性光伏毯，与梦天同型太阳翼共同贡献全站约 80% 的澎湃电力。',
    highlights: [
      '采用两列柔性光伏电池毯 + 居中三角形轻质折叠伸展桁架的高刚度结构',
      '单翼长 27 米却能折叠进厚度仅十余厘米的发射收纳箱中随长五B入轨',
      '配合双自由度云台全天候对日定向，实现超万瓦级高效率发电与并网配电'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [11.6, 0, 0],
    labelAnchor: [19.2, 16.0, 0]
  },

  // ===================== 3. 梦天实验舱 (7 件) =====================
  {
    id: 'mengtian-docking',
    moduleId: 'mengtian',
    name: '梦天前向对接与平面转位机构',
    englishName: 'Mengtian Docking Ring & Indexing Arm',
    shortLabel: '梦天对接与转位机构',
    category: '舱段对接与转位',
    metrics: [
      { label: '对接方式', value: '异体同构周边式对接机构' },
      { label: '转位节点', value: '2022 年 11 月转位至左舷' },
      { label: '历史意义', value: '标志着“T”字基本构型全面建成' },
      { label: '密封锁紧', value: '12 组电动高强度锁紧组件' }
    ],
    summary:
      '梦天实验舱前端与天和核心舱节点舱左舷停泊口相连的刚性对接与转位总成。2022 年 11 月 3 日梦天顺利完成水平面 90° 转位并锁紧于节点舱左舷，中国空间站三舱“T”字基本构型由此正式定型。',
    highlights: [
      '先与天和前向对接，再借由转位机构左旋 90° 锁入左舷永久停泊口',
      '形成左右对称的 T 字横梁受力结构，显著提升组合体动力学稳定性',
      '跨舱提供高压母线电力并网、高速光纤总线与热控管路连接'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [2.8, 0, 0],
    labelAnchor: [-2.2, 1.8, 0]
  },
  {
    id: 'mengtian-work',
    moduleId: 'mengtian',
    name: '梦天工作舱（微重力科学工场）',
    englishName: 'Mengtian Pressurized Work Module',
    shortLabel: '梦天工作舱',
    category: '微重力物理实验室',
    metrics: [
      { label: '总长 / 柱段', value: '9.3 m（柱段 6.6 m）' },
      { label: '舱段直径', value: '4.2 m' },
      { label: '工作空间', value: '超过 32 m³（无睡眠区）' },
      { label: '核心机柜', value: '流体/材料/燃烧/超冷原子/高精度时频' }
    ],
    summary:
      '纯粹面向前沿科学研究的太空“工作室”。舱内不设睡眠区与卫生间，将全部空间让渡给 13 个高密度科学实验机柜，涵盖空间冷原子钟、高温材料炉、流体物理、燃烧科学和在线维修装调等世界领先的科研装置。',
    highlights: [
      '搭载我国空间站首套高精度时频实验系统（氢钟/铷钟/光钟与冷原子微波钟）',
      '全密封 4.2 米大直径柱段，具备低微重力噪声隔振设计与高功率散热能力',
      '外观为流畅的一体化圆柱体，显著区别于问天的方形气闸区段'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [0, 0, 0],
    labelAnchor: [-7.2, 2.7, 0]
  },
  {
    id: 'mengtian-payload-shell',
    moduleId: 'mengtian',
    name: '梦天载荷舱外筒（含方形弧形自动舱门）',
    englishName: 'Mengtian Outer Payload Bay & 1.2m Sliding Hatch',
    shortLabel: '梦天载荷舱外筒',
    category: '双舱嵌套外舱',
    metrics: [
      { label: '载荷舱长', value: '4.5 m' },
      { label: '载荷舱直径', value: '4.1 m' },
      { label: '自动舱门', value: '1.2 m × 1.2 m 弧形滑移门' },
      { label: '特色设计', value: '包裹内嵌货物气闸舱的“套娃”外筒' }
    ],
    summary:
      '梦天实验舱独创“双舱嵌套（套娃）”构型的外层非密封圆柱舱体。爆炸展开时该外筒将向上抬升，直观揭示隐藏于内部的密封货物气闸舱；外壁开有我国首个 1.2 米宽全自动弧形滑移方形舱门，用于大尺寸科学载荷自动进出。',
    highlights: [
      '非密封外筒在保持流线气动外形的同时，为舱外载荷提供遮挡与安装基座',
      '首创 1.2 m × 1.2 m 电动弧形滑移门，贴合圆柱壁面开闭，零干涉且密封可靠',
      '爆炸视图中上移分离，直观展示梦天标志性的内外套娃嵌套布局'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-3.8, 5.2, 0],
    labelAnchor: [-13.7, 2.7, 0]
  },
  {
    id: 'mengtian-cargo-airlock',
    moduleId: 'mengtian',
    name: '梦天内嵌式货物气闸舱（双舱嵌套内芯）',
    englishName: 'Mengtian Nested Cargo Airlock & Transfer Rail',
    shortLabel: '内嵌货物气闸舱',
    category: '自动化货运出舱枢纽',
    metrics: [
      { label: '内舱尺寸', value: '长 2.3 m · 直径 2.2 m' },
      { label: '内部容积', value: '约 8 m³' },
      { label: '单次运力', value: '400 kg / 1.15×1.2×0.9 m' },
      { label: '核心机构', value: '电动载荷转移导轨与捕获平台' }
    ],
    summary:
      '巧妙“藏身”于梦天载荷舱内部的专用密封货物气闸舱。航天员在舱内将大型科学载荷固定于转移机构后关闭内门并自动抽真空，打开外侧方形自动舱门即可将重达 400 公斤的载荷自动送出舱外，由机械臂抓走安装，全程无需航天员出舱。',
    highlights: [
      '世界先进的全自动货物气闸架构，将航天员从繁重的高风险出舱搬运中解放出来',
      '内置伸缩载荷转移导轨，单次可输送 400 公斤级大型实验箱体',
      '与工作舱及外层载荷舱形成双舱嵌套，在 45%–100% 爆炸阶段完整现身'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-3.8, 0, 0],
    labelAnchor: [-13.7, -1.5, 0]
  },
  {
    id: 'mengtian-exposure-platforms',
    moduleId: 'mengtian',
    name: '展开式舱外暴露平台与微小卫星释放机构',
    englishName: 'Deployable Exposure Platforms & MicroSat Deployer',
    shortLabel: '展开式暴露平台/微星释放',
    category: '舱外实验与卫星部署',
    metrics: [
      { label: '展开平台', value: '2 块（2.0 m × 2.5 m / 块）' },
      { label: '布置象限', value: '载荷舱外壁第一、三象限' },
      { label: '拓展功能', value: '百公斤级微小卫星在轨弹射释放' },
      { label: '标准接口', value: '多工位供电/数传一体化适配器' }
    ],
    summary:
      '安装于梦天载荷舱外壁的两块大型折叠展开式舱外暴露实验平台及配套的微小卫星在轨释放机构。入轨后两块 2 m × 2.5 m 平台自动展开锁定，搭载大量空间环境、天文与材料暴露装置，并让中国空间站具备了在轨发射微小卫星的能力。',
    highlights: [
      '两块大型平板桁架结构大幅扩展空间站舱外暴露实验挂载面积',
      '支持利用货物气闸舱送出并经机械臂挂载微小卫星释放器，实施精准在轨弹射入轨',
      '为高校、科研院所与国际合作实验载荷提供标准化外挂试验工位'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-3.8, -3.6, 4.2],
    labelAnchor: [-13.7, -2.5, 2.2]
  },
  {
    id: 'mengtian-resource',
    moduleId: 'mengtian',
    name: '梦天资源舱与双自由度对日定向机构',
    englishName: 'Mengtian Resource Module & Dual-Axis SADA',
    shortLabel: '梦天资源舱',
    category: '能源动力尾段',
    metrics: [
      { label: '舱段长度', value: '≈ 5.1 m（含尾段过渡）' },
      { label: '最大直径', value: '> 2.5 m 收缩尾锥结构' },
      { label: '对日驱动', value: '双自由度对日定向旋转云台' },
      { label: '供电并网', value: '全站高压母线并网供电' }
    ],
    summary:
      '位于梦天实验舱最左端的非密封资源尾段，与问天资源舱对称布局于 T 字横梁两端。负责安装推进系统、电源控制单元与尾部双自由度太阳翼旋转驱动机构，为梦天高能耗科学实验机柜及全站电网持续输电。',
    highlights: [
      '与问天尾部构成对称平衡的 T 字横梁惯量分布，降低整站姿态控制能耗',
      '内置高效热控回路与推进系统，独立支撑发射后的快速自主交会对接',
      '尾部承载巨型双自由度柔性太阳翼根部旋转滑环机构'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-7.8, 0, 0],
    labelAnchor: [-17.8, 2.2, 0]
  },
  {
    id: 'mengtian-solar-wings',
    moduleId: 'mengtian',
    name: '梦天双自由度巨型柔性太阳翼（55.6 m 翼展）',
    englishName: 'Mengtian 55.6m Dual-Axis Flexible Solar Wings',
    shortLabel: '梦天 55.6m 太阳翼',
    category: '主发电阵列',
    metrics: [
      { label: '单翼长度', value: '27 m（天顶/天底对称展开）' },
      { label: '双翼总展', value: '≈ 55.6 m' },
      { label: '单套面积', value: '138 m²' },
      { label: '发电效能', value: '与问天共供全站约 80% 电力' }
    ],
    summary:
      '架设于梦天资源舱左端尾部的同型双自由度巨型柔性太阳翼。与右舷问天太阳翼遥相呼应，形成气势磅礴的对称“四巨翼”太空电站格局，为空间站数十台大功率科学实验柜、生命维持与电推进系统提供充沛电能。',
    highlights: [
      '采用超薄柔性基板与三结砷化镓电池，正面蓝紫晶格、背面琥珀金聚酰亚胺覆层',
      '双自由度对日定向驱动保证空间站处于任何轨道倾角时均维持高发电效率',
      '具备独立电控隔离与并网调配能力，可跨舱为整个组合体调峰供电'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-11.8, 0, 0],
    labelAnchor: [-19.2, 16.0, 0]
  },

  // ===================== 4. 神舟载人飞船 · 径向常态 (4 件) =====================
  {
    id: 'shenzhou-nadir-orbital',
    moduleId: 'shenzhou-nadir',
    name: '神舟轨道舱与前向对接机构（径向）',
    englishName: 'Shenzhou Orbital Module & Docking Ring (Nadir)',
    shortLabel: '神舟轨道舱',
    category: '载人飞船 · 前舱',
    metrics: [
      { label: '舱径 / 长度', value: 'Ø 2.25 m · 长约 3.1 m' },
      { label: '停泊端口', value: '天和节点舱天底 (-Y) 径向口' },
      { label: '附属能源', value: '一对小型刚性太阳电池翼' },
      { label: '主要用途', value: '进出通道 / 应急储物 / 气闸备份' }
    ],
    summary:
      '神舟载人飞船“三舱一段”构型的前端圆桶形密封舱段，顶部装有主动异体同构周边式对接机构，常态径向垂直对接于天和节点舱朝向地球的天底口。入轨期间供航天员缓冲通道、储存下行物品，返回前与返回舱分离留轨再入烧毁。',
    highlights: [
      '前端配置高精度激光/微波/光学交会对接敏感器与十字靶标照明灯',
      '舱壁装有两扇小型辅助太阳翼与通信鞭状天线',
      '兼顾气闸功能设计，可作为航天员独立飞行阶段的生活与拓展空间'
    ],
    stage1Offset: [0, -6.5, 0],
    stage2Offset: [0, 0, 0],
    labelAnchor: [1.8, -3.3, 0]
  },
  {
    id: 'shenzhou-nadir-reentry',
    moduleId: 'shenzhou-nadir',
    name: '神舟返回舱（钟形钝头座舱 · 径向）',
    englishName: 'Shenzhou Reentry Capsule (Nadir)',
    shortLabel: '神舟返回舱',
    category: '载人飞船 · 指挥与返回',
    metrics: [
      { label: '最大直径', value: '2.5 m（高约 2.0 m）' },
      { label: '内部容积', value: '约 6 m³（可乘 3 名航天员）' },
      { label: '气动外形', value: '大钝头倒锥体（钟形）' },
      { label: '核心防护', value: '耐千度高温烧蚀防热大底' }
    ],
    summary:
      '神舟飞船的指挥控制中枢，也是唯一承载 3 名航天员穿越黑障、安全返回东风着陆场的舱段。其经典钟形钝头气动外形可在再入大气层时产生可控升阻比以降低过载，外覆高隔热烧蚀防热层并配有 2 个耐高温石英玻璃舷窗。',
    highlights: [
      '停靠空间站期间处于待命值守状态，随时可充当全员 30 分钟应急撤离“救生艇”',
      '底部配烧蚀防热大底与着陆反推发动机，保障降落伞着陆瞬间柔和缓冲',
      '与轨道舱及推进舱间设有爆炸螺栓分离机构，返回制动后精准解锁抛离'
    ],
    stage1Offset: [0, -6.5, 0],
    stage2Offset: [0, -3.2, 0],
    labelAnchor: [1.9, -5.8, 0]
  },
  {
    id: 'shenzhou-nadir-service',
    moduleId: 'shenzhou-nadir',
    name: '神舟推进舱（金色 MLI 动力舱 · 径向）',
    englishName: 'Shenzhou Service / Propulsion Module (Nadir)',
    shortLabel: '神舟推进舱',
    category: '载人飞船 · 动力与能源',
    metrics: [
      { label: '最大直径', value: '2.8 m（底部喇叭形裙边）' },
      { label: '主发动机', value: '4 台 2500 N 主轨控发动机' },
      { label: '外观特色', value: '标志性金色多层隔热箔 (MLI)' },
      { label: '核心功能', value: '变轨机动 / 姿态控制 / 返回制动' }
    ],
    summary:
      '位于神舟飞船尾部的非密封动力舱段，外覆耀眼的金色聚酰亚胺多层隔热组件，与银白色空间站主体形成极具辨识度的视觉对比。内部集成 4 台大推力轨控主发动机、多组姿控推力器、燃料贮箱与环控温控核心设备。',
    highlights: [
      '金色热控包覆有效反射太阳强辐射，维持飞船长达半年的在轨停靠热平衡',
      '底部 4 台主发动机负责发射后快速自主变轨追赶空间站及离轨返回制动点火',
      '停靠期间通过并网电缆由空间站供电，自身蓄电池与推进剂保持最佳返航状态'
    ],
    stage1Offset: [0, -6.5, 0],
    stage2Offset: [0, -6.4, 0],
    labelAnchor: [2.0, -8.8, 0]
  },
  {
    id: 'shenzhou-nadir-solar',
    moduleId: 'shenzhou-nadir',
    name: '神舟主刚性太阳电池翼（17 m 翼展 · 径向）',
    englishName: 'Shenzhou 17m Main Rigid Solar Arrays (Nadir)',
    shortLabel: '神舟主太阳翼',
    category: '载人飞船 · 光伏发电',
    metrics: [
      { label: '总翼展', value: '约 17 m' },
      { label: '翼面结构', value: '双侧四折刚性碳纤维基板' },
      { label: '安装部位', value: '推进舱中段对称驱动轴' },
      { label: '对日机制', value: '单自由度自动对日旋转' }
    ],
    summary:
      '安装于神舟推进舱两侧的一对大型四折刚性太阳电池翼，完全展开后总跨度约 17 米。在飞船独立交会对接和撤离返回阶段为整船提供主电源，停靠于空间站径向口期间亦可根据姿态调整受光角并辅助供电。',
    highlights: [
      '采用轻质蜂窝夹层刚性碳纤维框架，展开迅速且抗姿控点火过载能力强',
      '每侧由四块光伏子板铰接组成，表面布设高可靠性空间级太阳电池片',
      '停泊于节点舱天底口时位于实验舱下方，与全站太阳翼保持充分安全间隙'
    ],
    stage1Offset: [0, -6.5, 0],
    stage2Offset: [0, -6.6, 3.6],
    labelAnchor: [6.0, -8.6, 0]
  },

  // ===================== 5. 天舟货运飞船 (3 件) =====================
  {
    id: 'tianzhou-cargo',
    moduleId: 'tianzhou',
    name: '天舟全密封货物舱与主动对接机构',
    englishName: 'Tianzhou Pressurized Cargo Module (Ø3.35m)',
    shortLabel: '天舟货物舱',
    category: '太空快递 · 物资补给',
    metrics: [
      { label: '最大直径', value: '3.35 m' },
      { label: '上行载货', value: '最高 7.4 吨（改进型）' },
      { label: '有效货容', value: '约 22.5 m³ 密封装载空间' },
      { label: '停泊口', value: '天和核心舱后向 (+Z) 对接口' }
    ],
    summary:
      '现役全球运力最强的现役货运飞船核心舱段（自天舟六号改进型起载货能力达 7.4 吨）。采用 3.35 米大直径全密封设计，舱内分区码放货包，为乘组运送数月所需的航天食品、饮用水、实验设备与舱外服备件；任务结束后装满生活废弃物再入销毁。',
    highlights: [
      '世界领先的载货比（超过 50%），每 8 个月仅需补给一次即可支撑 3 人乘组运行',
      '前端配备主动对接机构与在轨推进剂补加浮动液路接头',
      '支持 2–3 小时级超快速自主交会对接，被誉为“太空顺丰快递”'
    ],
    stage1Offset: [0, 0, 11.5],
    stage2Offset: [0, 0, 0],
    labelAnchor: [0, 2.4, 18.6]
  },
  {
    id: 'tianzhou-service',
    moduleId: 'tianzhou',
    name: '天舟推进舱与在轨推进剂补加系统',
    englishName: 'Tianzhou Service Module & Refueling System',
    shortLabel: '天舟推进舱',
    category: '太空加油与轨控支援',
    metrics: [
      { label: '整船总长', value: '10.6 m（起飞重约 13.5–14 t）' },
      { label: '太空加油', value: '可补加超 2 吨液体推进剂' },
      { label: '组合轨控', value: '可代理整个空间站实施大推力抬轨' },
      { label: '供电母线', value: '100 V 高压光伏配电系统' }
    ],
    summary:
      '位于天舟货运飞船尾部的非密封动力舱，内置大容量推进剂贮箱、4 台主发动机与 24 台姿控发动机。停靠于天和后向对接口期间，不仅能为空间站自动输送补加推进剂，还能直接点火推动百吨级空间站组合体抬升轨道或规避太空碎片。',
    highlights: [
      '承担组合体主要应急避碰与大幅轨道抬升机动，是名副其实的“太空拖船”',
      '高效高压气液补加管路支持多次可重复的太空燃料传输作业',
      '舱尾集成多组主/姿控喷口与金色/银色多层绝热包覆'
    ],
    stage1Offset: [0, 0, 11.5],
    stage2Offset: [0, 0, 3.8],
    labelAnchor: [0, 2.2, 23.6]
  },
  {
    id: 'tianzhou-solar',
    moduleId: 'tianzhou',
    name: '天舟太阳电池翼（14.9 m 翼展）',
    englishName: 'Tianzhou 14.9m Solar Arrays',
    shortLabel: '天舟太阳翼',
    category: '货运飞船发电系统',
    metrics: [
      { label: '展开翼展', value: '14.9 m' },
      { label: '双翼面积', value: '约 30 m²' },
      { label: '电池架构', value: '高效三结砷化镓半刚性三折翼' },
      { label: '并网能力', value: '100 V 体制与空间站母线互联' }
    ],
    summary:
      '对称安装于天舟推进舱两侧的三折高效太阳电池翼，总展开跨度 14.9 米。自主飞行期间为天舟的制冷货柜与制导导航供电，停靠空间站后可通过 100 V 并网供电体系与核心舱共享能量。',
    highlights: [
      '轻量化三折面板结构，展开迅速，适配长征七号运载火箭整流罩包络',
      '与天和核心舱及实验舱采用统一 100 V 高压母线体制，支持双向并网互助',
      '位于空间站最后端，远离 T 字横梁无遮挡'
    ],
    stage1Offset: [0, 0, 11.5],
    stage2Offset: [0, 3.2, 5.4],
    labelAnchor: [5.5, 1.8, 23.2]
  },

  // ===================== 6. 神舟载人飞船 · 前向轮换 (4 件, 3+3 模式) =====================
  {
    id: 'shenzhou-fwd-orbital',
    moduleId: 'shenzhou-fwd',
    name: '神舟轨道舱与对接机构（前向·轮换）',
    englishName: 'Shenzhou Orbital Module (Forward Handover)',
    shortLabel: '轮换神舟轨道舱',
    category: '轮换飞船 · 前舱',
    metrics: [
      { label: '对接端口', value: '天和节点舱前向 (-Z) 轴向口' },
      { label: '构型状态', value: '“三舱三船”在轨交接班' },
      { label: '同时驻留', value: '6 名航天员同框在轨工作' },
      { label: '舱段直径', value: 'Ø 2.25 m（配小型太阳翼）' }
    ],
    summary:
      '在轨乘组轮换窗口期停泊于天和节点舱前向对接口的第二艘神舟飞船轨道舱。新旧两个三人乘组在此期间共同在轨工作约 5 天，完成空间站钥匙交接、在轨实验状态交付后，上一批乘组搭乘另一艘神舟返回地球。',
    highlights: [
      '沿空间站飞行正前方向实施轴向交会对接，形成宏伟的“三舱三船”全盛构型',
      '双神舟在轨期间同时为 6 名航天员提供双份独立应急返回运力保障',
      '与径向神舟结构一致，前端主动对接机构精准锁紧于节点舱前向端口'
    ],
    stage1Offset: [0, 0, -7.8],
    stage2Offset: [0, 0, 0],
    labelAnchor: [0, 2.0, -3.3],
    handoverOnly: true
  },
  {
    id: 'shenzhou-fwd-reentry',
    moduleId: 'shenzhou-fwd',
    name: '神舟返回舱（前向·轮换）',
    englishName: 'Shenzhou Reentry Capsule (Forward Handover)',
    shortLabel: '轮换神舟返回舱',
    category: '轮换飞船 · 返回座舱',
    metrics: [
      { label: '最大直径', value: '2.5 m（高 2.0 m）' },
      { label: '乘员编制', value: '3 人（新抵达轮换乘组）' },
      { label: '气动构型', value: '钟形钝头倒锥体' },
      { label: '停靠时长', value: '约 6 个月在轨值守' }
    ],
    summary:
      '前向轮换神舟飞船的载人返回舱。承载新一批 3 名航天员抵站交接后，将继续留站停泊半年，直至下一轮乘组抵达并完成轮换后载员返回地面着陆场。',
    highlights: [
      '耐高温烧蚀大底与双向气密窗，保障乘组安全穿越大气层再入黑障区',
      '座舱内部布局三联赋形减震座椅与一体化触控综合仪表板',
      '支持在轨定期检漏、电源巡检与应急快速激活'
    ],
    stage1Offset: [0, 0, -7.8],
    stage2Offset: [0, 0, -3.2],
    labelAnchor: [0, 2.0, -5.8],
    handoverOnly: true
  },
  {
    id: 'shenzhou-fwd-service',
    moduleId: 'shenzhou-fwd',
    name: '神舟推进舱（前向·轮换）',
    englishName: 'Shenzhou Service Module (Forward Handover)',
    shortLabel: '轮换神舟推进舱',
    category: '轮换飞船 · 动力舱',
    metrics: [
      { label: '最大直径', value: '2.8 m' },
      { label: '隔热包覆', value: '金色多层隔热箔 (MLI)' },
      { label: '推进配置', value: '4 主发动机 + 多组姿控引擎' },
      { label: '任务角色', value: '入轨变轨与半年后离轨制动' }
    ],
    summary:
      '前向轮换神舟飞船的尾部动力与能源舱段，覆盖金色 MLI 热控薄膜，装有 4 台主轨控发动机与燃料储箱，负责将轮换乘组快速送达空间站前向对接走廊，并在半年后执行精准返回制动。',
    highlights: [
      '金色多层防热箔为长期暴露在空间站迎风面的推进系统提供卓越热控',
      '四机并联主发动机冗余设计确保高可靠度离轨返回制动',
      '自带在轨交会雷达应答与测控通信阵列'
    ],
    stage1Offset: [0, 0, -7.8],
    stage2Offset: [0, 0, -6.4],
    labelAnchor: [0, 2.2, -8.8],
    handoverOnly: true
  },
  {
    id: 'shenzhou-fwd-solar',
    moduleId: 'shenzhou-fwd',
    name: '神舟主刚性太阳电池翼（17 m · 前向轮换）',
    englishName: 'Shenzhou 17m Main Solar Arrays (Forward)',
    shortLabel: '轮换神舟主太阳翼',
    category: '轮换飞船 · 能源系统',
    metrics: [
      { label: '总翼展', value: '约 17 m' },
      { label: '展开方位', value: '沿 ±X 水平展开，清晰远离实验舱' },
      { label: '结构形态', value: '双侧四折刚性碳纤电池翼' },
      { label: '单轴跟踪', value: '自动跟踪太阳光线角度' }
    ],
    summary:
      '前向轮换神舟飞船的一对 17 米翼展刚性主太阳电池翼，位于天和节点舱前方约 8.6 米处，在构型上与左右两侧问天、梦天实验舱形成前卫而错落有致的航天器集群轮廓。',
    highlights: [
      '四折刚性面板结构坚固，与后方 55 米柔性巨翼形成鲜明的代际工程对比',
      '停泊于节点舱前向时沿左右舷展开，与实验舱保持 6.5 米以上安全净距',
      '支持在轨顺桨姿态调整，减少近地轨道迎风气动阻力'
    ],
    stage1Offset: [0, 0, -7.8],
    stage2Offset: [0, 3.2, -6.6],
    labelAnchor: [6.0, 1.5, -8.6],
    handoverOnly: true
  }
];

export const PART_CATALOG_MAP = new Map<string, PartCatalogEntry>(
  PART_CATALOG.map((entry) => [entry.id, entry])
);
