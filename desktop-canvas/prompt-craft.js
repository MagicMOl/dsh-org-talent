/* Magic Prompt Craft — local, category-aware prompt optimizer for desktop canvas + mobile page.
   No network, no model, no device discovery: pure local rules + a curated category knowledge base.
   Exposes window.MagicPromptCraft = { CATEGORY_LIST, GENERATORS, detectCategory, optimize, SIZE, RATIO }. */
(function (global) {
  'use strict'

  var SIZE = '1200×1600'
  var RATIO = '3:4'

  // ---------------------------------------------------------------------------
  // Phone case (special: silver shell constraints + pattern mode / mockup mode)
  // ---------------------------------------------------------------------------
  var PHONECASE = {
    id: 'phonecase', name: '手机壳', group: '手机壳',
    aliases: ['手机壳', '手机保护壳', '手机保护套', '手机套', '保护壳', '保护套', 'iphone壳', 'iphone 壳', '手机背板', '手机机壳', '壳子', '手机外壳'],
    defaultTheme: '原创治愈系小插画：从星月、小水母、花草、云朵、小动物等温柔主题里自拟一个完整主体，不拼贴现成 IP',
    style: '温柔治愈的手绘插画 / 清新扁平 / 轻复古绘本风；线条干净圆润、色块柔和，带一点手作温度；不要写实摄影或复杂 3D 渲染',
    palette: '薰衣草紫 #7C5CBF + 丁香紫 #C8A8E9 + 玫瑰粉 #D98DA9 + 薄荷绿 #5E927E + 月光金 #E0AA54；图案底色透明或纯白，不带银色/奶油色底',
    materialPattern: '2D 平面插画质感：线条平滑、色块均匀干净、边缘无毛刺；不模拟金属、玻璃、亚克力厚度、纸张或投影；后续以 UV 彩印/贴膜叠到银色亮面壳身（浅色可白墨打底）',
    materialMockup: '手机壳为银色亮面/透明镜面质感，保留银白金属高光与斜向玻璃反射；只把图案以 UV 彩印叠在银色壳面，图案边缘干净无白边；不加奶油色/米色底板、不加卡纸或贴纸边框',
    compositionPattern: '单一完整主体居中，占画宽约 55%–72%，四周留 8%–10% 透明或纯白安全边；不要把细节放到四角；图案最终叠在壳背安全区 414×600 px（图案区 462×648 px）内，主体与重要元素被裁切后仍须完整。背景必须透明或纯白，不要奶油色底、场景或地面',
    compositionMockup: '银色亮面手机壳背面竖放居中，可附侧视；顶部宽幅三摄模组完整保留，不重绘镜头、不让图案靠近或盖住镜头；图案贴在壳背中下部安全区（414×600 px），不越过壳背四边，不铺底板',
    copyPattern: '本图不生成任何文字、字母、数字或 Logo。后期加字位：壳背下方/飘带中文主文案 4–6 字（≤6 字，如「平安喜乐」）；其下一行英文 ≤14 字符（如 BEST WISHES / Lullaby Jelly）；壳底边缘落款 ≤8 字。AI 中文易乱码，建议留白后期排版',
    copyMockup: '壳背下方/飘带中文主文案 4–6 字（≤6 字）；其下一行英文副文案 ≤14 字符；壳底小字落款 ≤8 字；尽量留出干净文字位，文字后期排版更稳；如直出只放 2–4 字短词并核对字形',
    negativePattern: '手机壳, 手机, iPhone, 镜头, 三摄模组, 闪光灯, 边框, 相框, 底板, 卡片底, 奶油色底, 米色背景, 阴影, 投影, 背景场景, 3D 样机, 贴纸白边, 文字, 字母, 数字, Logo, 水印, 署名, 杂乱装饰, 低清, 模糊, 裁切, 畸变',
    negativeMockup: '奶油色印刷面板, 米色底板, 卡纸边框, 白色贴纸背, 图案盖住镜头, 镜头变形, 多出镜头, 少镜头, 非银色壳身, 彩色壳身, 塑料廉价感, 手持, 人物, 手指, 屏幕, 水印, 乱码文字, 低清, 模糊, 图案超出壳背',
    copyShort: '图案模式不生成文字；后期中文主文案 ≤6 字、英文 ≤14 字符、落款 ≤8 字',
    negativeShort: '手机壳/镜头/边框/阴影/文字乱入、奶油底板、图案遮住镜头',
    sizeNote: '默认画布 1200×1600 px（3:4 竖版）；套壳时叠入壳背安全区 414×600 px（图案区 462×648 px），不遮挡顶部宽幅三摄模组。'
  }

  // ---------------------------------------------------------------------------
  // Cultural-creative categories (22 total incl. phone case + generic)
  // ---------------------------------------------------------------------------
  var CATEGORIES = {
    phonecase: PHONECASE,
    bookmark: {
      name: '书签', group: '文创', desc: '竖长条平面印刷稿',
      aliases: ['书签', '书夹', '读书签', '金属书签', '流苏书签', '黄铜书签', '纸质书签', '叶脉书签'],
      defaultTheme: '四季植物 / 山水 / 诗词意象的细长东方小品，留白多、意境清雅',
      style: '新中式插画 / 工笔淡彩 / 文艺手绘；细线、淡彩、留白充足，像一枚可以夹进书里的小画',
      palette: '米白纸色 #F7F1E4 + 黛青 #3D5A80 + 草木绿 #7FA650 + 哑金 #B8924A；低饱和、纸感柔和',
      composition: '竖长条构图：画布 3:4 居中放置主图，主体占中间 35%–50% 宽，上下留白；顶部留 4–5 mm 圆孔位，下方 8–12 mm 为流苏区（不放主体和字）；可做镂空/异形外轮廓；主图与题字分区',
      material: '320–400g 特种纸，烫金/压凹/局部 UV，或黄铜蚀刻镂空拉丝配真丝流苏；有纸张纤维、压印纹理与金属细拉丝；边缘利落',
      copy: '正面竖排题字：≤8 字（右上或左上留白，宋体/楷体）；英文副文案 ≤12 字符（底部小字）；背面小字 ≤20 字＋落款；顶部孔位与流苏区禁止排字',
      negative: '厚重复古边框, 立体书本, 大段文字, 乱码, 孔位被遮挡, 流苏缠绕, 人物, 水印, 低清, 过饱和, 霓虹色, 商业海报风格',
      copyShort: '正面竖排 ≤8 字；英文 ≤12 字符；孔位与流苏区不排字',
      negativeShort: '文字过多/乱码、孔位被遮、厚重边框',
      sizeNote: '书签成品常见 4–6 × 12–18 cm；默认 1200×1600（3:4）竖版画布，两侧留白，后期按刀模裁切。'
    },
    fridge_magnet: {
      name: '冰箱贴', group: '文创', desc: '异形微浮雕平面设计稿',
      aliases: ['冰箱贴', '磁贴', '冰箱磁贴', '树脂冰箱贴', '石塑冰箱贴', '城市冰箱贴', '博物馆冰箱贴'],
      defaultTheme: '地方风物 / 小动物 / 节气美食 / 吉祥物，圆润 Q 版、有地域记忆点',
      style: '圆润 Q 版 / 石塑粘土 / 树脂微浮雕 / 手绘插画；可爱但有地方文化辨识度，轮廓简洁',
      palette: '暖陶土橙 #D98A5A + 奶油白 #F7EFE2 + 墨绿 #4F7A62 + 少量哑金 #D2A257；颜色控制在 4–5 种',
      composition: '单一主体占画幅 60%–70%，外轮廓圆润完整，四周留 10% 安全边；可做异形轮廓（把主体外形画清楚），背景纯色/透明；正面微浮雕、侧面厚度不画；不要出现真实冰箱或磁吸背面',
      material: '树脂 / 石塑粘土微浮雕（5–8 mm 厚）、手捏圆润边缘、哑光磨砂或珐琅滴胶；轻微手工纹理与微高光，不要玻璃/金属镜面',
      copy: '底部或主体旁小字：中文 ≤5 字（城市名/祝福语）；英文 ≤10 字符；落款/年份 ≤6 字；文字避开外轮廓 3 mm 内，建议后期加字',
      negative: '冰箱, 门把手, 实物场景, 复杂背景, 强烈投影, 多个重复主体, 尖锐边缘, 文字乱码, 水印, 低清',
      copyShort: '底部中文 ≤5 字；英文 ≤10 字符；离外轮廓 3 mm',
      negativeShort: '真实冰箱/场景/重投影、文字乱码',
      sizeNote: '常见 5–8 cm 异形；默认 1200×1600（3:4）居中留安全边，后期按异形刀模裁切。'
    },
    postcard: {
      name: '明信片 / 卡片', group: '文创', desc: '竖版纸品插画稿',
      aliases: ['明信片', '卡片', '贺卡', '信卡', '祝福卡', '留言卡', '纸质卡片'],
      defaultTheme: '城市风景 / 四季花事 / 温柔生活切片，画面有叙事、有留白',
      style: '文艺插画 / 水彩手绘 / 版画肌理 / 摄影感插画；主题叙事明确，留白舒适，像一张可以寄出的画',
      palette: '奶油白纸底 #F7F2E8 + 主色不超过 4 种（可选黛蓝 #3D5A80、暖橙 #E0A45C、草木绿 #7FA650、胭脂红 #C56A6A）',
      composition: '竖版 3:4 明信片：四周留 8–12 mm 白边；主体居中偏上或黄金分割点；下方留 15%–20% 空白色块放标题；正面不画地址线；背面地址区（邮编 6 格 + 邮票框 + 3 行地址线）不印在正面',
      material: '300–350g 棉质艺术纸，哑光细纸纹；可烫金/压凹/局部 UV；保留水彩晕染边缘、套色印痕或轻微纸张纤维',
      copy: '正面主标题 ≤8 字（下方居中或左上）；英文副题 ≤20 字符；落款/日期 ≤12 字符（右下角）；背面另做地址区：邮编 6 格＋邮票框＋3 行地址线',
      negative: '地址线跑到正面, 邮票贴纸, 乱码文字, 过多字体, 3D 立起, 人物, 水印, 低清',
      copyShort: '正面标题 ≤8 字；英文副题 ≤20 字符；背面留地址区',
      negativeShort: '地址线跑到正面、文字乱码、元素过载',
      sizeNote: '常见 10×15 cm 或 12×18 cm；默认 1200×1600（3:4）竖版，出血 3 mm 后期加。'
    },
    badge: {
      name: '徽章 / 胸针', group: '文创', desc: '圆形/异形徽章图案稿',
      aliases: ['徽章', '胸针', '马口铁', '珐琅', '烤漆', '吧唧', '谷子', '金属徽章', '胸章'],
      defaultTheme: '城市符号 / 可爱小物 / 祝福表情 / IP 形象头像，高度概括、一眼记住',
      style: '扁平矢量 / 徽章图标 / 复古美式 / 日系 Q 版；主体高度概括、粗轮廓、色块清晰，小尺寸也识别得出',
      palette: '3–5 色高对比；主色 + 辅助色 + 金属描边（哑金 #D2A257 / 银灰 / 炭黑），避免细碎渐变',
      composition: '圆形徽章构图：主体居中占 65%–75%，外圈留 4–6 mm 安全边；重要元素与文字不要贴近圆周；异形胸针保持外轮廓简洁；不画别针扣、不画佩戴场景',
      material: '马口铁亮面/磨砂覆膜，或锌合金烤漆/硬珐琅填色、金属包边、细浮雕线；高光克制，边缘干净，不要厚重 3D',
      copy: '可沿下缘弧形排 1 行中文 ≤5 字（或左侧竖排 ≤4 字）；英文 ≤10 字符（上缘或下缘小字）；金属胸针可加 1–2 字落款；字要粗、清晰、不贴边',
      negative: '矩形海报, 照片, 复杂背景, 细碎小字, 文字乱码, 超出安全边, 别针扣, 佩戴人物, 水印, 低清',
      copyShort: '下缘中文 ≤5 字或竖排 ≤4 字；英文 ≤10 字符，不贴边',
      negativeShort: '矩形海报感、细碎文字、别针/人物乱入',
      sizeNote: '常见 32–58 mm 圆形或异形；默认 1200×1600（3:4）居中留白，重要元素不超出中心 1:1 区域，后期圆形/异形裁切。'
    },
    acrylic_stand: {
      name: '亚克力立牌', group: '文创', desc: '角色立绘＋透明切割边稿',
      aliases: ['亚克力立牌', '立牌', '桌面立牌', '亚克力摆件', '立牌摆件', '人形立牌', '亚克力人形'],
      defaultTheme: 'Q 版角色 / 仙气小兽 / 古风小像 / 吉祥物，姿态舒展、外轮廓漂亮',
      style: 'Q 版角色插画 / 清透日系 / 国风手绘；轮廓清晰、四肢完整，适合激光切割与透明亚克力双面印刷',
      palette: '清透马卡龙色或主题色 + 透明高光边缘；底座用同色深一号；颜色不超过 5 种、避免大面积纯黑',
      composition: '角色/主体居中占 65%–75%，四周留 8–10 mm 透明安全边；底部预留插入底座的卡榫区（不画花纹、不排字）；背景透明，不要地面/阴影；底座为独立小底座，不画复杂场景',
      material: '3–5 mm 透明亚克力双面夹层印刷、白墨打底、抛光透明边；主体外轮廓可加白边/透明滴胶边；局部闪粉、镭射膜可选；透明高光但不要玻璃折射',
      copy: '角色名牌/底座：中文名 ≤6 字；英文副名 ≤12 字符；侧边竖排台词 ≤8 字（放在留白处）；避开卡榫区与边缘 5 mm 内',
      negative: '真实桌面, 复杂背景, 厚重阴影, 人物手持, 立体手办, 金属质感, 文字乱码, 边缘毛刺, 水印, 低清',
      copyShort: '底座中文名 ≤6 字；英文 ≤12 字符；卡榫区不排字',
      negativeShort: '真实桌面/重阴影、边缘毛刺、文字乱码',
      sizeNote: '常见高度 10–18 cm；默认 1200×1600（3:4）透明/纯色底居中，保留切割安全边与底座卡榫区。'
    },
    keychain: {
      name: '挂件 / 钥匙扣', group: '文创', desc: '异形挂件平面图案稿（透明底）',
      aliases: ['钥匙扣', '挂件', '亚克力挂件', '滴胶挂件', '手机链', '包挂', '挂饰', '钥匙链', '亚克力钥匙扣'],
      defaultTheme: 'Q 版小物 / 小动物 / 吉祥符号 / 迷你食物，造型小巧、轮廓简洁',
      style: '可爱 Q 版 / 扁平插画 / 手绘水彩；造型小巧、轮廓简洁、缩到 4 cm 仍有辨识度',
      palette: '高饱和或马卡龙主色 + 透明边与金属扣；建议不超过 5 色，避免细灰线',
      composition: '主体居中，四周留 8%–10% 透明安全边；顶部预留直径 4–5 mm 挂孔位（不放细节），孔周围留 5 mm 空白；外轮廓圆润简洁；透明底、不画链子和背景',
      material: '透明亚克力 / 滴胶 / 软胶，双面印刷、白墨打底、透明包边，金属钥匙圈/珠链；可加细闪、亮片或果冻渐变；透明边干净无毛刺',
      copy: '底部短句：中文 ≤4 字；英文 ≤8 字符；可加年份/品牌 ≤4 字；文字远离挂孔与边缘，建议后期加字',
      negative: '金属链缠绕, 粗重阴影, 背景场景, 复杂边框, 太多小字, 文字乱码, 孔被遮住, 水印, 低清',
      copyShort: '底部中文 ≤4 字；英文 ≤8 字符；远离挂孔',
      negativeShort: '链条/背景乱入、挂孔被遮、文字乱码',
      sizeNote: '常见 4–7 cm 异形；默认 1200×1600（3:4）透明底或纯白底居中，留透明安全边，后期按轮廓切。'
    },
    sticker: {
      name: '贴纸 / 胶带', group: '文创', desc: '白底/透明底模切贴纸或连续胶带稿',
      aliases: ['贴纸', '胶带', '和纸胶带', '手账贴纸', '模切贴纸', '封口贴', '纸胶带', '手帐贴纸'],
      defaultTheme: '小表情 / 小物 / 植物 / 祝福短句，一组可成系列，轻松可爱',
      style: '扁平可爱 / 手账涂鸦 / 日系插画；元素可成组，线条清楚、色块干净，小尺寸也看得清',
      palette: '明亮低饱和、多色小面积点缀；白色或透明底；一套内统一 1 个主色 + 2–3 个辅助色',
      composition: '贴纸：规则网格（2×2、3×2 或 3×3），每枚间隔 ≥8 mm、留 2–3 mm 模切白边；胶带：横向循环单元，宽 15–30 mm、重复节距 ≥40 mm；每枚主体完整不裁切；不要画撕下来的场景',
      material: '哑光/亮面 PVC 或和纸模切贴纸，白色模切边；胶带为和纸/雾面 PET，轻纸纹与柔和透光；边缘干净、色块平涂',
      copy: '单枚主文案 ≤4 字，英文 ≤8 字符；一组最多 2–3 种字体风格；胶带每个循环单元至多 1 个 ≤6 字短句；成品最小字高 ≥3 mm，避免小字',
      negative: '背景场景, 实物粘贴, 反光过强, 裁切不完整, 过多小字, 文字乱码, 水印, 低清',
      copyShort: '单枚中文 ≤4 字；英文 ≤8 字符；成品字高 ≥3 mm',
      negativeShort: '实物/场景乱入、小字过多、模切边缺失',
      sizeNote: '默认 1200×1600（3:4）白底或透明底；贴纸后期按模切轮廓加 2–3 mm 白边，胶带按 15–30 mm 宽裁切。'
    },
    tote: {
      name: '帆布袋 / 织物包袋', group: '文创', desc: '袋面印刷图案稿（可后期贴样机）',
      aliases: ['帆布袋', '帆布包', '手提袋', '托特包', '布袋', '环保袋', '织物包', '帆布'],
      defaultTheme: '城市漫游 / 植物图鉴 / 复古标语 / 原创 IP 插画，适合单色或少量套色',
      style: '复古丝网印刷 / 手绘插画 / 国潮扁平；适合单色或 2–3 套色，色块结实、轮廓概括',
      palette: '米白帆布底 #EFE7D6 + 藏青 #3D5A80 / 墨绿 #4F7A62 / 砖红 #C0554E 1–3 套色；可加芥末黄点缀',
      composition: '正面居中主体，印刷区约宽 22–28 cm × 高 28–34 cm，离袋口 ≥8 cm、离底 ≥6 cm；文字与主图上下分区；不要压在提手接缝；背景不画袋子本身（图案稿），或若画样机则只画一只正面帆布袋',
      material: '12–16 安棉帆布，粗织纹理可见；丝网印刷哑光、油墨微渗透，可有轻微做旧；提手加厚缝线；不要光滑塑料或皮革',
      copy: '正面中文主文案 ≤8 字（居中或上方）；英文副文案 ≤16 字符；品牌/小字 ≤10 字（下角）；底部 3 cm 留白不印字',
      negative: '塑料质感, 光滑皮革, 复杂照片背景, 模特手持, 图案变形, 文字乱码, 水印, 低清, 过度褶皱',
      copyShort: '正面中文 ≤8 字；英文 ≤16 字符；底部 3 cm 留白',
      negativeShort: '塑料/皮革感、模特乱入、图案变形',
      sizeNote: '袋身约 38×42 cm；默认 1200×1600（3:4）居中绘制正面印刷区，帆布留白可后期贴样机。'
    },
    mug: {
      name: '马克杯 / 保温杯', group: '文创', desc: '杯身展开平面稿或单杯产品图',
      aliases: ['马克杯', '保温杯', '水杯', '杯子', '陶瓷杯', '随行杯', '咖啡杯', '杯'],
      defaultTheme: '日常小确幸 / 咖啡与植物 / 城市地标 / 治愈祝福，围绕杯身展开',
      style: '清新手绘 / 复古版画 / 极简几何 / 国风插画；可沿杯身展开构图，主图+文字简洁',
      palette: '杯底色（奶白/燕麦/雾蓝）+ 2–3 个主色；釉面暖光；避免满版高饱和',
      composition: '杯身展开图：主体偏右 1/3 或居中，离杯口/杯底各留 1.5–2 cm；手柄在画面外；文字放主体左侧或下方，避开杯身接缝；不要画成透视圆柱（展开稿）或只画一只简洁正面杯（样机）',
      material: '高温烤花/陶瓷釉面/磨砂哑光或透明玻璃；釉面有柔和反光与轻微釉下彩层次；保温杯为磨砂喷塑 + 不锈钢边；不要画液体和吸管杂乱堆叠',
      copy: '杯身中文主文案 ≤6 字；英文 ≤14 字符；底部小字 ≤8 字；避开离手柄 1 cm 与杯口 1.5 cm 区域；展开稿不要做弧形透视',
      negative: '弧形透视, 杯柄遮挡, 杯内液体, 桌面场景, 反光过曝, 乱码文字, 水印, 低清',
      copyShort: '杯身中文 ≤6 字；英文 ≤14 字符；避开杯口/杯柄',
      negativeShort: '弧形透视、液体/桌面乱入、反光过曝',
      sizeNote: '常见杯身展开约 20×9 cm；默认 1200×1600（3:4）平面展开居中，四周留裁切安全边。'
    },
    ceramic: {
      name: '陶瓷碗 / 器皿', group: '文创', desc: '陶瓷器型与纹样设计稿',
      aliases: ['陶瓷碗', '碗', '餐盘', '盘子', '陶瓷器皿', '茶具', '杯碟', '陶瓷摆件', '陶器', '青花', '餐具', '碗具'],
      defaultTheme: '山水 / 花鸟 / 节气食器 / 年节吉祥纹样，纹样与器型呼应、留白克制',
      style: '新中式 / 日式侘寂 / 手绘釉下彩 / 青花 / 窑变；纹样与器型呼应，留白克制，有手作温度',
      palette: '米白/月白釉 #F2EEE4 + 青花蓝 #3D5A80 / 草木绿 #6F8F72 / 赭石 #B5653B / 哑金描边；不超过 4 色',
      composition: '器物 3/4 俯视或正侧视居中，占画面 55%–65%；碗内外纹样分区：外壁环绕主纹，内底可放小图案；碗沿留 1–1.5 cm 空白；不要文字压在高光处，不画食物',
      material: '高温陶瓷，釉面温润半哑光或亮釉；手绘笔触与轻微窑变、开片、金缮；看得到胎体与釉层过渡，不要塑料感或金属镜面',
      copy: '外壁或碗底落款：中文 ≤4 字（如「平安」）；英文/拼音 ≤10 字符；底部款识 ≤6 字；不印在口沿与食物接触区',
      negative: '塑料质感, 金属反光, 食物堆积, 复杂餐桌, 器型变形, 文字乱码, 水印, 低清, 过度对称',
      copyShort: '外壁/碗底中文 ≤4 字；英文 ≤10 字符；不印口沿',
      negativeShort: '塑料/金属感、食物餐桌乱入、器型变形',
      sizeNote: '常见 12–18 cm 口径；默认 1200×1600（3:4）产品设计/样机居中，留安全边；实际釉色以打样为准。'
    },
    incense: {
      name: '香薰 / 扩香石', group: '文创', desc: '香薰产品与标签设计稿',
      aliases: ['香薰', '扩香石', '蜡烛', '香挂', '车载香薰', '线香', '香片', '香氛', '无火香薰'],
      defaultTheme: '东方庭院 / 植物香草 / 山石月色 / 节气情绪，安静、留白、低对比',
      style: '东方雅致 / 自然植物 / 极简疗愈；安静、留白、低对比，像日杂里的一页静物',
      palette: '石膏白 #EDE7DB + 鼠尾草绿 #7E9C82 + 木质棕 #8A5A3C + 少量暖金 #D2A257；低饱和、雾面质感',
      composition: '产品为主体（扩香石/香薰瓶/蜡烛杯）占画面 55%–65%，居中略偏右；左/上方留白放标题；可搭配 1–2 个植物枝叶与一小块托盘，但不堆满；背景纯色或低对比渐变，不画真实房间',
      material: '扩香石为哑光石膏/陶瓷多孔肌理、手作不规则边缘；香薰瓶为磨砂玻璃/琥珀瓶；蜡烛为大豆蜡奶油质感；可见细微孔洞与自然纹理',
      copy: '瓶身/吊牌：中文主名 ≤6 字；英文 ≤12 字符；香型/香调 ≤10 字（小字）；容量/克重 ≤8 字符；标签留白 2–3 mm；不要复古人像',
      negative: '火焰混乱, 烟雾过重, 复杂室内场景, 过曝, 廉价塑料, 大段文字, 文字乱码, 水印, 低清',
      copyShort: '瓶身/吊牌中文 ≤6 字；英文 ≤12 字符；香调 ≤10 字',
      negativeShort: '室内场景/浓烟、塑料感、文字乱码',
      sizeNote: '常见标签 4×3 cm、扩香石 5–8 cm；默认 1200×1600（3:4）产品图居中，保留标签排版空间。'
    },
    plush: {
      name: '毛绒玩偶 / 盲盒潮玩', group: '文创', desc: '角色设定图（毛绒 / 潮玩二选一）',
      aliases: ['毛绒', '玩偶', '公仔', '布偶', '盲盒', '潮玩', '手办', '毛绒挂件', '毛绒玩具', '玩偶公仔'],
      defaultTheme: '原创治愈小动物 / 软萌精灵 / 地方吉祥物，圆润团子感、表情简练',
      style: '圆润 Q 版 / 治愈可爱 / 国潮萌系；三头身或团子造型，表情简练，有收藏欲',
      palette: '奶油白、藕粉、雾蓝、薄荷绿等低饱和 + 1 个强调色；眼睛用深棕/炭黑；整体不超过 5 色',
      composition: '正面或 3/4 视角居中，全身完整，头身比约 1:1–1:1.3；四周留 10% 安全边；顶部可留挂环/吊牌位；不要裁切耳朵与四肢；背景纯色，不画真实桌面',
      material: '若为毛绒：短毛绒/兔毛绒/棉麻布料，细腻绒毛走向、刺绣五官、可见缝线与柔软填充感；若为盲盒潮玩：PVC/ABS 哑光涂装、局部亮油、圆润接缝；不要写实动物毛发',
      copy: '玩偶：胸口/布标/吊牌中文名 ≤6 字，英文 ≤12 字符；盲盒包装盒正面 ≤6 字，系列名 ≤10 字，底部品牌 ≤10 字；避免把细小文字绣在绒毛上',
      negative: '真人, 写实动物, 恐怖表情, 四肢畸形, 多余肢体, 裁切, 复杂背景, 文字乱码, 水印, 低清',
      copyShort: '角色/吊牌中文名 ≤6 字；英文 ≤12 字符；系列名 ≤10 字',
      negativeShort: '写实动物/四肢畸形、复杂背景、文字乱码',
      sizeNote: '毛绒常见 15–25 cm；盲盒 6–10 cm；默认 1200×1600（3:4）居中展示，留吊牌/包装文案位。'
    },
    puzzle: {
      name: '拼图 / 装饰画 / 海报', group: '文创', desc: '完整叙事插画/海报视觉稿',
      aliases: ['拼图', '装饰画', '海报', '挂画', '版画', '插画海报', '数字油画', '装饰板画'],
      defaultTheme: '完整小世界 / 城市漫游 / 四季风景 / 东方幻想，有明确视觉焦点与故事性',
      style: '完整叙事插画 / 复古海报 / 国风山水 / 治愈风景；有明确视觉焦点，远看有气势、近看有细节',
      palette: '主题色 ≤5 种 + 一个强调色；深浅对比拉开主体；拼图避免大面积纯色渐变',
      composition: '3:4 竖版；主体位于视觉中心或黄金分割，天空/留白占 30%–40%；文字集中在下方 15% 或上方角；拼图需保证大块渐变与细密图案层次分明（每 300 片至少 4–6 个可辨识色区），主体不跨拼片边缘被切碎',
      material: '蓝卡纸/棉质艺术微喷、哑光纸纹；拼图为 2–3 mm 灰卡纸加哑光覆膜、清晰拼片缝；可加轻复古噪点、版画套色；不要厚重油画框',
      copy: '画作标题 ≤8 字（下方居中）；英文副题 ≤20 字符；作者/系列名 ≤12 字符（右下小字）；拼图外盒另留系列标识位；文字不压拼片接缝',
      negative: '水印, 过度文字, 乱码, 低清锯齿, 密集噪点, 比例失调, 多个场景拼贴, 照片拼贴, 边框过厚',
      copyShort: '标题 ≤8 字；英文副题 ≤20 字符；系列名 ≤12 字符',
      negativeShort: '低清锯齿、拼贴杂乱、文字乱码',
      sizeNote: '常见 50×70 cm 或 3:4 画幅；默认 1200×1600（3:4）竖版；拼图外盒与成品按供应商刀模。'
    },
    notebook: {
      name: '手账本 / 笔记本', group: '文创', desc: '封面＋书脊平面设计稿',
      aliases: ['手账本', '笔记本', '手帐本', '手帐', '日程本', '便签本', '账本', '记事本', '本子'],
      defaultTheme: '文艺植物 / 城市地图 / 四季手帐 / 东方留白，封面像一本想收藏的手账',
      style: '文艺手帐 / 日系清新 / 新中式留白 / 复古学院；元素围绕封面小幅点缀，留白多、有纸感',
      palette: '米白/燕麦底 #F3EEE3 + 雾蓝 #6B8CAE / 橄榄绿 #7E9270 / 砖红 #C06A5A 2–3 色；烫金或压凹小面积',
      composition: '封面 3:4 竖版平面展开：主插画位于中上或左上，标题区在下方或右侧竖排；书脊另留 10–15 mm 连纹与文字位；封面四周留 8–12 mm 出血安全边；不覆盖装订线；内页不画，只做封面',
      material: '157g 特种纸精装/布面硬壳，触感纸或布纹肌理；烫金、压凹、局部 UV、丝带书签；内页 80–100g 米白道林纸；不要金属塑料感',
      copy: '封面中文主标题 ≤8 字；英文副标题 ≤14 字符；书脊竖排 ≤6 字；底部品牌/年份 ≤10 字符；标题下留 2–3 mm 呼吸空间',
      negative: '摊开的书本, 多余内页, 复杂桌面, 金属塑料感, 过度反光, 文字乱码, 水印, 低清',
      copyShort: '封面标题 ≤8 字；英文 ≤14 字符；书脊 ≤6 字',
      negativeShort: '摊开内页/桌面乱入、塑料金属感、文字乱码',
      sizeNote: '常见 A5（145×210 mm）或 B6；默认 1200×1600（3:4）封面平面稿，书脊与出血另留。'
    },
    silk: {
      name: '丝巾 / 织物', group: '文创', desc: '方巾平铺图案稿（可居中展示）',
      aliases: ['丝巾', '方巾', '围巾', '手帕', '织物', '纺织品', '挂布', '丝质'],
      defaultTheme: '植物图鉴 / 新中式山水 / 法式复古纹样 / 城市地图，图案可展开铺排但有呼吸感',
      style: '法式复古 / 新中式山水 / 植物图鉴 / 装饰艺术；方形构图、四边有边饰，图案可铺满但主次分明',
      palette: '奶油白或深墨绿底 + 3–5 色；哑金/藏青收边；避免荧光色；色彩层次适合真丝光泽',
      composition: '方形 90×90 cm 对称或四象限构图：中心主图占 35%–45%，四边 8–10 cm 为边饰带（可小纹样），四角可放小徽记；卷边处 1 cm 不放关键文字；折叠后主图仍可辨认；默认 1200×1600（3:4）画布内居中展示正方形图案，四周留纯色/白底',
      material: '真丝斜纹绸/桑蚕丝或醋酸缎，细腻缎面光泽、自然垂坠与折痕；数码印花边缘清晰，手工卷边；不要画成硬纸或塑料',
      copy: '中心/边角题字 ≤4 字（可藏于纹样）或全幅不写字；英文品牌名 ≤12 字符置于下边饰；设计师署名 ≤8 字符；避免大段文字放中心',
      negative: '硬质画布, 厚重相框, 人物佩戴, 过度褶皱, 荧光色, 低清, 文字乱码, 水印',
      copyShort: '中心题字 ≤4 字或不写字；英文品牌 ≤12 字符；署名 ≤8 字符',
      negativeShort: '硬画布/相框、人物乱入、荧光色',
      sizeNote: '常见 90×90 cm 或 53×53 cm；默认 1200×1600（3:4）展示正方形平铺图案，成品常用 1:1 文件可按图案裁切。'
    },
    paper_lamp: {
      name: '纸雕灯 / 小夜灯', group: '文创', desc: '多层纸雕光影主视觉稿',
      aliases: ['纸雕灯', '小夜灯', '夜灯', '纸灯', '灯笼', '氛围灯', '灯箱', '灯具'],
      defaultTheme: '月夜山水 / 童话森林 / 城市剪影 / 东方楼阁，层叠景深、暖光透出',
      style: '多层纸雕 / 光影剪纸 / 治愈童话 / 新中式夜景；层次分明，中心有亮光焦点，像一幅会发光的画',
      palette: '暖黄灯光 #FFE0A0 + 深蓝/黛青夜色 #2F4661 + 米白纸层 #F3EBDD + 少量朱红点缀 #C05850',
      composition: '前景纸雕框 + 中景剪影 + 远景月亮/山景，3–5 层前后遮挡；光源居中偏下；主体位于中心 60% 区域；外框留 8%–10% 安全边；底部留底座/品牌位；不要真实房间',
      material: '多层暖白卡纸/椴木激光切割，纸纤维与细切边，层间阴影清晰；暖光从内部透出，前景稍暗、后景透亮；可加磨砂亚克力灯片；不要塑料玩具感',
      copy: '底座/灯框右下角：中文名 ≤6 字；英文 ≤12 字符；祝福短句 ≤8 字置底部纸层留白；不要压在透光孔与激光切缝上',
      negative: '真实房间, 杂乱背景, 灯丝外露, 过曝死白, 灯泡眩光, 塑料感, 文字乱码, 水印, 低清',
      copyShort: '底座/灯框中文名 ≤6 字；英文 ≤12 字符；底纸层祝福 ≤8 字',
      negativeShort: '真实房间/灯丝外露、过曝死白、文字乱码',
      sizeNote: '常见 15×20 cm 灯箱或 10 cm 小夜灯；默认 1200×1600（3:4）正面平视居中，留外框与底座位。'
    },
    fan: {
      name: '团扇 / 折扇', group: '文创', desc: '扇面国风插画稿',
      aliases: ['团扇', '折扇', '扇子', '扇面', '古风扇', '绢扇', '宫扇', '凉扇'],
      defaultTheme: '花鸟 / 山水 / 仕女 / 敦煌风 / 诗词小景，留白清雅、有文人画意',
      style: '国风工笔 / 写意水墨 / 清雅文人 / 敦煌重彩；扇面构图讲究留白，线条细腻有韵味',
      palette: '绢本米白/淡青 #F1EFE4 + 黛蓝 #3D5A80、松绿 #5F8C78、胭脂 #C56A79、哑金 #C9A25A；最多 4–5 色',
      composition: '团扇：圆形扇面居中（居中 1:1 安全圆），主体在左/下半，右上留白题字；扇柄在下方居中、留 1.5 cm 连接区；折扇：扇面展开呈扇形/弧形，主图沿扇骨走势，扇骨与折痕处不排字；背景不画真实桌面',
      material: '绢本/宣纸扇面，半透丝绢纹理，水墨晕染与工笔勾线，竹木扇柄与流苏；颜色轻柔、边缘自然，不要塑料或纸板扇',
      copy: '题诗/题字：竖排 ≤12 字（右上或左上留白，楷体/行书）；落款/印章：≤4 字 + 小朱印（≤2 字）；英文 ≤10 字符可放背面或底部；不沿扇骨折痕排字',
      negative: '现代折叠伞, 塑料扇, 真实手持, 复杂人物, 文字乱码, 印章过大, 过饱和, 水印, 低清',
      copyShort: '竖排题字 ≤12 字；落款 ≤4 字＋小朱印；折痕处不排字',
      negativeShort: '塑料扇/手持、印章过大、文字乱码',
      sizeNote: '团扇直径约 24–28 cm；折扇展开宽约 50–60 cm；默认 1200×1600（3:4）居中展示扇面，圆形/扇形按刀模裁切。'
    },
    heritage: {
      name: '非遗手作（剪纸 / 年画 / 刺绣等）', group: '文创', desc: '传统工艺纹样/主视觉稿',
      aliases: ['剪纸', '年画', '刺绣', '苗绣', '蜡染', '扎染', '皮影', '竹编', '漆器', '泥塑', '绒花', '缠花', '非遗', '手作', '传统工艺', '木版年画', '苏绣', '蜀绣'],
      defaultTheme: '传统吉祥纹样 / 民间故事 / 花鸟鱼虫 / 岁时节令，造型有出处但可年轻化转译，不仿冒具体文物',
      style: '传统民间美术（剪纸/木版年画/刺绣/蜡染/皮影等，按用户指定为准）；造型概括、符号有文化出处但不照搬具体文物，可做年轻化国潮转译',
      palette: '朱砂红 #C94B47、靛蓝 #3D5A80、藤黄 #E0AA54、墨黑、米白；控制 3–5 色，保留工艺本色与材料底色',
      composition: '中心对称或散点均衡，主体占 60%–70%；四周留 8%–10% 安全边；纹样连续不崩边；下方预留题签/落款位；背景透明或单色，不画真实场景；按所选手艺（剪纸镂空/年画套色/刺绣针脚等）组织层次',
      material: '明确对应工艺肌理：剪纸的刀口/镂空与红纸纤维；木版年画的套色、飞白与墨线；刺绣的丝线光泽、针脚与底布纹；蜡染的冰纹与靛蓝染晕；皮影的透光皮革与刻线；不要混成光滑矢量或塑料',
      copy: '题签/落款：中文 ≤6 字（右下或上方留白）；工艺名/产地小字 ≤10 字；印章 ≤2 字；英文 ≤12 字符；不要把长文案压在镂空或针脚上',
      negative: '伪文物, 真实博物馆展柜, 现代塑料感, 过度立体, 乱码文字, 低俗改编, 水印, 低清',
      copyShort: '题签中文 ≤6 字；工艺/产地 ≤10 字；印章 ≤2 字',
      negativeShort: '伪文物感、塑料质感、乱码文字',
      sizeNote: '按所选手艺成品尺寸（书签、挂画、摆件等）；默认 1200×1600（3:4）图案居中，保留工艺安全边与落款位。'
    },
    giftbox: {
      name: '礼盒 / 伴手礼包装', group: '文创', desc: '盒盖／礼袋正面包装设计稿',
      aliases: ['礼盒', '包装', '伴手礼', '礼袋', '手提袋', '包装盒', '礼盒包装', '包装设计', '封套', '腰封'],
      defaultTheme: '地方风物 / 节气礼赠 / 东方雅致 / 品牌原创纹样；统一视觉系统，留白与烫金点睛',
      style: '新中式雅致 / 极简高端 / 地方文创风；统一视觉系统，大面积留白、哑金点缀，有礼赠仪式感',
      palette: '奶油白 #F5F0E6 / 米灰 / 黛青 #3D5A80 / 朱红 #B94E46 / 哑金 #C9A25A 为主，≤4 色；主色做底、金色做点缀',
      composition: '主视角为正面盒盖或礼袋正面，四边留 10–15 mm 安全边；品牌/主标题居中偏上或左侧竖排；开窗、腰封、丝带位置留空不压字；可附 45° 俯视展示，但主画面保持单一盒型；背景简洁',
      material: '400g 特种纸精装盒，布面/触感纸纹理，烫金、压凹、局部 UV；丝带、封口贴、棉绳提手；硬挺、有轻微纸纹与柔和阴影；不要塑料包装反光',
      copy: '盒盖中文主标题 ≤8 字；副标题/祝福语 ≤12 字；品牌/系列英文 ≤14 字符；侧面标签 ≤20 字、净含量等小字 ≥6pt；不要超过三个字号层级',
      negative: '物品杂物堆叠, 过度烫金反光, 塑料包装, 便利店风格, 过多图标, 文字乱码, 水印, 低清',
      copyShort: '盒盖中文 ≤8 字；祝福语 ≤12 字；英文 ≤14 字符；侧面 ≤20 字',
      negativeShort: '杂物堆叠、塑料反光、文字乱码',
      sizeNote: '常见 25×25×8 cm / 30×20×10 cm；默认 1200×1600（3:4）正面盒型居中，留刀模与丝带位。'
    },
    calendar: {
      name: '台历 / 挂历', group: '文创', desc: '台历封面/内页插画版式稿',
      aliases: ['台历', '挂历', '日历', '月历', '年历', '周历'],
      defaultTheme: '四季风物 / 节气手绘 / 城市十二景 / 治愈小动物，12 个月可系列化，主图统一风格',
      style: '治愈手绘 / 国潮插画 / 极简摄影感；12 个月可系列化，主图统一风格、颜色随季节变化',
      palette: '低饱和四季色盘，随月份变化但统一明度；米白纸底 + 1 个强调色；整体不超过 4 色',
      composition: '竖版 3:4：上半 60% 为插画，下半 30%–35% 为月历网格/日期区，四周留 8–10 mm 边；月份数字大而清楚；顶部 10–15 mm 装订孔/线圈区不放主体；不要把日期叠在复杂插画上',
      material: '250–300g 哑光艺术纸/棉卡，纸张细纹，活页线圈或木质底座；柔和纸面阴影；不过度塑封，不要金属台历架',
      copy: '封面主标题 ≤8 字；月份数字最大，月份英文/中文 ≤3 字符；节庆小字 ≤8 字；底部品牌 ≤10 字；日期数字与插画分区，不压主图',
      negative: '错误日期, 密集小字, 纯文字海报, 复杂桌面, 塑料台历, 文字乱码, 水印, 低清',
      copyShort: '封面标题 ≤8 字；月份 ≤3 字符；节庆小字 ≤8 字',
      negativeShort: '日期错误/密集小字、纯文字海报、乱码',
      sizeNote: '常见 21×28 cm 台历或 30×45 cm 挂历；默认 1200×1600（3:4）单页版式，顶部留装订区。'
    },
    other: {
      name: '文创 / 其他周边', group: '文创', desc: '原创文化创意周边设计稿',
      aliases: ['文创', '周边', '伴手礼', '纪念品', '礼品', '小物', '家居摆件', '礼品定制', '原创设计', 'IP周边'],
      defaultTheme: '原创文化意象 / 城市记忆 / 节气生活 / 温柔小物，有明确视觉焦点，不照搬现有 IP',
      style: '新中式 / 治愈手绘 / 极简现代 / 复古文艺；有文化辨识度但不堆砌符号，符合年轻审美',
      palette: '主题色不超过 5 种 + 一个强调色；建议低饱和、留白舒适，可点缀哑金或朱红',
      composition: '单一主体居中或黄金分割，占画面 55%–70%，四周留 8%–10% 安全边；主次分明、背景干净；按具体产品形态预留文字区与切口/打孔/折叠位；不要一张图塞满多个产品',
      material: '按真实材质描述：纸品有纸纹与压印、亚克力透明抛光、陶瓷釉面温润、织物有布纹、金属有细微拉丝；工艺质感克制、可被工厂理解；不要泛泛的「高级感」',
      copy: '主文案 ≤8 字；英文副文案 ≤12 字符；落款/品牌 ≤10 字符；按具体产品的打孔、折痕、接缝位置避开文字；文字后期排版更稳',
      negative: '水印, 乱码文字, 低清, 过饱和, 无关元素堆砌, 复杂背景, 抄袭现有 IP, 过度 3D, 塑料廉价感',
      copyShort: '主文案 ≤8 字；英文 ≤12 字符；避开打孔/折痕/接缝',
      negativeShort: '乱码文字、元素堆砌、复杂背景',
      sizeNote: '默认 1200×1600（3:4）竖版；如具体成品有固定尺寸，按供应商刀模另建文件。'
    }
  }

  var CATEGORY_LIST = Object.keys(CATEGORIES).map(function (id) {
    var c = CATEGORIES[id]; return { id: id, name: c.name, group: c.group }
  })

  var GENERATORS = [
    { id: 'jimeng', name: '即梦', short: '即梦', why: '即梦偏爱中文自然语言与氛围描述：按「主体→风格→配色→构图→材质→光影→画幅」的顺序写，反向词单独放；中文文字易乱码，建议生成后排版。', usage: '即梦：图片生成 → 选择 3:4（或 1200×1600 以上）→ 正向词粘贴到描述框，负面词贴到「反向提示词」；有参考图/草图可一并上传；文字建议后期加。', negativeLabel: '反向提示词' },
    { id: 'doubao', name: '豆包', short: '豆包', why: '豆包是对话式理解：把要求写成一段完整自然的中文指令，把「不要…」放在句子末尾，比堆标签更稳；比例直接在对话里说明。', usage: '豆包：直接发送整段提示词，并告诉它「比例 3:4，尺寸 1200×1600」；首版不满意可继续追问「保持主体，只调整配色/构图」。', negativeLabel: '避免' },
    { id: 'tongyi', name: '通义万相', short: '万相', why: '通义万相对中文分栏描述与独立负面词稳定：用【主体】【风格】【构图】【材质】【画幅】清点要素，负面词放「反向提示词」栏。', usage: '通义万相：文生图 → 比例选 3:4 → 正向词粘贴到「画面描述」，负面词贴「反向提示词」；分辨率选择 1200×1600 或更高。', negativeLabel: '反向提示词' },
    { id: 'kling', name: '可灵', short: '可灵', why: '可灵偏影像化与真实材质：正向词强调主体、光线、材质与镜头感，少堆二次元黑话；文字与图案细节留到后期更稳。', usage: '可灵：图片生成 → 比例 3:4 → 正向词与负面词分别粘贴；做图案模式时保留「平面插画/白底或透明/无阴影」措辞；文案后期添加。', negativeLabel: '负面提示词' },
    { id: 'direct', name: '直接用画板图（不优化提示词）', short: '画板原图', why: '不调用提示词优化，也不调用即梦 / 豆包 / 通义万相 / 可灵：直接把当前画板原图作为最终成品。适合画作本身已经完成、不想再让 AI 改画的情况。', usage: '无需提示词：选择后会把当前画板（或载入的手机投稿原图）直接加载到「成品确认」；不会消耗即梦积分，也不会调用任何 AI 生成器。', negativeLabel: '—' }
  ]

  var STYLE_RULES = [
    [/新中式|国风|国潮/, '新中式国风'], [/水彩/, '水彩手绘'], [/油画/, '油画厚涂'], [/版画|木刻/, '复古版画'],
    [/极简|简约/, '极简'], [/Q版|Q 版|可爱|萌/, 'Q 版可爱'], [/治愈|温柔|晚安/, '温柔治愈'],
    [/手绘|插画/, '手绘插画'], [/扁平/, '扁平插画'], [/复古/, '复古'], [/日系|日杂/, '日系清新'],
    [/剪纸/, '剪纸'], [/年画/, '木版年画'], [/刺绣/, '刺绣'], [/水墨|工笔/, '水墨/工笔'],
    [/敦煌|重彩/, '敦煌重彩'], [/写实|摄影|胶片/, '写实摄影感'], [/赛博|霓虹/, '赛博霓虹']
  ]

  var COLOR_RULES = [
    [/薰衣草|淡紫|丁香|紫/, '薰衣草紫 #8A6BC8'],
    [/玫红|玫瑰|樱|粉/, '玫瑰粉 #D98DA9'],
    [/朱砂|朱红|中国红|大红|新年红|红/, '朱砂红 #C94B47'],
    [/橘|橙|珊瑚/, '珊瑚橘 #E07A5F'],
    [/奶油黄|鹅黄|柠檬黄|淡黄|黄/, '奶油黄 #F2D58C'],
    [/月光金|金色|哑金|金/, '月光金 #D2A257'],
    [/薄荷|草绿|绿/, '薄荷绿 #5E927E'],
    [/松石|松绿/, '松石青 #4F9E9B'],
    [/青花/, '青花蓝 #3D5A80'],
    [/黛蓝|藏蓝|藏青/, '黛蓝 #3D5A80'],
    [/天蓝|湖蓝|海蓝|蓝/, '天蓝 #5B9BD5'],
    [/赭石|焦糖|咖|棕|木/, '焦糖棕 #8A5A3C'],
    [/炭黑|墨黑|黑色|黑/, '炭黑 #2F2A28'],
    [/奶油|奶白|米白|暖白|白/, '奶油白 #FFF9EE']
  ]

  function detectCategory(text) {
    var raw = String(text || '')
    var lower = raw.toLowerCase()
    var scores = []
    CATEGORY_LIST.forEach(function (item, idx) {
      var cat = CATEGORIES[item.id]
      var matched = []
      for (var i = 0; i < cat.aliases.length; i += 1) {
        var alias = cat.aliases[i]
        if (alias && lower.indexOf(alias.toLowerCase()) !== -1) matched.push(alias)
      }
      var score = 0
      for (var j = 0; j < matched.length; j += 1) score += matched[j].length >= 3 ? matched[j].length : matched[j].length + 1
      if (matched.length) scores.push({ id: item.id, score: score, matched: matched, idx: idx })
    })
    if (!scores.length) return { id: 'other', name: CATEGORIES.other.name, auto: false, matched: [], reason: '未匹配到具体品类关键词，按「文创 / 其他周边」通用方案处理' }
    scores.sort(function (a, b) { return b.score - a.score || a.idx - b.idx })
    // specific categories win ties; phonecase has highest priority when mentioned.
    var phone = scores.find(function (s) { return s.id === 'phonecase' })
    var best = phone && scores[0].score - phone.score <= 2 ? phone : scores[0]
    return { id: best.id, name: CATEGORIES[best.id].name, auto: true, matched: best.matched.slice(0, 4), reason: '识别到关键词：' + best.matched.slice(0, 3).join('、') }
  }

  function extractStyles(text) {
    var out = []
    for (var i = 0; i < STYLE_RULES.length; i += 1) {
      if (STYLE_RULES[i][0].test(text) && out.indexOf(STYLE_RULES[i][1]) === -1) out.push(STYLE_RULES[i][1])
    }
    return out.slice(0, 4)
  }
  function extractColors(text) {
    var out = []
    for (var i = 0; i < COLOR_RULES.length; i += 1) {
      if (COLOR_RULES[i][0].test(text) && out.indexOf(COLOR_RULES[i][1]) === -1) out.push(COLOR_RULES[i][1])
    }
    return out.slice(0, 4)
  }
  function extractCopy(text) {
    var out = []
    var re = /(?:文案|文字|写着|写上|印上|标语|slogan|题字|标题|祝福语|短句|英文)[^「“"'‘\n]{0,10}[「“"'‘]([^」”"'’\n]{1,24})[」”"'’]/gi
    var m
    while ((m = re.exec(text)) && out.length < 3) {
      if (out.indexOf(m[1]) === -1) out.push(m[1])
    }
    return out
  }

  function cleanTheme(raw, cat, phoneMode) {
    var t = String(raw || '').replace(/\s+/g, ' ').trim()
    for (var ci = 0; ci < 4; ci += 1) {
      var before = t
      t = t.replace(/^(请|帮我|帮忙|给我|我想要|我想做|想做|我要|要|做一款|做一张|做一个|做|设计一款|设计一张|设计|制作一款|制作一张|制作|生成一张|生成一款|生成|来一款|来一张|来个|来|一个|一款|一张)[：:，,\s]*/, '')
      if (t === before) break
    }
    if (cat.id === 'phonecase') {
      t = t.replace(/iPhone\s*\d*\s*(Pro\s*Max|Pro|Plus|mini)?(\s*风格)?/ig, ' ')
      t = t.replace(/(一款|一张|一个)?\s*(透明|亮面|镜面感|镜面|银色|奶油色|奶油|空白|宽幅三摄|三摄|磁吸|防摔|全包|软边|硬壳)*\s*(手机保护壳|手机保护套|手机壳|手机套|保护壳|保护套|壳子|壳身|机壳)/g, ' ')
      t = t.replace(/(透明亮面|银色亮面|亮面壳身|银色壳身|镜面壳)/g, ' ')
      // 文案位由 copyPlan 单独给出；图案模式尤其不能在“主题”里保留“飘带写着…”。
      t = t.replace(/[，,。；;\s]*(底部|下方|上面|旁边)?\s*(飘带|红飘带|缎带)?\s*(上)?\s*(写着|写上|印着|印上|文案|文字|slogan|标语)[：:，,\s]*[「“"]([^」”"]{1,24})[」”"][^，。；\n]*/ig, ' ')
      t = t.replace(/[，,。；;\s]*(中文|英文)?\s*(主文案|副文案|文案|文字)[^，。；\n]{0,6}[：:][^，。；\n]*/g, ' ')
      t = t.replace(/^(的|：|:)+/, '')
    }
    t = t.replace(/\s+/g, ' ').replace(/\s+([，。；：、])/g, '$1').replace(/([，。；：、])\s+/g, '$1')
    t = t.replace(/^[：:，,。；;、\s]+|[：:，,。；;、\s]+$/g, '').replace(/[，,。；;、]+$/, '')
    if (t.length > 260) t = t.slice(0, 257) + '…'
    return t
  }

  function shortText(text, max) {
    var t = String(text || '').replace(/\s+/g, ' ').trim()
    return t.length > max ? t.slice(0, max - 1) + '…' : t
  }

  // ---- 1.61.4: 用户画作像素分析（纯本地，无模型/无网络）----
  function rgbToHex(r, g, b) {
    function h(n) { var v = Math.max(0, Math.min(255, Math.round(n))).toString(16); return v.length < 2 ? '0' + v : v }
    return '#' + h(r) + h(g) + h(b)
  }
  function colorName(r, g, b) {
    var max = Math.max(r, g, b); var min = Math.min(r, g, b); var l = (max + min) / 510
    var s = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255))
    var h = 0
    if (max !== min) {
      if (max === r) h = ((g - b) / (max - min)) % 6
      else if (max === g) h = (b - r) / (max - min) + 2
      else h = (r - g) / (max - min) + 4
      h *= 60; if (h < 0) h += 360
    }
    if (s < 0.12 || l > 0.94) return l > 0.9 ? '纸白' : (l > 0.78 ? '暖灰' : '深灰')
    if (l < 0.16) return '墨黑'
    if (h < 15 || h >= 345) return l > 0.62 ? '珊瑚粉' : '朱砂红'
    if (h < 38) return l > 0.72 ? '蜜桃橙' : (l < 0.42 ? '赭石棕' : '暖橙')
    if (h < 68) return l > 0.74 ? '奶油黄' : (l < 0.45 ? '橄榄金' : '暖金黄')
    if (h < 95) return l > 0.72 ? '嫩芽绿' : (l < 0.36 ? '墨绿' : '草木绿')
    if (h < 160) return l > 0.72 ? '薄荷绿' : (l < 0.36 ? '松针绿' : '翠绿')
    if (h < 200) return l > 0.72 ? '浅青' : '青蓝'
    if (h < 250) return l > 0.72 ? '天蓝' : (l < 0.36 ? '靛蓝' : '湖蓝')
    if (h < 290) return l > 0.72 ? '淡紫' : '葡萄紫'
    return l > 0.72 ? '樱粉' : '玫瑰粉'
  }
  function analyzePixels(width, height, rgba) {
    if (!width || !height || !rgba || rgba.length < 4) return null
    var total = width * height
    var step = Math.max(1, Math.floor(Math.sqrt(total / 160000)))
    var cr = [0, 0, 0]; var cn = 0
    var corners = [[2, 2], [width - 3, 2], [2, height - 3], [width - 3, height - 3]]
    for (var ci = 0; ci < corners.length; ci += 1) {
      var cx = Math.max(0, Math.min(width - 1, corners[ci][0])); var cy = Math.max(0, Math.min(height - 1, corners[ci][1]))
      var cidx = (cy * width + cx) * 4
      if (rgba[cidx + 3] > 20) { cr[0] += rgba[cidx]; cr[1] += rgba[cidx + 1]; cr[2] += rgba[cidx + 2]; cn += 1 }
    }
    var bg = cn ? [cr[0] / cn, cr[1] / cn, cr[2] / cn] : [255, 253, 249]
    var ink = 0; var sampled = 0
    var minX = width; var minY = height; var maxX = -1; var maxY = -1
    var bins = {}
    for (var y = 0; y < height; y += step) {
      for (var x = 0; x < width; x += step) {
        var i = (y * width + x) * 4
        if (rgba[i + 3] < 20) continue
        sampled += 1
        var r = rgba[i]; var g = rgba[i + 1]; var b = rgba[i + 2]
        var diff = Math.max(Math.abs(r - bg[0]), Math.abs(g - bg[1]), Math.abs(b - bg[2]))
        if (diff <= 22) continue
        ink += 1
        if (x < minX) minX = x; if (x > maxX) maxX = x
        if (y < minY) minY = y; if (y > maxY) maxY = y
        var key = (r >> 5) + ',' + (g >> 5) + ',' + (b >> 5)
        if (!bins[key]) bins[key] = { n: 0, r: 0, g: 0, b: 0 }
        var bin = bins[key]; bin.n += 1; bin.r += r; bin.g += g; bin.b += b
      }
    }
    var bgName = colorName(bg[0], bg[1], bg[2]); var bgHex = rgbToHex(bg[0], bg[1], bg[2])
    if (!sampled) return null
    var empty = ink < Math.max(8, sampled * 0.004)
    if (empty) {
      return {
        width: width, height: height, empty: true, coverage: 0, colors: [], colorSummary: '',
        composition: '画布上暂未发现明显笔迹（近乎空白）', style: '空白画布',
        description: '用户画作：目前画布近乎空白，没有可分析的明显笔迹；将按文字描述与品类默认方案生成。',
        short: '空白画布'
      }
    }
    var coverage = ink / sampled
    var bw = (maxX - minX + 1) / width; var bh = (maxY - minY + 1) / height
    var centerX = (minX + maxX) / 2 / width; var centerY = (minY + maxY) / 2 / height
    var horiz = centerX < 0.4 ? '偏左' : centerX > 0.6 ? '偏右' : '居中'
    var vert = centerY < 0.4 ? '偏上' : centerY > 0.6 ? '偏下' : '中部'
    var pos = (vert === '中部' && horiz === '居中') ? '画面正中' : (vert + '、' + horiz)
    var mLeft = Math.round(minX / width * 100); var mRight = Math.round((width - 1 - maxX) / width * 100)
    var mTop = Math.round(minY / height * 100); var mBottom = Math.round((height - 1 - maxY) / height * 100)
    var composition = '主体位于' + pos + '，约占画面宽 ' + Math.round(bw * 100) + '%、高 ' + Math.round(bh * 100) + '%；留白：左 ' + mLeft + '% / 右 ' + mRight + '% / 上 ' + mTop + '% / 下 ' + mBottom + '%'
    var raw = []
    for (var k in bins) { if (Object.prototype.hasOwnProperty.call(bins, k)) { var bb = bins[k]; raw.push({ n: bb.n, r: bb.r / bb.n, g: bb.g / bb.n, b: bb.b / bb.n }) } }
    raw.sort(function (a, c) { return c.n - a.n })
    var merged = {}
    for (var ri = 0; ri < raw.length; ri += 1) {
      var item = raw[ri]; var nm = colorName(item.r, item.g, item.b)
      if (!merged[nm]) merged[nm] = { n: 0, r: 0, g: 0, b: 0 }
      merged[nm].n += item.n; merged[nm].r += item.r * item.n; merged[nm].g += item.g * item.n; merged[nm].b += item.b * item.n
    }
    var colorList = []
    for (var nm2 in merged) {
      if (!Object.prototype.hasOwnProperty.call(merged, nm2)) continue
      var mm = merged[nm2]; if (mm.n / ink < 0.035) continue
      colorList.push({ name: nm2, hex: rgbToHex(mm.r / mm.n, mm.g / mm.n, mm.b / mm.n), share: Math.round(mm.n / ink * 1000) / 1000 })
    }
    colorList.sort(function (a, c) { return c.share - a.share })
    colorList = colorList.slice(0, 5)
    var colorSummary = colorList.map(function (c) { return c.name + ' ' + c.hex + '（约 ' + Math.round(c.share * 100) + '%）' }).join('、')
    var style = coverage < 0.07 ? '以线条勾勒为主，色块较少、留白充足' : (coverage < 0.22 ? '线条与淡彩铺陈结合，留白适中，带手绘涂鸦感' : '色彩铺陈较饱满，色块与水彩叠色较多，画面充实')
    var aspect = width / height > 1.15 ? '横幅' : (width / height < 0.85 ? '竖幅' : '方幅')
    var description = '用户画作：一幅' + aspect + '手绘稿（' + width + '×' + height + '，' + style + '）；' + composition + '；主要用色：' + colorSummary + '；画布底色为' + bgName + '（' + bgHex + '）。'
    return {
      width: width, height: height, empty: false, coverage: Math.round(coverage * 1000) / 1000,
      colors: colorList, colorSummary: colorSummary, composition: composition, style: style,
      aspect: aspect, background: bgName, backgroundHex: bgHex,
      description: description, short: style.replace(/，.*$/, '') + '，主要用色 ' + colorList.slice(0, 3).map(function (c) { return c.name }).join('、') + '，主体' + pos
    }
  }
  function normalizeDrawing(raw) {
    if (!raw || typeof raw !== 'object') return null
    if (!raw.description || typeof raw.description !== 'string') return null
    return {
      description: String(raw.description).slice(0, 420),
      short: String(raw.short || raw.description).slice(0, 140),
      colorSummary: String(raw.colorSummary || '').slice(0, 260),
      composition: String(raw.composition || '').slice(0, 220),
      style: String(raw.style || '').slice(0, 120),
      colors: Array.isArray(raw.colors) ? raw.colors.slice(0, 5).map(function (c) { return { name: String(c.name || ''), hex: String(c.hex || ''), share: Number(c.share) || 0 } }) : [],
      empty: Boolean(raw.empty), width: Number(raw.width) || 0, height: Number(raw.height) || 0
    }
  }
  function applyDrawing(built, d, isPhonecase) {
    var sections = built.sections
    function sec(label) { for (var i = 0; i < sections.length; i += 1) if (sections[i].label === label) return sections[i]; return null }
    var drawSection = { label: '画作依据（用户原画）', text: String(d.description || '').replace(/[。；\s]+$/, '') + '；请以用户画作为第一依据：保留原画的主体造型、相对位置、配色与手绘笔触气质，精修为完整成品；不要改成与画作无关的题材或替换主体。' }
    sections.splice(1, 0, drawSection)
    var generic = !built.cleanTheme || built.cleanTheme.length < 4
    var themeSec = sec('画面主题')
    if (themeSec) {
      if (generic) themeSec.text = '严格依据用户画作中的手绘主体与场景（' + shortText(d.short || d.description, 84) + '）；保留原画造型、构图位置、配色与笔触，精修为完整设计' + (built.isPattern ? '；只画图案主体，不要出现手机壳、手机、镜头、边框、底纸或投影' : '')
      else themeSec.text = '「' + built.cleanTheme + '」并结合用户画作中的主体与场景（' + shortText(d.short || d.description, 84) + '）；保留原画的主体造型、构图位置与配色，不要改成无关题材' + (built.isPattern ? '；只画图案主体，不要出现手机壳、手机、镜头、边框、底纸或投影' : '')
      built.cleanTheme = generic ? '用户画作原场景' : built.cleanTheme
    }
    var styleSec = sec('风格与气质') || sec('题材与风格')
    if (styleSec) styleSec.text += '；融入用户画作的笔触与质感（' + d.style + '），保持原画的手绘感与整体气质'
    var palSec = sec('配色')
    if (palSec && d.colorSummary) {
      if (!built.userColors || !built.userColors.length) palSec.text = '以用户画作实际用色为准：' + d.colorSummary + '；辅以透明/纯白留白与少量同色系深浅变化，总色数 ≤5' + (built.isPattern ? '；图案底色透明或纯白，不带银色/奶油色底' : '')
      else palSec.text += '；并结合画作实际用色：' + d.colorSummary + '；不要大面积改动原画主色'
    }
    var compSec = sec('构图与主体位置')
    if (compSec) compSec.text = '用户原画构图：' + d.composition + '；' + compSec.text
    built.negative += (isPhonecase && built.isPattern ? '；与用户画作无关的题材或替换主体、大面积改动原画主色、复杂写实场景、画面中出现文字/字母/水印' : '；与用户画作无关的题材或替换主体、大面积改动原画主色')
    built.why = built.why.map(function (line) {
      return line.replace('你没有写具体题材，使用该品类的默认题材', '你没有写具体题材，使用用户画作中的主体与场景作为题材')
    })
    built.why.unshift('已分析用户画作：' + shortText(d.description.replace(/^用户画作：/, ''), 120) + '；这些信息写入了「画作依据」与主题/配色/构图/风格，提示词不是只按文字套模板。')
    built.drawing = d
    return built
  }
  function buildJimengPrompt(built, gen) {
    var sections = built.sections.filter(function (s) { return s.label !== '文案位与字数' })
    var head = '请生成' + built.head + '（3:4 竖版，高清细节）。'
    var tail = built.isPattern ? '\n【文字与画面禁区】画面中不要出现任何文字、字母、数字、签名、水印；不要画手机壳、手机、镜头、边框或阴影；文案位与字数仅作后期排版参考（' + shortText(built.copyPlan, 70) + '）。' : ''
    var caps = [140, 120, 105, 92, 80, 70]
    for (var ci = 0; ci < caps.length; ci += 1) {
      var cap = caps[ci]
      var text = head + '\n' + sections.map(function (s) {
        var useCap = s.label === '画作依据（用户原画）' ? Math.max(cap, 220) : cap
        return '【' + s.label + '】' + (s.text.length > useCap ? shortText(s.text, useCap) : s.text)
      }).join('\n') + tail
      if (text.length <= 1050) return text
    }
    return shortText(head + '\n' + sections.map(function (s) { return '【' + s.label + '】' + shortText(s.text, s.label === '画作依据（用户原画）' ? 220 : 70) }).join('\n') + tail, 1050)
  }

  function getGenerator(id) {
    for (var i = 0; i < GENERATORS.length; i += 1) if (GENERATORS[i].id === id) return GENERATORS[i]
    return GENERATORS[0]
  }

  function buildPhonecase(input, gen, mode) {
    var pattern = mode !== 'mockup'
    var clean = cleanTheme(input.text, PHONECASE, mode)
    var theme = clean || PHONECASE.defaultTheme
    var userStyles = extractStyles(input.text)
    var userColors = extractColors(input.text)
    var userCopy = extractCopy(input.text)
    var styleText = (userStyles.length ? '以你指定的「' + userStyles.join(' / ') + '」为主，结合' : '') + PHONECASE.style
    if (userStyles.length) styleText += '；保持整体统一，不混入风格冲突的元素'
    var palette = userColors.length ? '主色采用你提到的：' + userColors.join('、') + '；辅以透明/纯白留白与少量同色系深浅变化，总色数 ≤5；图案底色透明或纯白，不带银色/奶油色底' : PHONECASE.palette
    var copyPlan = (pattern ? PHONECASE.copyPattern : PHONECASE.copyMockup)
    if (userCopy.length) copyPlan += '。你提到的文字：「' + userCopy.join('」「') + '」' + (pattern ? '建议留给后期排版，不要在图案里生成' : '可按位置放入，但务必核对字形，优先后期排版')
    var shellRules = [
      '只叠图案：图案直接叠在银色壳背，不铺奶油色/米色底板，不加卡纸、边框或整块浅色贴纸底。',
      '保留手机本身的银色亮面壳身与透明镜面高光，图案不改变壳身颜色；浅色可用白墨打底，最终以壳厂打样为准。',
      '顶部宽幅三摄模组完整保留：镜头、闪光灯、传感器不被图案遮挡，不重绘或改变镜头数量。',
      '图案位于壳背中下部安全区（safeArea 414×600 px；图案区 462×648 px），不越界、不贴边、不靠近镜头。',
      '打印质感：UV 彩印 / 贴膜，边缘干净无白边；不做厚贴纸、浮雕或额外投影。',
      pattern ? '当前为图案模式：只出图案（透明或纯白底），不画手机壳本体、手机、镜头、边框、阴影或文字。' : '当前为整壳效果图模式：银色亮面壳身 + 顶部宽幅三摄 + 仅叠加图案，样机 3:4 竖放居中。'
    ]
    var sections = [
      { label: '品类与输出模式', text: pattern ? '手机壳 · 图案模式（只输出平面图案本体，供后续图壳适配/UV 印刷使用）' : '手机壳 · 整壳效果图模式（银色亮面壳身 + 宽幅三摄 + 仅叠加图案）' },
      { label: '画面主题', text: (clean ? '「' + clean + '」' : PHONECASE.defaultTheme) + (pattern ? '；只画图案主体，不要出现手机壳、手机、镜头、边框、底纸或投影' : '') },
      { label: '风格与气质', text: styleText },
      { label: '配色', text: palette + (pattern ? '；背景必须透明或纯白，不要奶油色底或场景底' : '') },
      { label: '构图与主体位置', text: pattern ? PHONECASE.compositionPattern : PHONECASE.compositionMockup },
      { label: '材质与工艺质感', text: pattern ? PHONECASE.materialPattern : PHONECASE.materialMockup },
      { label: '文案位与字数', text: copyPlan },
      { label: '尺寸与比例', text: '画布 ' + SIZE + ' px（' + RATIO + ' 竖版），高清细节；' + PHONECASE.sizeNote }
    ]
    var negative = pattern ? PHONECASE.negativePattern : PHONECASE.negativeMockup
    return {
      category: PHONECASE, cleanTheme: clean, sections: sections, negative: negative, copyPlan: copyPlan, shellRules: shellRules,
      mode: pattern ? 'pattern' : 'mockup', modeName: pattern ? '图案模式' : '整壳效果图',
      head: pattern ? '一张用于手机壳印刷的原创平面图案插画（只出图案，不画手机壳、手机、镜头、边框或阴影）' : '一张 iPhone 17 Pro Max 风格银色亮面手机壳的原创效果图（只叠图案、保留银色壳身、不遮宽幅三摄）',
      isPattern: pattern, userCopy: userCopy, userStyles: userStyles, userColors: userColors,
      why: [
        '识别为「手机壳」：手机壳最大的风险是模型顺手画成整只壳/带奶油底，所以默认用「图案模式」只出图案，把壳身、镜头、安全区统一放在「套壳约束」里。',
        pattern ? '图案模式明确要求：透明或纯白底、只画图案、不画手机壳本体/手机/镜头/边框/阴影/文字，方便直接进「图壳适配」。' : '整壳模式固定银色亮面壳身、宽幅三摄、只叠图案不加底板，避免回到奶油印刷面板。',
        '构图限定在壳背安全区 414×600 px（图案区 462×648 px）内，主体居中留 8%–10% 安全边，不遮挡顶部宽幅三摄模组。',
        '文案位与字数单独列出：中文主文案 ≤6 字、英文 ≤14 字符、落款 ≤8 字；图案模式不生成文字，建议后期排版，避免 AI 乱码。',
        '负面词补上最容易翻车的项：奶油底板、贴纸白边、镜头被遮、多出镜头、文字/水印、背景场景与裁切。',
        '尺寸按默认 1200×1600（3:4）写入；按品类补全了题材风格、配色、材质工艺与文案位。',
        gen.name + ' 适配：' + gen.why
      ]
    }
  }

  function buildCultural(cat, input, gen) {
    var clean = cleanTheme(input.text, cat, '')
    var theme = clean || cat.defaultTheme
    var userStyles = extractStyles(input.text)
    var userColors = extractColors(input.text)
    var userCopy = extractCopy(input.text)
    var styleText = (userStyles.length ? '以你指定的「' + userStyles.join(' / ') + '」为主，结合' : '') + cat.style
    if (userStyles.length) styleText += '；保持统一，不混入冲突风格'
    var palette = userColors.length ? '主色采用你提到的：' + userColors.join('、') + '；辅以米白/纸白留白与少量同色系深浅变化，总色数 ≤5，避免高饱和荧光色' : cat.palette
    var copyPlan = cat.copy
    if (userCopy.length) copyPlan += '。你提到的文字：「' + userCopy.join('」「') + '」可按以上位置放入，并核对字形'
    var sections = [
      { label: '品类与成品形态', text: cat.name + '（' + cat.desc + '）' },
      { label: '画面主题', text: clean ? '「' + clean + '」' : cat.defaultTheme },
      { label: '题材与风格', text: styleText },
      { label: '配色', text: palette },
      { label: '构图与主体位置', text: cat.composition },
      { label: '材质与工艺质感', text: cat.material },
      { label: '文案位与字数', text: copyPlan },
      { label: '尺寸与比例', text: '画布 ' + SIZE + ' px（' + RATIO + ' 竖版），高清细节；' + cat.sizeNote }
    ]
    var why = [
      '识别为「' + cat.name + '」：不是套通用模板，而是按该品类真实成品的形态、观看距离与工艺来写。',
      '题材与风格：' + (clean ? '保留你的想法「' + shortText(clean, 36) + '」，' : '你没有写具体题材，使用该品类的默认题材，') + '并补上' + cat.name + '适合的风格与元素密度。',
      '构图与主体位置：' + shortText(cat.composition, 58),
      '材质与工艺质感：已写入该品类的真实材料/工艺关键词，避免被画成塑料、硬纸或错误材质。',
      '文案位与字数：' + cat.copyShort + '；中英文分开给位置与字数，并提醒避开打孔/折痕/接缝等工艺禁区。',
      '负面词：针对该品类常见翻车点（' + cat.negativeShort + '）补齐；' + gen.name + ' 适配：' + gen.why,
      '画幅按默认 1200×1600（3:4）写入；' + cat.sizeNote
    ]
    return {
      category: cat, cleanTheme: clean, sections: sections, negative: cat.negative, copyPlan: copyPlan, shellRules: null,
      mode: 'product', modeName: '文创设计稿', head: '一张「' + cat.name + '」原创设计图（' + cat.desc + '）',
      isPattern: false, userCopy: userCopy, userStyles: userStyles, userColors: userColors, why: why
    }
  }

  function formatPositive(parts, gen) {
    var sections = parts.sections
    if (gen.id === 'doubao') {
      var body = sections.map(function (s) { return s.text }).join(' ')
      return '帮我生成' + parts.head + '。' + body + ' 请输出完整、可直接使用的一张图；避免出现：' + parts.negative + '。画面比例 ' + RATIO + '，尺寸 ' + SIZE + ' px。'
    }
    if (gen.id === 'kling') {
      var extra = parts.isPattern ? '【画面质感】平面插画，边缘清晰、色块均匀、背景干净；不需要棚拍反光或投影。' : '【镜头与光影】柔光棚拍/自然光，主体边缘清晰，材质细节真实，画面干净高级，3:4 竖版。'
      return '生成' + parts.head + '。\n' + sections.map(function (s) { return '【' + s.label + '】' + s.text }).join('\n') + '\n' + extra
    }
    if (gen.id === 'jimeng') {
      return '请生成' + parts.head + '（3:4 竖版，1200×1600 px，高清细节）。\n' + sections.map(function (s) { return '【' + s.label + '】' + s.text }).join('\n')
    }
    // tongyi
    return sections.map(function (s) { return '【' + s.label + '】' + s.text }).join('\n') + '\n【输出规格】3:4 竖版，1200×1600 px，高清，主体完整不裁切。'
  }

  function optimize(input) {
    input = input || {}
    var rawText = String(input.text || '').trim()
    var auto = detectCategory(rawText)
    var catId = input.category && CATEGORIES[input.category] ? input.category : auto.id
    var cat = CATEGORIES[catId]
    var gen = getGenerator(input.generator)
    var manual = Boolean(input.category) && input.category !== 'auto'
    var mode = input.mode === 'mockup' ? 'mockup' : 'pattern'
    var built = catId === 'phonecase' ? buildPhonecase({ text: rawText }, gen, mode) : buildCultural(cat, { text: rawText }, gen)
    var drawing = normalizeDrawing(input.drawing)
    if (drawing) built = applyDrawing(built, drawing, catId === 'phonecase')
    var positive = formatPositive(built, gen)
    var jimengPrompt = gen.id === 'jimeng' ? buildJimengPrompt(built, gen) : ''
    var negative = built.negative
    var header = '【' + gen.name + ' · ' + cat.name + (catId === 'phonecase' ? ' · ' + built.modeName : '') + ' · ' + SIZE + '（' + RATIO + '）】'
    var lines = [header, '【正向提示词】', positive, '', '【负面提示词' + (gen.id === 'doubao' ? ' / 避免' : '（单独粘贴到反向词栏）') + '】', negative, '', '【文案位与字数】', built.copyPlan]
    if (built.shellRules) lines = lines.concat(['', '【手机壳套壳约束（供后续图壳适配，不交给生图模型）】'], built.shellRules.map(function (r) { return '· ' + r }))
    lines = lines.concat(['', '【使用提示】', gen.usage])
    var copyText = lines.join('\n')
    var why = []
    if (manual) why.push('品类为你手动指定：「' + cat.name + '」；可按需要改回自动识别或换别的品类。')
    else why.push('自动识别：' + (auto.auto ? '从描述中识别到「' + cat.name + '」' + (auto.matched.length ? '（' + auto.matched.slice(0, 3).join('、') + '）' : '') : '未匹配到具体品类，按「' + cat.name + '」通用方案处理') + '；你可以在上方手动改品类。')
    why = why.concat(built.why)
    why.push('本引擎为本地品类知识库 + 规则拼装，不调用模型、不联网、不扫描设备，瞬间给出可用初稿；生成后可在即梦等平台继续微调。')
    return {
      ok: true, version: '1.0.0', category: { id: catId, name: cat.name, group: cat.group, auto: auto.auto && !manual, detected: auto.id, matched: auto.matched },
      generator: { id: gen.id, name: gen.name }, mode: built.mode, modeName: built.modeName,
      size: SIZE, ratio: RATIO, positive: positive, negative: negative, copyText: copyText, copyPlan: built.copyPlan,
      drawing: drawing || null, jimengPrompt: jimengPrompt, jimengPromptLength: jimengPrompt.length, direct: gen.id === 'direct',
      why: why, usage: gen.usage, shellRules: built.shellRules || [], sections: built.sections,
      cleanTheme: built.cleanTheme, userCopy: built.userCopy || [], userColors: built.userColors || [], userStyles: built.userStyles || [],
      emptyInput: !rawText
    }
  }

  global.MagicPromptCraft = {
    SIZE: SIZE, RATIO: RATIO, CATEGORY_LIST: CATEGORY_LIST, CATEGORIES: CATEGORIES, GENERATORS: GENERATORS,
    detectCategory: detectCategory, optimize: optimize, getGenerator: getGenerator, analyzePixels: analyzePixels
  }
})(typeof window !== 'undefined' ? window : globalThis)
