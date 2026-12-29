# Changelog

## 1.61.8 — 2026-12-29

### 需求直达精简为两栏：自动匹配可承接创作者 + 销量/评价筛选
- 移除主界面上的旧需求表单、需求卡、实验台账和多步邮件流程；「需求直达」现在只显示两栏：**1 · 可承接需求**、**2 · 筛选条件**。
- 需求到达后（最新需求直达记录，或最新画板 / 项目需求）自动识别品类与数量，调用现有能力评估规则检索可承接创作者；不再需要手动填检索表单。
- 创作者来源：内置手作 / 店铺资料 + 入驻创作者；类型区分「手工创作者 / 店铺经营者」。
- 筛选条件：销量最高 / 评价最好 / 评价数最多，以及全部 / 手工创作者 / 店铺经营者。
- 数据边界：销量、评价来自创作者资料，当前未接入小红书实时接口；未提供显示「未提供」并排最后，不伪造排名。
- 验证：client.js 语法检查通过；npm run daily:check 118 项通过。

## 1.61.7 — 2026-12-27

### 手机画板提交到电脑端失败：公网隧道弱网修复（gzip + 单请求首屏 + 幂等自动重试）
- **检查结论**：手机端校验 / 口令 / 服务端保存逻辑本身正常（13:49:16 曾成功收到一份「手机创作者」投稿，13:49:21 被删除）；失败发生在 **localhost.run 免费公网隧道**：实测 `GET /m/<token>`（69,788 bytes 未压缩）耗时约 **31.2 秒**，随后多次 `ECONNRESET`；而小包 `/api/mobile/ping`（34 bytes）只需 1.6–3 秒。隧道丢响应时服务器可能已保存，但手机显示「提交失败：…网络不可用」。Cloudflare Quick Tunnel 备用当前返回 **429**（已实测两次），无法依赖。
- **首屏减负**：
  - 手机 HTML 与 JS 静态响应启用 **gzip**：页面 69,788 → **18,957 bytes**（gzip 后公网实测 1.9–3.1 秒加载，对比未压缩 31 秒/重置）；`prompt-craft.js` 72,417 → **26,733**；`brush-engine.js` 8,603 → **2,753**。
  - `brush-engine.js`（小）服务端内联进 `/m/` HTML，首屏只需 1 个请求（约 **21.9 KB gzip**）；`prompt-craft.js` 不再阻塞首屏，改为**后台懒加载**（约 1.2 秒后自动拉取，默认「直接用画板图」不需要它；切到即梦等 AI 时若尚未加载，会等它加载完再优化；加载失败会自动重试 3 次并提示）。
  - SSH 隧道加 `-C` 压缩。
- **提交不再“假失败”**：
  - 手机端每次提交生成稳定 `clientSubmitId`（改变画作 / 文字 / 昵称或再次成功后重置），POST 增加 **22 秒超时 × 最多 3 次尝试**（每次重试沿用同一 id）；重试时按钮显示「网络较慢，正在重试 1/2…」。
  - 服务端 `normalizeMobileSubmission` 保存 `clientSubmitId`；`/api/mobile/submit` 在口令校验后、**限流之前**按该 id 查已有投稿（含最近删除），存在则直接返回原 order（`duplicate:true`）——不新增投稿、不消耗每分钟 8 次限额、不重复加 `publicShare.submissions`。因此隧道丢响应后自动重试或用户再点一次提交，都只会保存 1 份。
  - 失败提示改为：「提交暂未确认成功…请先看电脑端是否已收到；再点一次提交可安全重试——同一作品不会重复保存。」；4xx（口令 / 校验 / 限流）不自动重试。
- **实测**：
  - 隔离实例：gzip 后公网页面 18,957 bytes / 1.9–3.1 秒（好隧道）；内联首屏 21,908 bytes / 约 10–11 秒（该隧道仍偶发 ECONNRESET，确认免费隧道本身不稳定）。
  - 本地 Chrome 模拟「首次 POST 已到服务器保存，但响应丢失」：手机自动重试复用同一 `clientSubmitId` → 服务端返回 duplicate / 200 → 手机显示「第 8 位提交」成功；隔离 `.userdata` 只新增 1 份，`clientSubmitId` 对应记录数 = 1。
  - 懒加载：初始 `MagicPromptCraft` 未加载（首屏只靠内联 brush，`gen=direct`、优化控件隐藏）；约数秒后后台加载完成（品类选项 23 项）；切到即梦后可用；切回 direct 提交第 9 份成功，页面错误 `[]`。
  - 云朵备用：`cloudflared` 仍 429（未切换，保留 fallback）。
- **仍需知道**：localhost.run 是免费第三方隧道，偶发 502 / 连接重置无法在插件内根治；现在页面更小、提交会自动重试且不重复保存。若手机首屏一直打不开或 502，请在电脑端点「重建链接与口令」换一条隧道后重新扫码（旧链接/口令立即失效）。

## 1.61.6 — 2026-12-27

### 默认目标生成器改为「直接用画板图」+ 修复成品确认送入 DSH 的两个卡点
- **默认使用画板图**：桌面端 `state.promptGenerator` 默认由 `jimeng` 改为 `direct`，第 1 步 / 第 2 步的目标生成器默认显示「直接用画板图（不优化提示词）」；手机端 `mPromptGenerator` 初始化默认 `direct`，首次进入即显示直用提示并隐藏优化 / 复制 / 品类 / 模式 / 输出控件。桌面草稿增加 `generatorDefaultVersion: 2`：旧草稿（无该版本标记）载入时一次性迁移为 `direct`；之后用户主动选即梦 / 豆包 / 通义万相 / 可灵会照常保存并在刷新后保留。默认 direct 时第 1 步按钮显示「下一步 · 使用画板原图」；画一笔（或载入投稿）即可点，不写文字也能直达成品确认。仍可手动切回 AI 生成器，即梦自动出图逻辑不变。
- **为什么「成品确认 → 送入 DSH」当时没成功**：
  1. 12:27 发出的队列项 `desk-my5cjy3h-0t20n` 本身已写入本机队列（`/health` 显示 `pending:1`、`listeners:0`，`lastAck` 仍是上一份），但 DSH 当时停在另一个会话「文创实验-书签设计」。DSH 侧的队列消费器原本只挂在「人才匹配」Page 内；Page 未挂载就不轮询 / 不监听，所以项目不会立即出现。12:37 打开「人才匹配」后该项被消费（`lastAck.id` 变为该项、`ok:true`），并创建项目「圣诞 的手机共创」（7 人 / 99 分 / 5 项技能需求）。DB 中可见之前重试产生的同名项目；不是发送丢失，而是「要等面板打开」。
  2. 12:58 重启正常画板时，上一个实例刚退出、端口 17890 还未释放，新实例 `startBridge` 只在 `error` 里打印、不重试，导致 17890 没有监听；12:59:02–04 连续 4 次点击把 4 条完全相同的 intake（`desk-my5dp0s2-3ucdi` 等）写进队列，DSH 无法连接，形成「一直等待」。
- **修复 1（DSH 常驻唤醒）**：`client.js` 的 `apply(ctx)` 新增 `org-talent: canvas bridge always-on wake` 常驻 effect：每 1.4 秒轻量读取 `http://127.0.0.1:17890/pending`（focus / visibilitychange 也会立即唤醒）；队列非空且 `layout.panelInfo.activePanelId !== 'org-talent'` 时调用 `ctx.layout.selectPanel('org-talent')`，让 Page 挂载并用原有消费器处理（不重复消费、不重复 ack）。DSH 被最小化或停在别的会话时也能自动切到「组织人才匹配」并接收。验证：DSH 最小化、未在人才匹配页时，从隔离画板发一条无害 `enhance` 项 `enh-my5dpecf-smk00` → 4.5 秒内 `pending` 1→0、`lastAck.kind='enhance'`、`ok=true`；未创建项目。
- **修复 2（桥接健壮性）**：`main.js` 的 `startBridge` 监听 `listening` 维护 `bridgeListening/bridgeError`；遇 `EADDRINUSE/EACCES` 每 1.5 秒自动重试（最多 12 次）；`bridgeStatus` 增加 `listening/error`。启动时对队列做完全相同的 intake 去重（保留最早一条），`bridge:send` 对相同 title + brief + mode + artwork 的重复发送直接复用既有队列项（`duplicate:true`），不再生成新 id。桌面端 `sendToDSH` 在「已发送、未 ack、且 pending>0」时直接提示「不要重复点击」并只唤起 DSH；`bridgeLabel` 在端口未就绪时显示「本地桥接未就绪（正在重试端口…）」而不是误报就绪。
- **修复后实测（正常画板 + DSH + 隔离验证）**：
  - 隔离桌面（新默认）：重载后 `gen1=direct`、`gen2=direct`、提示「已选直接用画板图」；手绘一笔 → 按钮可用「下一步 · 使用画板原图」→ step3 原图 900×560、`artMode=画板原图 · 直接使用`、确认按钮可用；第 2 步切回即梦 → 正常 2081 字提示词、自动开关出现（未触发自动生成）。
  - 正常画板干净重启后 `/health`：`listening:true`、`listeners:1`；启动去重把 4 条重复 intake 合并成 1 条；DSH 自动接收并 ack（`ok:true`）；随后 4 条重复项不再产生重复项目。正常画板数据保留（含新投稿 #3「丽」/ 2 份历史投稿）。
  - 注意：12:37 及之后几次重试期间，DSH 里已创建过同名「圣诞 的手机共创」项目；这些是已成功的旧请求，未自动删除用户项目数据，可在 DSH 项目导览中删除多余副本。

## 1.61.5 — 2026-12-25

### 目标生成器新增「直接用画板图（不优化提示词）」——原图直达「成品确认」
- **新增选项**：`目标生成器` 下拉新增「**直接用画板图（不优化提示词）**」（`GENERATORS` id `direct`），与即梦 / 豆包 / 通义万相 / 可灵并列。选择后不经过提示词优化，也不调用任何 AI 生成器或即梦，不消耗即梦积分；直接把当前画板原图（载入手机投稿时优先用该投稿原稿）加载到第 3 步「成品确认」。
- **桌面端（第 1 步 + 第 2 步都可选）**：第 1 步新增「目标生成器」下拉，避免必须先点「下一步」触发即梦自动出图才发现要选原图。选「直接用画板图」后按钮变为「**下一步 · 使用画板原图**」，不需要填写想法，有画即可点；直接进入「成品确认」。成品 `artMode = 画板原图 · 直接使用`、来源 `画板原图 · 直接使用（未优化提示词）`，`metaPrompt` 记录「直接使用画板原图，不经过提示词优化、不调用 AI 生成器。」（有文字时附「用户想法」）；「确认这张成品」与送入 DSH 流程照常，`sendToDSH` 的 brief 使用该说明、artwork 为原图。
- **第 2 步直用态**：从成品确认返回修改时，若生成器仍是 direct，第 2 步切换为「02 · 直接用画板图」：隐藏品类 / 模式 / 提示词输入 / 提示词输出 / 复制 / 解释 / 即梦自动开关等无关控件，显示绿色提示框与「下一步 · 使用画板原图」；工作流第 2 步显示「直接用画板图 · 不优化提示词」。切回即梦等生成器会恢复正常提示词优化（不自动发起生成）。
- **手机端**：目标生成器选「直接用画板图（不优化提示词）」后，品类 / 模式 / 优化 / 复制 / 输出 / 解释控件隐藏，显示「不生成优化提示词，也不调用任何 AI；提交后电脑端会直接使用这张画」；**无需写灵感文字**（有画即可提交）。提交 payload 增加 `directUse: true`，主进程 `normalizeMobileSubmission` 持久化该字段；桌面载入这类投稿自动选中「直接用画板图」，按钮显示「下一步 · 使用画板原图」，不填文字也能直达成品确认。
- **原图来源**：桌面手绘 → `board.toDataURL()`（900×560 画板原图）；载入手机投稿且未再编辑 → 优先使用投稿 `sketch` 原稿（900×1125），避免被桌面 900×560 画布加白边或缩小。再落笔后 `loadedSubmissionSketch` 清空，改为使用当前画板图。
- **顺手修复**：载入无文字投稿时不再沿用上一份投稿/画板的 prompt（之前会串入旧文案）；桌面手绘结束后立即刷新「下一步」可用状态与提示，不用等其它操作。
- **实测（隔离实例，不触碰正常画板；未调用即梦）**：
  - 桌面载入 #6 画作（900×1125）→ 第 2 步选「直接用画板图」→ 直接进入 step3，`#finalWrap img` 900×1125、`artMode=画板原图 · 直接使用`、来源 `画板原图 · 直接使用（未优化提示词）`、`confirmDisabled=false`；点确认进入 step4 且 `sendDisabled=false`；返回第 2 步显示绿色「02 · 直接用画板图」提示，再点「下一步 · 使用画板原图」可重新载入；切回即梦后正常生成 2069 字提示词（仅切换，未自动生成）。
  - 手机端（430×932 Chrome，公网口令页）：选 direct 后优化 / 复制 / 品类 / 模式 / 输出控件全部隐藏；不写文字、只画一笔提交为第 7 份（`directUse=true`，`prompt=""`）；桌面载入 #7 → 生成器自动为 direct、空 prompt 仍可点「下一步 · 使用画板原图」→ step3 原图 900×1125、`metaPrompt` 不含旧文案、确认按钮可用。
  - 桌面手绘：第 1 步选 direct → 画一笔 → 下一步按钮从 disabled 变可用且文案为「下一步 · 使用画板原图」→ step3 画板原图 900×560、确认可用；工作流步骤条第 2 步显示「直接用画板图」。
  - 全程无页面错误；隔离主进程日志没有新增 `[jimeng]` 调用；即梦积分保持 0 未变（direct 模式不会调用即梦）。
- 说明：本功能只是把画板/投稿原图作为最终成品送去确认与后续匹配，不做抠图、去底、超分、扩图或图壳适配自动合成；需要这些处理仍可用「图壳适配」或 AI 生成器。

## 1.61.4 — 2026-12-25

### 画作驱动的提示词 + 即梦桌面端自动出图（桌面 + 手机）
- **画作像素分析**：提示词引擎新增本地 `analyzePixels(width, height, rgba)`，自动提取画布底色、主体位置/占比、四边留白、颜色量化（中文色名 + hex + 占比）与笔触风格（线稿/淡彩/平涂/涂鸦感）；写入「画作依据（用户原画）」「配色」「构图与主体位置」等段落，并输出精简版即梦提示词（去掉文案位/字数，增加「画面中不要出现任何文字、字母、数字、签名、水印；不要画手机壳、手机、镜头、边框或阴影」的边界）。手机端提交时把 `drawing` 一并上传，桌面端载入投稿优先复用（900×1125 原画分析）；桌面手绘则即时读取当前画板；无文字只有画也能生成（输入「想说的话」仍优先）。
- **手机端**：AI 提示词助手显示「🖼 已结合你的画作：…（已写入提示词的画作依据 / 配色 / 构图）」；优化结果、复制与投稿均带上画作解析；目标生成器选「即梦」。
- **桌面端**：第 2 步新增「优化后自动送入即梦桌面端生成（1 张 · 消耗即梦积分），并把即梦成品加载到「成品确认」」开关（默认开启）；优化完成后调用即梦桌面端（CDP 9222）：新建对话 → 设置 3:4 / 1.5K / 1 张 → 写入即梦提示词 → 点击生成。
- **长排队后台等待**：等待 300 秒未返回时不重复提交、不重复扣分，画板进入「后台等待回传」并每 4.5 秒读取即梦当前已完成成品（也可点「读取即梦当前成品」）；取回原图（实测 1296×1728）→ 本地统一转 1200×1600 PNG（同时保留 `-original.png`）→ 自动加载到「成品确认」，来源/模式显示「即梦 AI · Seedream 5.5 · 即梦生成」。12 分钟仍未完成则提示，可稍后手动读取当前成品。
- **即梦接入**：未运行时会以 `--remote-debugging-port=9222` 自动启动（清除 `ELECTRON_RUN_AS_NODE`）；检测未登录时提示先登录；模型 Seedream 5.5、3:4 / 1.5K / 1 张（默认 4 积分/张，由即梦扣费）。成品保存在 `.userdata/jimeng-output/`。
- **参考图 best-effort**：新增 `clipboard-image.ps1`（STA 写系统剪贴板图片）与即梦编辑器 Ctrl+V 尝试，希望把用户画作作为参考图；**实测自动流程中未确认参考图粘贴成功**，本次成品主要依据画作配色/构图/留白/笔触解析 + 用户文字生成。画中具体主体（如圣诞树）请在「想说的话」写明，或在即梦窗口手动上传画作参考图；参考图自动上传待后续完善。
- **实测**：
  - 桌面（隔离实例 + 真实即梦桌面端 1.2.780，已登录）：载入手机 #3「圣诞」画作 → 提示词 1014 字含画作依据 → 自动新建对话、3:4/1.5K/1 张、写入提示词并生成 → 300 秒未返回进入后台等待 → 自动取回 1296×1728 原图并转 1200×1600，成品确认 step3 显示图片、确认按钮可用、无页面错误；成品 `docs/screenshots/canvas-v1614-jimeng-output.png` 为绿金水彩树（与画作配色/手绘气质一致，但不是原画逐笔还原）。
  - 手机（430×932 Chrome，公网口令页）：画绿树 + 金星星 → 助手显示画作解析（900×1125；翠绿 #539c69 约 84%、暖金黄 #e0b54b 约 10%、薄荷绿 #c1dac5 约 6%），提示词 1318 字含画作依据/配色/构图，复制成功；提交第 6 份含 `drawing`；桌面载入后自动识别「手机壳 · 图案模式」，画作依据来自原稿 900×1125，来源带「已结合画作」。
- **成本与限制**：即梦需登录并保持窗口打开；排队/生成约 1–8 分钟；每张 4 积分（本次试跑共消耗 16 积分，测试后余 8）；仅单张、3:4 / 1.5K；原图含「AI生成」水印，本插件不删除；本地分析不识别画中物体语义，需在文字中写明主体/场景。键盘/鼠标操作会让即梦窗口获得焦点。

## 1.61.3 — 2026-12-25

### 手机共创「上传的作品」列表：支持删除与恢复（桌面）
- 桌面右侧「手机共创 · 微信扫码」下方的 **手机提交作品** 列表，每条投稿右侧新增红色 **「删除」** 按钮；预览弹窗新增 **「删除这份投稿」**。点击后该投稿从当前列表移除，并进入 **「最近删除 · 可恢复」** 面板，可随时点 **「恢复」**。
- **列表与排序**：删除/恢复后按原提交时间自动重排编号（例如删除 #2 后其余显示 #1/#2/#3；恢复 #2 回到原 #2 位置）；提交时间、昵称、灵感文字与画作完整保留；不影响已有公网口令、本次提交计数与图壳适配来源。
- **最近删除 · 可恢复**：列表顶部在有删除项时出现「最近删除（N）」按钮；点击展开面板，每条显示缩略图、原编号/昵称、灵感、提交时间、删除时间与「恢复」按钮。删除后自动展开该面板，方便立即恢复。
- **清空已删除**：面板内「清空已删除」为两步确认（第一次按钮变成「确认清空？」，再次点击才永久删除），防止误清空。
- **持久化**：当前投稿仍保存于 `.userdata/mobile-submissions.json`（及 .bak）；被删除投稿保存于新增的 `.userdata/mobile-submissions-trash.json`（最多 40 份，超出时移出最早删除项）。主进程重启后最近删除仍保留并可恢复；删除/恢复不改变投稿原有 id、seq 与 submittedAt。
- **一致性**：若删除的是当前预览的投稿，预览自动关闭；若删除的是图壳适配当前选中的来源，则回退到画板来源并刷新预览/图源列表；若当前没有可展示投稿，列表显示空态并提示最近删除里有 N 份可恢复。
- **不改手机端**：手机提交与公网口令页流程不变；删除/恢复由电脑端主持人操作。
- 实测（桌面 Electron + CDP，隔离副本复制真实 4 份投稿）：初始 4 份，每条有删除按钮、最近删除隐藏；删除 #2「手机创作者」→ 列表 3 份重排 #1/#2/#3、最近删除（1）自动展开、文件实际剩余 3 条且 trash 文件 1 条；恢复 → 4 份按原顺序排回、trash 清空；打开 #3 预览点「删除这份投稿」→ 预览关闭、列表 3 份、最近删除 1 条；删除两条后「清空已删除」第一次只显示确认、第二次清空（trash 文件变 []）；再删 1 条 → 刷新页面 → 最近删除仍在 → 展开并恢复；**主进程重启后**最近删除（1）仍保留、恢复后回到 #2；全程无页面错误。
- 正常画板实测数据未改：用户原有 4 份投稿（#1 小满、#2 手机创作者、#3 圣诞、#4 圣诞）保留；发布后重启到 1.61.3。

## 1.61.2 — 2026-12-24

### 参考图暂存区空态样式修复
- 修复尚未上传参考图时「暂存区」空行仍显示的问题：为参考图暂存区行增加 `[hidden]{display:none!important}`；无参考图/无已删除项时该行完全隐藏，上传后才出现缩略图区。
- 其余同 1.61.1：多张参考图、点击切换、删除到「已删除 · 可恢复」、单张/全部恢复、随草稿保存、桌面/手机同步。

## 1.61.1 — 2026-12-24

### 参考图暂存区：支持多张上传、删除与恢复（桌面 + 手机）
- 新增「参考图暂存区」：桌面「参考图」行下方、手机「参考图」行下方显示缩略图；最多暂存 **6 张**参考图（可连续上传多张）。点击缩略图可切换当前描摹参考（半透明叠加层同步切换）；每张缩略图右上角 **×** 或「删除（可恢复）/删除」按钮可将其从暂存区删除。
- 新增「已删除 · 可恢复」区：删除的参考图不会立即销毁，而是进入该区（最多保留 6 张）；点 **「恢复」** 即回到暂存区并自动设为当前描摹参考；支持全部删除后恢复；恢复时若暂存区已满（6 张）会提示先删除一张。
- 删除/恢复/当前选中项均**随草稿暂存**：刷新或重新打开后暂存区、已删除可恢复区与当前参考图保持原样；旧版单图草稿自动迁移为暂存区首张。
- 暂存区显示当前参考名、暂存数量与「可恢复 N 张」；无参考时叠加层隐藏，仅保留「已删除 · 可恢复」入口。参考图仍只作为描摹辅助，不进入作品、不进入手机提交。
- 草稿容量不足时自动降级：优先暂存画作与文字；参考图暂存区过大时提示并跳过参考图（不会导致整份草稿保存失败）。
- 实测（桌面 Electron + CDP）：连续上传 2 张（叠加层、缩略图、当前态正确）→切换参考→× 删除当前（自动切换到下一张，进入已删除区）→全部删除（叠加层隐藏、3 张待恢复）→刷新（暂存与已删除项均保留）→恢复（重新叠加）→再次删除并刷新→恢复成功；无页面错误。
- 实测（手机 Chrome 430×932，经公网口令页）：上传 2 张→点击缩略图切换→删除当前→全部删除→恢复→刷新后暂存/已删除项保留→恢复第二张；桌面/手机文案与数量一致；无错误。

## 1.61.0 — 2026-12-24

### 1）移除局域网扫码整块功能；手机共创只走公网 HTTPS（不依赖局域网设备）
- **桌面端移除**：局域网 / 公网切换 tab、局域网 QR 与「刷新二维码」、局域网自检（lanDiag）、「局域网一键修复」（防火墙 UAC）、「局域网扫不开？切公网 HTTPS」、防火墙与热点相关提示文案；只保留公网 HTTPS 分享入口（主按钮「开启公网分享 · 生成微信二维码」）。「重建链接与口令」会重开隧道，生成新 URL 与 6 位口令，可恢复失效隧道。
- **主进程移除**：`lanAddresses` / `primaryLanAddress` / `mobileUrlFor` / `mobileInfo` / LAN token 持久化与 `mobile-session.json`、`firewallRuleExists` / `allowFirewallRule` / `mobileLanDiagnose` / `mobileRepairLan`、IPC `mobile:info` / `mobile:refresh` / `mobile:allow-firewall` / `mobile:lan-diagnose` / `mobile:repair-lan`；删除 `allow-firewall.ps1` 与 preload 对应方法。
- **网络面收紧**：手机服务由 `0.0.0.0` 改为仅监听 `127.0.0.1:17891`，由公网 HTTPS 隧道（localhost.run 优先、Cloudflare 备用）转发；不再暴露到局域网、不再接受 LAN token。
- **移除轮询/等待**：删除 3.5 秒 `syncMobileSubmissions` 对账与窗口 focus 轮询、删除 1.1 秒 bridge 轮询；手机提交通过 IPC 推送，bridge 只在「送入 DSH」后做 4 次有限确认检查。
- **手机页**：去掉同一 Wi-Fi / 防火墙 / 热点 / 局域网实验文案；仅公网口令闸门；手机页仍可绘画、上传参考图、暂存、全屏、提交。
- 验证：`netstat` 17991 仅 `127.0.0.1`；DOM 中 `mobileModeLan / mobileModePublic / allowFirewallBtn / refreshMobile / switchPublicBtn / lanDiag` 全部不存在；应用内正文无「局域网 / 防火墙 / 同一 Wi-Fi / 热点」；公网重建后外部 web_fetch 页面 HTTP 200；config/verify/submit 接口实测：错误口令 401、正确口令 200、无口令提交 401、带口令提交 200、无效 token 403。

### 2）提示词优化增强：本地品类引擎（`prompt-craft.js`）
- **22 个品类**（可自动识别、也可手动指定）：手机壳；书签、冰箱贴、明信片/卡片、徽章/胸针、亚克力立牌、挂件/钥匙扣、贴纸/胶带、帆布袋/织物包袋、马克杯/保温杯、陶瓷碗/器皿、香薰/扩香石、毛绒玩偶/盲盒潮玩、拼图/装饰画/海报、手账本/笔记本、丝巾/织物、纸雕灯/小夜灯、团扇/折扇、非遗手作（剪纸/年画/刺绣等）、礼盒/伴手礼包装、台历/挂历、文创/其他周边。  
  （原需求里的 `<需要覆盖的文创品类清单>` 未随消息提供；以上为按常见文创品类整理的覆盖集，配置集中在 `prompt-craft.js` 的 `CATEGORIES`，便于按清单增补。）
- 每个品类独立配置：默认主题、风格、配色、构图与主体位置、材质与工艺质感、中英文文案位与字数限制、负面提示词、尺寸与比例说明、常见翻车点。
- **手机壳专项**：两种模式——**图案模式**（默认，只出图案：透明/纯白底，不画手机壳本体、手机、镜头、边框、阴影、文字）与**整壳效果图模式**（银色亮面壳身、只叠图案、不加奶油/米色底板、不遮挡宽幅三摄、不超出安全区 414×600 / 图案区 462×648 px）；两种模式都输出【手机壳套壳约束】。
- **四个目标生成器**：即梦（中文自然语序 + 独立反向词）、豆包（一段完整对话指令，避免句尾内嵌）、通义万相（分栏结构 + 独立反向词）、可灵（强调主体/材质/光影，文字交给后期）；各自输出不同格式与使用提示。
- **桌面第 2 步重做**：品类（自动识别/手动）、目标生成器、手机壳模式（图案/整壳）、固定 1200×1600（3:4）；「重新生成优化提示词」「一键复制提示词」「仅复制正向词」「仅复制负面词」；显示「为什么这样写」9 条简短说明；「下一步 · 生成概念成品」。
- **本地即时默认**：点击「下一步」→ 本地引擎约 0.1 秒出结果，不联网、不调用模型、不等待插件；旧的 DSH 提示词插件等待、即时初稿套娃、轮询/取消等 UI 与逻辑已移除（DSH 仅保留「送入人才匹配」用途）。修改想法后约 0.32 秒自动重新识别品类并生成（桌面）；手机页同样提供提示词生成/复制/说明。
- **手机端新增提示词助手**：手机页「想说的话」下方「✨ 生成 AI 绘图提示词」：品类/生成器/手机壳模式选择、生成、一键复制完整/正向/负面、折叠写作说明；与桌面共用 `prompt-craft.js`（经 `/mobile/prompt-craft.js` 加载）。
- 实测（桌面 Electron + CDP）：手机壳描述自动识别为「手机壳」并生成图案模式 1685 字提示词；逐项断言含「只出图案 / 不画手机壳 / 透明或纯白 / 414×600 / 462×648 / 宽幅三摄 / ≤6 字 / ≤14 字符 / 负面提示词 / 1200×1600 / 3:4」；切换豆包/通义/可灵输出格式差异正确；整壳模式含银色亮面/宽幅三摄/奶油面板负面词；书签自动识别并含竖长条/圆孔位/流苏/特种纸/≤8 字；手动改为丝巾/非遗手作分别输出 90×90 边饰、真丝与剪纸/年画/刺绣/刀口/针脚；复制按钮写入系统剪贴板成功（1536 字符）；可继续生成概念成品。
- 实测（手机端 Chrome 移动视口，经公网口令页）：提示词助手自动识别手机壳、书签并正确切换模式与生成器；一键复制成功；手动非遗输出正确；原有 900×1125 画布、21 色、4 类画笔、参考图、暂存、全屏仍正常。
- 回归：撤销 50 步（画 55 笔→撤销 50 次→第 51 次提示无可撤销）、画笔 21 色/4 类 7 笔、参考图上传、暂存刷新恢复、桌面最大化、手机全屏全部通过。

## 1.60.0 — 2026-12-23

### 画板大升级：更多颜色 / 分类画笔 / 参考图描摹 / 暂存 / 最大化全屏

#### 1）21 色油画感调色板 + 自定义取色
- 桌面与手机画板的颜色由 6 色扩展到 **21 色**：深紫、丁香紫、莓果、旧玫瑰粉、玫瑰粉、珊瑚橘、朱砂、奶油黄、月光金、金黄、赭石、焦糖棕、深棕、草绿、薄荷绿、松石青、天蓝、黛蓝、暖灰、炭黑、奶油白；保留旧 6 色，已有配色脚本兼容。
- 新增彩色取色器「自定义」，可选任意十六进制颜色；当前颜色高亮显示。

#### 2）iPad 式画笔分类：4 组 7 种画笔
- 新增共享画笔引擎 `desktop-canvas/brush-engine.js`（桌面 Electron 与手机页共用，手机经 `/mobile/brush-engine.js` 加载，CSP 同源）。
- 分类：**素描**（铅笔）、**着墨**（钢笔 / 马克笔）、**绘画**（水彩 / 油画）、**艺术效果**（蜡笔 / 喷枪）；橡皮沿用。每种画笔都有独立笔触：颗粒铅笔、实线钢笔、半透明马克笔、水彩晕染、厚涂双色油画笔触、粗颗粒蜡笔、柔边喷枪。笔刷大小范围提升到 2–50（手机 3–50）。
- 默认仍是利落的「钢笔」，旧的绘制/撤销/图壳适配流程保持兼容；撤销上限 50 步不变。

#### 3）上传贴图照着画（参考图描摹）
- 桌面与手机新增「上传贴图照着画」：选择本地图片后**以半透明参考层叠加在画布上方**（默认 35%，可调 10%–75%），可隐藏/显示、更换、移除。
- 参考图**只作描摹辅助**：位于独立 DOM 叠加层，不写入画布；提交、图壳适配、暂存恢复都不会把它当成用户画作（实测：提交 900×1125 草图中参考图所在区域仍是底色）。
- 上传图片自动压缩（桌面 ≤1400px / 手机 ≤1200px JPEG），控内存与本地草稿体积。
- 桌面端载入手机提交作品时会清除当前参考图，避免旧描摹图混到新画布。

#### 4）画板暂存（自动 + 手动）
- 桌面：`localStorage` 键 `magic.canvas.draft.v1`；自动暂存画布、提示词、标题/数量/预算、创作目的、颜色、笔刷类型与大小、参考图与透明度；落笔 / 撤销 / 清空 / 输入 / 换笔 / 换参考图后约 0.5 秒自动保存；切后台 / 关闭窗口前再存一次；顶栏新增「暂存」按钮可手动暂存并提示时间。
- 手机：键 `magic.mobile.draft.v1`；自动暂存画作、昵称、灵感、颜色/笔刷/参考图；通过口令门禁后自动恢复；提交成功即清除草稿；「再画一张」也清空草稿与参考图。
- 重新打开画板 / 刷新页面自动恢复草稿并提示时间；手机在公网模式下恢复发生在口令验证通过之后，不会在门禁前泄露草稿。
- 草稿为**本机浏览器本地存储**，不跨设备同步；存储不足时有明确失败提示（参考图过大时自动降级为仅暂存画作）。

#### 5）画板最大化 & 手机全屏绘画
- 桌面：顶栏「⛶ 最大化画板」进入专注模式——隐藏页头、步骤、右侧栏和画布下方输入区，只保留画布 + 画笔工具；画布按窗口可视区域自动适配放大（实测 1500 宽窗口下画布由约 900px 放大到 1038×646，占满可用区域）；Esc 或「↩ 还原画板」退出；切换步骤自动退出。
- 手机：**画布由 900×560 加大到 900×1125（4:5 竖版）**，普通页面里画布显示约 380×475（旧约 350×218），并新增「⛶ 全屏画」：隐藏品牌头、说明、表单与页脚，画布宽 412×515（430×932 视口），底部有「✓ 收起画板 · 去写灵感 / 提交」；工具行保持可滚动，退出全屏自动滚回填写区。
- 手机提交继续保持同一接口；桌面端按 contain 兼容旧 16:10 与新 4:5 提交；图壳适配自动裁边。

#### 实测
- 桌面（隔离 Electron + CDP）：21 个色块、4 个分类、7 种画笔按钮；实际操作水彩、油画、蜡笔、马克笔落笔并截图；上传参考图成功叠加（35%）；手动/自动暂存并刷新恢复画作、提示词与参考图；最大化 1038×646、Esc 恢复 100%。
- 手机（Chrome 430×932 移动视口）：900×1125 画布 380×475；21 色与 4 类 7 笔；水彩/油画/铅笔落笔；上传参考图 35%；自动暂存；提交 900×1125 成功且参考图不入画；提交后草稿清除；全屏画布 412×515、收起正常。
- 每日核查继续通过（新增画笔引擎与画板功能回检）。

## 1.59.2 — 2026-12-23

### 画板撤销步数上限：8 步 → 50 步（桌面 + 手机）
- 桌面画板（`desktop-canvas/renderer.js`）与手机创作页（`desktop-canvas/mobile.html`）的撤销历史快照上限由 `slice(-8)` 提升为 `UNDO_LIMIT = 50`，可连续撤销最多 50 步（每落笔 / 擦除 / 清空各占 1 步）。
- 修复：桌面端载入手机提交作品时清空旧撤销历史，避免撤销跳回本机上一张旧画布。
- 实测：桌面与手机各绘制 55 笔 → 点击撤销 50 次均提示「已撤销上一笔」→ 画布数据与第 5 笔时逐字节一致 → 第 51 次提示「没有可撤销的笔迹」；桌面此前 8 步上限已确认解除。
- 未新增重做（redo）按钮；撤销后重画仍沿用「撤销即丢弃分支」的现有语义。每张快照为 900×560 PNG，50 张内存占用可控。

## 1.59.1 — 2026-12-23

### 图壳适配：只叠加图案，保留手机本身的银色壳身
- 移除奶油色印刷面板 / 纸纹 / 面板阴影；模板改为**银色亮面壳背** + 宽幅三摄 + 侧视图 + 倒影。
- 图壳适配只叠加用户原画（自动裁边、去白底、等比 contain 居中）；默认最大 380×440，弹层内可 55%–145% 缩放、拖动、单色换色。
- 模板 `case-templates/iphone-17-pro-max-mirror` 同步更新：`template.json`（printArea/safeArea/cameraZone 坐标不变，默认叠图尺寸与说明更新）、`template-base/blank/guide`、`demo-direct`、`README`、`apply_template.py`。
- 晚安水母成品重出：银色壳身 + 图案（105%，399×457 px，保留原画原色）；邮件与交付包已更新。
- 实测：画板中从手机提交 #1 套壳导出 1200×1600 银底成品；模板直接贴图 demo 检查通过。

### 微信扫码修复：公网 + 局域网双通道
- **公网**：Cloudflare Quick Tunnel 当前返回 **429（限流）** 导致无法开启；新增 **localhost.run SSH 备用隧道**（使用 Windows 自带 OpenSSH，无需账号），开启公网时优先 localhost.run，失败自动切 Cloudflare；两条都失败时展示合并错误。
- 公网手机页内联访问配置（`window.__MAGIC_ACCESS__`），省去门禁前额外一次 config 往返；入口直接显示口令门禁，避免编辑页闪现。
- 公网实测：隧道 URL HTTP 200（外部 web_fetch 也成功，非仅本机）；微信 UA 打开 → 口令门禁 → 正确口令进入创作页；错误口令 / 无口令提交被 401 拦截（--public-test）；免费隧道首屏约 10–25 秒，界面已加耐心提示与防重复刷新说明。
- **局域网**：手机 token 持久化——重启画板沿用现有 token，旧局域网二维码不再因重启立刻失效；点「刷新二维码」才换新 token。
- 新增「局域网自检」：检测本机 LAN 服务、当前 IP 与 Windows 防火墙规则；「局域网一键修复」在规则缺失时自动触发一次 UAC 放行 17891 并复测；规则已存在时不再弹 UAC。当前机器实测：本机服务 ✓、防火墙已放行 ✓（规则「Magic 桌面画板手机共创」LPort 17891）。
- 若本机服务与防火墙均正常但微信仍扫不开（多为 Wi-Fi 设备隔离或微信限制 HTTP 私网地址），界面明确提示并提供 **「局域网扫不开？切公网 HTTPS」** 一键切换到可用公网隧道；另保留手机热点指引。
- 自动修复：手机提交列表增加 3.5 秒对账 + 窗口聚焦对账，补上偶发丢失的实时 IPC 刷新；手机提交持久化同时写 `.bak`，主文件缺失时自动从备份恢复。

### 需求直达：制作者入驻新增邮箱、参考报价、打样建议
- 入驻表单在基础 3 项外新增：**④ 回邮邮箱 \***（格式校验）、**⑤ 参考报价 \***（如 ¥69 起 / 件，按图案评估；可填面议）、**⑥ 打样建议 \***（如先做 1 件 UV 打样，3–5 天，打样费可抵大货）。
- 保存到 `data.directCreators`；制作者卡片展示回邮邮箱（mailto 链接）、参考报价、打样建议；旧版已保存的制作者缺字段时仍兼容，显示「待补充」。
- 标题 / 按钮 / 页面说明更新为「基础 3 项 + 合作 3 项」。
- 实测（React 隔离页）：7 个输入/文本域齐全；错误邮箱提示；正确邮箱 / 报价 / 打样保存成功，卡片展示 mailto、报价与打样建议。

## 1.59.0 — 2026-12-23

### 公网分享模式（任意网络扫码）+ 安全护栏
- 桌面画板多人共创卡片新增「局域网」/「公网分享 · 任意网络」切换（默认关闭，需手动开启）：通过本机 HTTPS 公网隧道生成临时地址，手机在 4G/5G 或任意 Wi-Fi 用微信扫一扫即可打开画板；提交仍同步回电脑，按提交时间升序保存和展示。
- 自动选择可用通道：优先 localhost.run SSH 备用隧道（使用 Windows 自带 OpenSSH，无需账号），Cloudflare Quick Tunnel 作为备选；也可放置 `canvas-desktop/bin/cloudflared.exe`。建立成功显示当前通道，约 8–30 秒。
- 安全护栏：独立随机公网 token；6 位访问口令（timing-safe 比较，手机页先过口令闸门）；口令错误 5 分钟最多 6 次；每个 IP 每分钟最多 8 次提交；每次分享最多 30 份；30 分钟自动到期；关闭 / 更换链接 / 退出应用自动关闭隧道并让二维码与口令失效；公网 URL 与口令不写入磁盘；仅暴露手机创作页，不暴露 DSH 桥接 17890；移除跨域 ACAO；CSP、nosniff、no-referrer、DENY framing；请求体上限。
- 新增「换链接与口令」按钮，旧二维码和旧口令立即失效；公网取消后自动回局域网。
- 实测（自动通道 localhost.run）：公网页面 HTTP 200 且含口令闸门；公网 config 返回 pinRequired:true；错误口令 401、无口令提交 401；正确口令验证 200；带口令提交 200（order 1，总数 1）；停止后隧道进程结束。Cloudflare 通道因当前网络下载/连接限流未作为本次主通道，代码保留并自动回退。
- 注意：第三方隧道（Cloudflare / localhost.run）会转发 HTTPS 流量，不适合传输高度敏感信息；公网通道受第三方服务可用性影响；若两种通道均不可用请检查网络或先用局域网。

## 1.58.0 — 2026-12-23

### 提示词优化提速：即时初稿 + 插件后台精修，不再干等
- 提速流程：点击「调用提示词插件优化」后，先发送真实提示词插件请求，同时立即用中性「本地开放扩写」生成 **即时初稿** 并进入第 3 步生成概念成品（来源明确标注「即时初稿 · 本地开放扩写（DSH 提示词插件精修中…）」）。插件返回后自动替换为插件版提示词、来源标注「DSH 提示词增强插件 · ruleSet · 用时 N 秒」并重新生成最终成品。
- 安全策略：若插件返回前用户已点击确认成品或已送入匹配，不自动覆盖当前成品；提示可返回修改提示词后重试。插件精修失败时保留即时初稿并标注失败，不误报不可用；可点「取消插件精修（保留即时初稿）」停止等待。
- 真实提速点：DSH 桥接调用 /api/prompt-enhance 时改为携带当前活动会话 sessionId（取自 uiWorkspace.activeSessionId/currentSessionId，之前是空字符串），让提示词插件跟随当前会话模型/设置，而不是固定走默认路由。
- 提速建议写入界面：DSH「设置 → 提示词增强」打开「用哪个模型改写」固定一个响应更快的模型，或切换当前会话模型；提示词增强是一次真实模型调用，模型响应速度是主因。
- 实测（无头模拟延迟 ack=2.6 秒）：点击后约 1.4 秒即显示第 3 步即时初稿与成品，并出现取消按钮；插件 ack 后自动变为「DSH 提示词增强插件 · fast-test · 用时 3 秒」、成品重新生成、取消按钮隐藏；无报错。
- 每日核查继续通过；版本、截图与 tarball 同步更新。

## 1.57.0 — 2026-12-23

### 微信扫一扫共创 + 每日提交前核查
- **微信扫描**：桌面画板共创卡片改为「多人共创 · 微信扫码」，QR 旁加「微信扫一扫」标识；手机页显示微信环境识别（微信内 / 建议用微信打开），并加入触摸事件回退（无 PointerEvent 的旧版微信内核也能绘画）。扫码流程仍是同一本地二维码，用微信「扫一扫」打开即可；若微信提示外部链接，选择「继续访问」，或复制链接发到微信文件传输助手后用微信打开。
- **每日核查**：新增 `scripts/daily-check.mjs` 与 npm 脚本 `daily:check` / `verify`；核查项覆盖：package/manifest、必须文件、JS 与手机页内联脚本语法、JSON、版本一致性（CHANGELOG/README/PUBLISHING/docs/目录 YAML/SHA256SUMS）、手机共创端口/QR/防火墙/微信文案回检、插件桥接与三项入驻回检、README 截图存在、敏感信息扫描、临时目录隔离等；全部通过才适合提交 GitHub。
- GitHub Actions `validate.yml` 增加每日核查步骤：每次 push / PR 自动再跑一遍；本地每天完成工作后执行 `npm run daily:check`（可加 `-- --report ../release/daily-check-report.md` 存档），通过后再提交 GitHub。
- 新增 PUBLISHING.md「每日提交前核查」流程；今日已完成一次核查并存档报告。

## 1.56.1 — 2026-12-23

### 校核并修复「二维码用不了」
- 校核结果：二维码内容本身正确（从桌面截图用 jsQR 解码得到 http://172.17.114.130:17891/m/<token>）；手机服务绑定 0.0.0.0:17891，本机通过局域网 IP 访问 /api/mobile/ping 返回 ok；排除生成/绑定问题。打不开更可能是 Windows 防火墙未放行 TCP 17891，或校园/访客 Wi-Fi 的设备隔离（AP isolation）。
- 可用性改进：
  - 二维码从 124px 放大到 140px，并新增「放大二维码」弹窗（约 340px 大图 + 完整链接，点击二维码也可放大）；保留复制链接。
  - 新增「允许手机访问（防火墙）」按钮：触发 Windows UAC，提权添加 TCP 17891 入站规则「Magic 桌面画板手机共创」；取消/失败有明确提示。
  - 新增连接排查说明：① 手机与电脑同一 Wi-Fi ② 允许防火墙 ③ 若 Wi-Fi 隔离设备，用手机热点让电脑连接后点「刷新二维码」。
  - 手机页与桌面卡片更适配窄屏；Escape 优先关闭二维码/作品预览弹层，不再直接退出应用。
- 边界：防火墙规则需要你在 UAC 弹窗点「是」；设备隔离的网络下需手机热点（或同一路由器的访客隔离关闭）。防火墙脚本非管理员执行会返回「拒绝访问」，提权后生效。
- 实测：jsQR 从截图解码 QR 成功；LAN 地址 /api/mobile/ping 正常；放大 QR 面板 --smoke 渲染正常；测试提交已清空，应用已重新打开。

## 1.56.0 — 2026-12-23

### 1）桌面画板多人共创：二维码 → 手机创作 → 按提交时间同步排序
- 桌面画板右侧新增「多人共创 · 手机扫码」卡片：显示由本机局域网地址生成的二维码、可复制的手机创作链接、份数徽标、「刷新二维码」与「按提交时间排序 · 最早在前」说明。
- 新增本机手机创作服务（0.0.0.0:17891，独立于 DSH 桥接端口；当前 token 随二维码生成，刷新后旧二维码失效）：手机打开 `/m/<token>`，在 Magic 品牌手机页上用手指绘画（6 色、笔刷、橡皮、撤销、清空），填昵称与灵感后提交；服务端以提交时间生成 `submittedAt` 与序号，排序保存到 `.userdata/mobile-submissions.json`（最多保留 60 份）。
- 电脑端通过 Electron IPC 实时接收提交 → 列表按提交时间升序展示 `#序号 · 昵称 · 时间 · 提示词 · 缩略图`；点击条目打开大图预览，可「载入到我的画板」继续编辑（替换当前画布与提示词）。
- 二维码生成使用 qrcode 依赖；手机页与 Logo 均为本机服务，无外网依赖。手机与电脑需连接同一 Wi-Fi；如打不开请允许 Electron 通过 Windows 防火墙。
- 实测：手机页 HTTP 200（含 canvas）；连续两份提交分别返回 order 1 / 2；`.userdata/mobile-submissions.json` 按时间保存 [小满, 阿泽]；桌面列表实时出现 2 份且按时间排序；手机页在 526px 视口截图正常。

### 2）需求直达：制作者入驻只需三项信息（闭环实验）
- 需求直达页右上角新增「制作者入驻 · 只需 3 项」：① 制作者昵称 + 头像（可上传图片自动压缩为 280px；未上传时用昵称首字头像）② 产品方向 ③ 店铺链接。
- 店铺链接当前只接受小红书店铺 / 主页链接（xiaohongshu.com / xhslink.com；自动补 https://）；其他域名会被明确拦截并提示「当前闭环实验仅支持小红书店铺链接（xiaohongshu.com / xhslink.com）；后续将开放经官方实名认证的其他平台店铺」。不再要求邮箱 / 起订量 / 产能等大量字段。
- 新制作者保存到本机 data.directCreators（localStorage），展示为新的创作者卡片：头像、昵称、产品方向、访问小红书店铺链接、移除；原 Magic / JiEDOU 卡片与公开需求页保留。页面说明更新为「三项信息 + 小红书店铺实验」。
- 验证：client.js 语法检查通过；三项字段入驻弹窗、小红书域名校验、data.directCreators 持久化与自定义卡片渲染等代码路径已逐项检查。隔离页 UI 脚本因本次无头 Chrome 环境挂起，未完成交互实测；DSH 重载后需人工点一次确认。

## 1.55.1 — 2026-12-22

### 修复提示词插件已返回结果却被误报「暂不可用」
- 根因：桌面端 optimize() 只同步等待 45 秒；插件模型（或后台桥接唤醒）超过 45 秒才返回时，桌面端已显示「提示词增强插件暂不可用」。实际桌面桥接 /health 的 lastAck 显示 ok:true 且带完整优化后提示词，说明 DSH 已成功调用提示词插件。
- 修复：优化请求发出后登记 enhancePending（请求 ID）；bridge poll 一旦看到匹配的 lastAck（无论多晚）就自动调用 applyEnhanceAck 应用模型返回的提示词、进入第 3 步并生成最终成品；不再 45 秒硬超时判失败。18 秒后若仍在等待只更新为「仍在等待…」提示，不标记不可用。修改提示词或使用备用扩写会清除 pending；重试会替换旧请求。
- 验证：无头测试模拟增强请求 2.2 秒后延迟 ack：step3 出现、来源显示「DSH 提示词增强插件 · late-test」、最终成品生成、无「暂不可用」；实际用户会话 lastAck 中为 ok:true 且返回完整中文优化提示词。
- 未改变 DSH 提示词增强逻辑、SSE 桥接、Magic 品牌、个人创作、团队规模等。

## 1.55.0 — 2026-12-22

### 画板只保留在独立桌面小窗，不再显示于人才匹配插件
- 人才匹配插件的标签栏移除「桌面画板」；默认仍进入项目导览，项目/需求池/工作区/人才库/组织架构/人才匹配/需求直达保持不变。
- 插件内仅保留**不可见的后台桥接引擎**（原画板的 SSE / 轮询桥接与 applyCanvasIntake）：打开过「组织人才匹配」面板后，桌面画板仍能调用 dsh-prompt-rewriter 完成提示词增强，并送入需求池/工作区匹配立项开工。画板界面只显示在独立桌面小窗。
- 桌面画板的引导文案同步更新：不再提示「切到 DSH 的画板标签页」，改为「在 DSH 左侧打开过『组织人才匹配』面板即可，可保持后台运行」；提示 DSH 需 1.54.0+ 的 SSE 桥接。
- 原有的桌面画板功能（Magic Logo、个人创作模式、动态团队人数、成品确认、离线语音）全部保留在桌面小窗。
- 验证：client.js 语法检查通过，标签数组已无 canvas 项，桥接与 applyCanvasIntake 代码保留；桌面端文案与语法检查通过。

## 1.54.0 — 2026-12-22

### 修复「提示词增强插件暂不可用」：桥接改用 SSE 实时推送
- 根因：桌面桥接此前依赖 DSH 渲染层的 setInterval 轮询；当桌面画板在前台、DSH 被遮到后台或最小化时，Chromium 对后台计时器节流（甚至压到分钟级），桌面端优化请求等待 45 秒超时后显示「提示词增强插件暂不可用」。DSH 打开且在前台时同一请求能正常处理。
- 桌面桥接新增 Server-Sent Events：GET http://127.0.0.1:17890/events，保留 /pending /ack /health；队列变化（新增强请求、新 intake、ack）即时推送 event: queue；25 秒心跳；/health 增加 listeners 数量。
- DSH 画板桥接：同时打开 EventSource 监听 /events，收到事件立即拉取并处理；保留 1.6 秒轮询作为兜底；新增 window focus / visibilitychange 立即唤醒；仍支持 enhance 与 intake 两类队列项。
- 效果：只要打开过「组织人才匹配」面板，即使 DSH 窗口在桌面画板后面或被最小化，提示词插件请求与送入匹配也能即时送达；首次使用仍需在 DSH 打开一次该面板。
- 验证：SSE 端点返回 text/event-stream、立即推送 event: queue，/health listeners 由 0→1；桌面桥接与画板语法检查通过。实际提示词增强调用仍需 DSH 重载新 client 后做一次实机验证。
- 其它保留：Magic 品牌 Logo（1.53.0）、动态 4–8 人团队（1.52.0）、个人创作模式（1.51.0）。

## 1.53.1 — 2026-12-22

### 修复桌面画板语音仍提示 E_ACCESSDENIED / 找不到识别器
- 根因：失败实例是从 DSH 自动化环境内启动的 Electron 进程，Windows SAPI 语音引擎在该受限运行环境里被拒绝访问（E_ACCESSDENIED）；从桌面快捷方式经 Explorer 正常启动时，Windows 本地语音助手可正常进入就绪状态（实测 ready · MS-2052-80-DESK · zh-CN）。
- 处理：通过桌面「桌面画板」快捷方式由 Explorer 正常重新启动画板；语音助手改为在受限环境下明确提示「请从桌面快捷方式重新打开画板」，避免误导用户去改麦克风/语言设置。
- 验证：Explorer 启动的独立探测进程运行 voice-listener.ps1 输出 ready（Windows 本地语音识别 · MS-2052-80-DESK · zh-CN）并保持监听；重新通过桌面快捷方式打开画板，桥接健康。
- 语音识别仍为 Windows 本地离线 SAPI；如仍失败会区分麦克风权限 / 引擎不可用 / 受限环境。
- 另外：1.53.0 的 Magic 品牌 Logo 保留；1.52.0 动态团队人数与 1.51.0 个人创作模式保留。

## 1.53.0 — 2026-12-22

### Magic 品牌 Logo · 以 Magic 为本体的桌面画板
- 以 Magic 的肖像（在暖灯书房阅读的侧影）为 Logo 本体，设计「Magic 肖像印章」：白色圆章 + 蓝色双环 + 琥珀色手绘弧线 + 蓝色四芒星 + 右下角蓝色 M 徽章；同时生成横版品牌字标与圆角方形 App 图标。
- 桌面画板更新：窗口图标 / 桌面快捷方式图标替换为新 Logo；自绘标题栏左侧改为 Magic Logo +「Magic 桌面画板」+「CREATION BOARD · BY MAGIC」；页面 kicker 改为「MAGIC'S CREATION BOARD」，标题改为「Magic 桌面画板」，副标题改为「Magic 的创作空间」；窗口标题改为「Magic 桌面画板 · Creation Board」。
- DSH 内「桌面画板」标签页同步：页头左侧加入内嵌的 Magic Logo（160px PNG data URI），kicker / 标题改为 Magic 品牌；白蓝主题下配蓝色投影。
- 品牌资产：canvas-desktop/logo-mark.png（512 圆形印章）、logo-mark-160.png（内嵌小图）、logo-wordmark.png（1320×360 横版字标）、icon.png（512 圆角方形 App 图标）；同步到 org-talent/desktop-canvas 与 docs/brand。
- 提示词优化、画板绘制、成品确认、动态团队人数与个人创作模式等逻辑不变；Logo 仅用于界面品牌，不参与概念作品生成，也不改写用户画板内容。
- 验证：桌面 --smoke 通过（新 Logo 正常显示于标题栏与窗口图标，流程与桥接正常）；截图已更新为 docs/screenshots/canvas-desktop.png。

## 1.52.0 — 2026-12-22

### 按作品复杂度匹配团队人数，不再默认 8 人
- 新增 canvasTeamSize(text, mode)：依据作品类型与复杂度估算团队规模（4–8 人）。手机壳 / 书签 / 卡片 / 单件小物等简单作品默认 **4 人**；多件套 / 系列 +1；需要结构、量产、供应链或包装开发的 +1；APP / 软件 / 智能硬件 / 电子 / 游戏 / AI 等复杂项目 +3；长需求（>180 / >360 字）各 +1；跨 3 个及以上品类 +1；封顶 8 人。
- 画板送入人才匹配时，工作计划的 team size 使用估算值（此前固定为 8）；若出现技能缺口，团队最多只再扩容 1 人（原可扩到 8 人），不会把简单手机壳又凑回 8 人。
- 画板步骤 4 的团队标签从「默认 8 人团队」改为「按复杂度匹配 · 预计 N 人团队」；桌面版与 DSH 画板同步；页面说明补充「手机壳这类简单作品不会硬凑 8 人」。
- 需求池、创意团队技能、自动培养数字员工、立项、预审、任务生成与开工流程保持不变；实际团队人数以匹配结果为准。
- 验证：隔离测试「月潮鲸歌 · 简单手机壳」个人创作 intake → 自动创建项目并开工，团队 **4 人**（林小满、叶知秋、沈亦、江屿），需求池/工作区正常，ack ok=true。复杂项目仍可按复杂度提升到 5–8 人。
- 说明：已存在的旧项目「月潮鲸歌」为 1.52.0 之前创建，仍保留当时 8 人团队记录；新送入的项目才会按复杂度精简。

## 1.51.0 — 2026-12-22

### 个人创作模式：不要求生产指标，让自己开心与表达优先
- 桌面画板与 DSH 画板标签页新增「创作目的」切换：**个人创作 · 灵感实现（默认）** / 小批量生产。
- 个人创作模式下隐藏并可舍弃数量（件）、预算（元/件）、交期、品类等生产指标；标题也可留空。提示词不再预置示例，不要求起订量、预算或打样周期。
- 小批量生产模式保留数量 / 预算 / 交期字段，用于匹配量产团队与工序（兼容旧流程）。
- 送入人才匹配时携带 mode=personal：跳过「品类 / 数量 / 预算 / 交期」审核与接单适配 80 分门槛；只检查创意方向、创作底稿/参考图与交付物。需求池 / 当前需求 / 团队匹配 / 立项 / 自动开工仍照常执行，只按创意团队技能（文创设计、视觉设计、需求分析、项目管理、商品企划）匹配，不再强制供应链对接。
- 项目页显示「个人创作 · 灵感实现 · 不要求数量 / 预算 / 交期等生产指标」，不再展示手作需求参数表单；参考区文案改为创作底稿 / 参考图。旧批量项目保持原有表单与审核逻辑不变。
- 桌面桥接队列保留 mode 字段（personal 时 quantity=0, budget=0）；两端的步骤 3 / 4 摘要、参数卡与提示语均按模式切换。
- 验证：桌面 Electron --smoke 通过（个人创作默认、成品确认、桥接发送）；隔离无头测试个人模式 intake：自动创建「月潮鲸歌 · 个人创作测试」项目、审核通过并直接开工、进入工作区、ack ok=true，且未出现开前接单适配拦截。
- 新增个人创作模式截图 canvas-personal.png；月潮鲸歌设计说明同步说明「个人创作为主，不再把 500 件/¥79 当门槛」。

## 1.50.2 — 2026-12-22

### 修复桌面画板语音不可用（network）
- 根因：此前使用 Chromium Web Speech API（SpeechRecognition），Electron 桌面小窗没有 Google 语音服务凭据，返回 network；DSH 内嵌环境同样不可用。
- 新方案：桌面小窗改用 **Windows 本地离线语音识别**（System.Speech / SAPI，dictation grammar，zh-CN 识别器 MS-2052-80-DESK）。无需联网，不依赖 Google 语音。
- 新增 voice-listener.ps1：Electron 主进程通过 IPC 启动/停止 PowerShell 语音助手；实时传回 ready / speech / partial / final / rejected / error 事件；识别结果自动追加到提示词输入框；支持连续说多句与停止语音。
- 语音按钮：启动时显示「正在启动…」；就绪后显示「已就绪 · Windows 本地离线语音识别…」；听音显示 partial；转写后自动填入并保留可编辑；失败时给出明确原因（麦克风权限/语音包/引擎）并保留 Win+H 系统听写回退。
- 若本地识别引擎不可用，脚本先尝试指定 zh-CN Recognizer，再回退默认引擎；仍失败则报告可操作的中文错误信息，不再只报 network。
- 其他：桌面应用 userData 固定为 canvas-desktop/.userdata，避免队列写到临时目录导致残留测试数据；冒烟测试后清空队列。
- 验证：Windows PowerShell 直接运行 voice-listener.ps1 进入就绪监听（MS-2052-80-DESK · zh-CN，无需联网）；Electron --smoke 的四步流程、桥接、缩放、成品确认通过。注意：自动化沙箱内启动 Electron 时 SAPI 被拒绝访问（E_ACCESSDENIED），普通桌面快捷方式启动（非沙箱）已验证助手就绪；真实麦克风说话识别尚未由自动化实测。

## 1.50.1 — 2026-12-22

### 提示词改为真正调用提示词插件，取消固定案例 / 模板限制，增加创作随机性
- **DSH 画板标签页**：继续直接调用 dsh-prompt-rewriter /api/prompt-enhance；失败时不再自动用内置规则覆盖原稿，改为明确提示重试；另提供明确标注的「备用：本地开放扩写」按钮。
- **独立桌面小窗**：此前只调用本地六要素模板（已确认这是固定模板，不是提示词插件）；现改为通过本机桥接把草稿发给 DSH 的桌面画板标签页，由它调用真实 dsh-prompt-rewriter；返回的模型提示词直接作为优化结果，不追加任何固定案例 / 风格 / 约束。若 DSH 未加载 1.50.1 或人才匹配面板未打开，会提示超时/不可用，不再静默套用模板。另保留明确标注的本地备用扩写。
- 本地备用扩写重写为中性开放扩写：只邀请围绕原想法自由创作、保持开放随机，不再写死「目标/输入/约束/输出/验收」、不指定耳机包/飞鸟/紫色等案例词，也不追加固定输出格式。
- 画板默认内容去案例化：标题、数量、预算默认留空（发送时为空则默认 300 件 / ¥180）；提示词输入框与步骤一不再预置飞鸟耳机包案例；示例按钮仅作为可清空的可选草稿。
- **创作随机性与多样性**：概念作品生成器的随机种子混入时间与随机数（同一提示词每次也会得到不同构图）；扩展 5 套随机配色（蓝 / 暖橙 / 绿 / 珊瑚 / 紫），命中品类时也有 50% 概率随机切换；额外加入随机弧线、圆环、色块，避免千篇一律。
- 桥接 ack 现可携带文本结果（kind=enhance、text、ruleSet）；DSH 轮询器会区分 enhance 与 intake 请求，分别调用提示词插件或执行人才匹配开工。
- 验证：桌面 --smoke 通过（备用开放扩写 + 随机成品 + 未确认拦截 + 确认 + 发送 pending=1）；插件 client.js / 桌面 main.js、renderer.js 语法检查通过。

## 1.50.0 — 2026-12-22

### 白色 + 蓝色浅色主题 + 自动加粗重点
- 桌面画板小窗全面改为白色 / 蓝色浅色主题：白底、浅蓝渐变、蓝色强调、深蓝文字；窗口标题栏、四步向导、按钮、卡片、输入框、进度、桥接状态、最终成品区全部改为浅色配套（不再使用深色背景）。
- DSH 内「桌面画板」标签页同步改为白蓝浅色主题（通过 .ot-canvas-page 作用域覆盖变量与组件，不影响其他标签页）：浅蓝渐变底、白色卡片、蓝色激活步骤与主按钮、深蓝标题/正文。
- **自动加粗重点**：提示词预览新增「自动加粗重点：开/关」开关；开启时自动加粗「目标 / 输入 / 约束 / 输出 / 验收」等分段标题、需求关键词（飞鸟、耳机包、紫色棉麻、刺绣、小嘴巴、大圆扣、滴胶亚克力、挂件、卡片、标签卡、全包、抽象、参考图等）与数量 / 预算 / 交期数字，蓝色加粗 + 浅蓝高亮底纹。桌面小窗的「最终成品确认」与「送入 DSH」摘要同样生效；关闭则恢复普通字重。
- 全局排版加粗：标题 800、卡片标题/步骤名/按钮 700、输入提示词 600，重点信息更清晰。
- 测试：Electron --smoke 通过（缩放 150%、自动成品、未确认拦截、确认后发送 pending=1）；新截图 canvas-desktop.png 为浅色主题实拍。

## 1.49.1 — 2026-12-22

### 修复桌面快捷方式打不开画板
- 根因：launch.vbs 最初按 ASCII 写入，中文路径被替换成 D:\??????\canvas-desktop；且仅依赖 VBScript 清空 ELECTRON_RUN_AS_NODE 在当前桌面环境不可靠，wscript 静默退出，没有窗口也没有日志。
- 修复：新增 launch.cmd，使用批处理的 %~dp0 相对路径（不受中文路径影响），先 set ELECTRON_RUN_AS_NODE= 再以 --no-sandbox --disable-gpu 启动 runtime/electron.exe。
- launch.vbs 改为 UTF-16 LE，仅负责用隐藏 cmd 窗口调用 launch.cmd；桌面快捷方式仍指向 launch.vbs。
- 实测：通过桌面「桌面画板.lnk」启动成功（进程窗口标题「桌面画板 · Creation Board」；127.0.0.1:17890 /health 返回 ok）。

## 1.49.0 — 2026-12-22

### 独立桌面小窗 + DSH 桥接
- 新增独立 Electron 桌面小窗 **canvas-desktop**（桌面快捷方式「桌面画板」）：无边框自绘标题栏，可拖动、始终置顶、最小化/关闭、记住窗口位置与大小。
- 桌面版保留四步向导（画板与指令 → 提示词优化 → 成品确认 → 送入匹配并开工）、50%–200% 画布缩放、语音按钮 / Win+H 回退、最终成品展示与用户确认闸门、可下载 PNG。
- 桌面版提示词优化使用与 DSH 插件一致的本地六要素规则（独立小窗无法读取需要登录态的 DSH 提示词路由，界面明确说明；DSH 内画板仍直接调用 dsh-prompt-rewriter /api/prompt-enhance）。
- 桌面版概念作品同样为本机程序化生成（画板笔迹 + 提示词 / 仅提示词），不读取需求直达创作者产品图。
- **DSH 桥接**：桌面小窗本地 HTTP 队列（127.0.0.1:17890，仅本机可访问）：POST /pending、/ack、/health。DSH 的「桌面画板」标签页在 HTTP 页面中每 1.6s 轮询队列，读到请求后自动执行：需求池 + 当前需求 → 技能构建 → 全员匹配/自动培养 → 立项 → 预检通过即开工 → 回 ack。桌面端显示等待/DSH 已接收状态。
- org-talent 画板发送逻辑重构为 applyCanvasIntake(intake)（UI 一键与桌面桥接共用同一管线，均要求画板端已确认成品）；组件卸载安全、无桥接时静默。
- 新增桌面启动脚本 launch.vbs 与桌面快捷方式；Electron 运行时位于 D:本机电脑查询canvas-desktopuntime（不随 npm 包分发），源码同步在 org-talent/desktop-canvas。
- 实测：Electron --smoke 通过（150% 缩放、自动跳到第 3 步生成成品、未确认拦截、确认后第 4 步发送成功、队列 pending=1）；模拟 DSH 桥接轮询 ack ok=true 并创建项目；桌面快捷方式已创建。

## 1.48.1 — 2026-12-22

### 画板缩放、自动步骤向导、最终成品确认
- **画布缩放**：新增 − / 百分比 / + / 适应窗口；50%–200% 缩放（100% 基准 900px → 150% 为 1350px），放大后可在滚动视口内画细节；指针坐标按缩放后的实际尺寸换算，落笔不偏移。
- **四步向导自动跳转**：步骤条 01 画板与指令 → 02 提示词优化 → 03 成品确认 → 04 送入匹配并开工，已完成步骤打勾；点击「下一步 · 优化提示词」后优化完成 → 自动生成最终成品并跳到第 3 步；确认成品 → 自动到第 4 步；送入成功 → 自动进入工作区。
- **最终成品展示与用户确认闸门**：第 3 步大图展示最终成品、标题 / 数量 / 预算 / 优化来源 / 创作依据、可展开优化提示词、重新生成 / 仅提示词重新生成 / 下载 PNG；必须点击「确认这张成品 · 进入下一步」才能到第 4 步。未确认时点击步骤条第 4 步会被拦截并提示先确认；发送函数本身也要求 canvasConfirmed && canvasArtwork。
- **界面优化**：步骤条 + 右侧「创作进度」摘要栏（步骤勾选、成品缩略图、标题、画板/提示词/成品/确认状态、提示消息与边界说明）；步骤 4 展示已确认成品、参数摘要与最终「确认无误 · 送入人才匹配并开工」。
- 修改提示词、重新生成或更改标题/数量/预算会清除确认状态，必须重新确认；画板保留在步骤 1 的 DOM 中，切换步骤不丢笔迹。
- 实测：缩放 100%→150%，stage 900→1350px；优化完成后自动跳第 3 步并出现 finalArt 与确认按钮；未确认点第 4 步被拦截（提示先确认）；确认后到第 4 步；发送后进入工作区、新建项目。

## 1.48.0 — 2026-12-22

### 桌面画板：画板 / 语音 / 文案 → 提示词增强 → 概念作品 → 人才匹配 → 一键开工
- 新增「桌面画板」标签页（组织人才匹配内）：Canvas 画笔（6 色、笔刷大小、橡皮、撤销、清空、支持指针/触控笔），并显示使用边界——只用自己的笔迹与提示词，不读取需求直达创作者的产品图。
- 语音指令：浏览器 SpeechRecognition（zh-CN）实时转写到提示词输入；不支持/未授权时提示使用文字或 Win+H 系统听写。
- 调用提示词增强插件：按钮直接 POST 已安装的 dsh-prompt-rewriter 路由 /api/prompt-enhance（使用当前模型/规则），显示 ruleSet；接口不可用时回退到内置六要素规则并明确标注，不冒充插件结果。
- 概念作品：本机 Canvas 程序化创作，可由「画板笔迹 + 提示词」或「仅提示词」生成；按关键词绘制飞鸟 / 耳机包 / 碗具 / 抽象色块、刺绣意向与配色，允许不完美/抽象；不调用、不复制需求直达/创作者的产品图片；可下载 PNG。
- 一键送入人才匹配并开工：把优化后的提示词加入需求池 + 当前需求（自动构建技能要求，如文创设计 / 视觉设计 / 商品企划 / 供应链 / 项目管理 / 需求分析），从全人才库匹配并自动培养/创建缺口；生成项目并以画板概念图作为需求参考图；接单适配（≥80 分）与开工前需求审核通过后直接进入工作区（默认 8 人、一句话快反，生成任务）。若适配/审核未通过则打开预检弹窗让用户补齐。
- 新增测试截图 canvas-board.png（画板 + 生成的抽象概念作品）、canvas-workspace.png（一键送入后已开工的工作区）。

## 1.47.0 — 2026-12-22

### 一键闭环、需求审核、参考图与一页 PDF 交付清单、按需匹配
- **真正的一键闭环**：点击「一键适配并送达」后，推荐直达（≥80 分）视为创作者自动接单；自动生成一页 PDF 交付清单，连同参考图与全部交付文件打包 ZIP 并自动下载；项目立即显示「需求匹配已完成 · 交付文件已送达」。不再依赖新窗口、postMessage 或二次确认，不再出现「浏览器拦截新窗口」的假卡点。公开确认页/人工确认链接保留为可选。
- **需求审核前置**：新增 6 项需求审核（品类、数量、预算、交期、参考图、交付文件）。项目参考图最多 3 张（自动压缩）；审核未通过时，开始工作前弹窗与一键送达按钮都会拦截并提示补齐。开始工作前弹窗显示需求审核 4/6 等具体缺项，主按钮变为「先去补齐参考图 / 需求」。
- **参考图贯穿交付**：项目参考图上传/移除、缩略图；交付包 ZIP 新增 参考图/ 目录；交付说明列参考图；公开确认页展示参考图；一页 PDF 内嵌参考图缩略图。
- **一页 PDF 交付清单**：浏览器端 Canvas → JPEG → 单页 PDF 生成器（无外部依赖、无后端），自动生成「交付清单-一页版.pdf」（A4 单页，含项目、创作者、适配度、需求参数、需求摘要、参考图、5 项清单、交付文件、创作者确认）。清单区可「下载一页 PDF 预览」；一键送达时自动附带；交付文件列表与 ZIP 均包含 PDF。
- **按实际需求匹配人才**：匹配不再被历史「基础团队」锁死（旧 baseTeamIds 默认忽略，仅在显式锁定 plan.lockBaseTeam 时使用），每次从全人才库按需求筛选；新增相邻能力识别（需求分析↔产品规划↔商品企划、文创设计↔视觉设计、供应链↔项目管理等），同名技能优先、相邻能力按比例折算。
- **自动补齐 / 培养 / 创建**：匹配前自动把需求识别结果（如「需求分析」）补齐进技能要求，无需再手动点「补齐技能并重新匹配」；若最佳团队仍有缺口，自动优先培养有相邻能力的现有员工（Lv 提升至最低要求并写入培养记录/目标），无合适人选则自动创建对应数字员工，再重新匹配；若仍缺人则在团队人数上限（≤8）内自动扩充团队。
- **项目导览修复**：当前项目无最新匹配结果时，用项目成员与需求重建团队摘要，不再显示「还没有匹配结果」。
- **公开页**：更新为「推荐直达自动接单」新流程、展示参考图、ZIP 包含参考图。
- 新增测试截图 review-reference.png（参考图 + 需求审核 6/6）、one-page-checklist.jpg（一页 PDF 渲染）。

## 1.46.1 — 2026-12-21

### 第二位创作者使用第一位创作者邮箱
- JiEDOU 合作邮箱直接填写 Magic 的邮箱 **2803613915@qq.com**；两位创作者共用同一联系邮箱。
- 移除「实验代收邮箱 / 待替换为 JiEDOU 官方邮箱」文案，公开页与 README 改为「合作邮箱：2803613915@qq.com（与 Magic 相同）」。
- 交付包 / 适配记录里 JiEDOU 的 creatorEmail 同步为 2803613915@qq.com。

## 1.46.0 — 2026-12-21

### 第二位创作者 JiEDOU + 无表单公开页 + 一键适配 / 自动交付文件
- Added second creator **JiEDOU 文创定制** from the user-provided Xiaohongshu note: 飞鸟 IP 耳机包 + 滴胶亚克力挂件 + 卡片/标签卡; 紫色棉麻 + 图案刺绣 + 小嘴拼接 + 紫色大圆扣; 滴胶/普通亚克力双面/单面, 透色黑字单面; 卡头+OPP / 标签卡+麻绳 / 背卡+自粘袋; 简单款 300 / 复杂款 500 起; 打样 10–15 / 大货 25–30 个工作日; 全包（耳机包 + 挂扣 + 外包装）; 630 赞 / 556 收藏 / 23 评论; IP 广东.
- JiEDOU avatar, cover and detail images cropped from the provided screenshot and added to plugin + public assets. Email is an explicitly labelled experimental relay (2803613915@qq.com) until an official one is confirmed.
- Project 品类 options and auto-inference now cover both creators (碗/杯/碗杯套装/其他陶瓷餐具, 耳机包, 滴胶亚克力挂件, 卡片/标签卡, 耳机包+挂件+卡片, 文创周边定制); fit rules generalized per creator (MOQ 300, lead 25 days, budget evaluated on quote). Below-MOQ and unsupported-category fits are capped to avoid recommending irrelevant work.
- Simplified "需求直达" gallery now shows both creators (avatar + product directions); both open the public page.
- Public page rewritten: **no form / no input / no textarea / no select**. It is now a two-creator showcase with production requirements plus a creator delivery-confirmation panel. If opened with a delivery package it shows project, checklist and files; creator can accept (auto-builds and downloads ZIP, postMessage back) or decline.
- Project delivery flow: upload up to 5 deliverables (images compressed, ~0.9MB pack budget), finish 5-item checklist, view both creator fits, click "一键适配创作者"; no email modal / manual input. Creates pending package and opens creator confirmation page.
- Creator acceptance auto-delivers files: public page downloads ZIP (manifest + checklist + all uploaded files); plugin receives postMessage and marks "需求匹配已完成 · 交付文件已送达". Fallback buttons: reopen confirmation page, copy package link, "创作者已接受（实验）" (simulates accept + downloads ZIP), "模拟婉拒".
- Added delivery statuses pending / accepted / declined and reset; project deliverables persisted. Pre-work acceptance gate now shows best-fit creator across both.
- README, screenshots and public assets updated.

## 1.45.0 — 2026-12-21

### 需求直达精简与交付清单 / 创作者适配流程
- 需求直达 tab simplified to a creator gallery: only Magic's avatar and product directions (碗 / 杯 / 碗杯套装 / 其他陶瓷餐具); clicking the avatar/card opens the public demand page. Embedded demand form/ledger removed from the plugin tab (kept on public page).
- Project delivery checklist in project guide expanded detail and workspace project cards: 5 persisted items, per-item toggles + "全部完成".
- After all checklist items are done: auto-recommend a creator by project category; show Magic fit score, reasons, risks; empty state for unsupported categories.
- Editable maker spec (category, quantity, budget/piece, expected deadline) inferred from project title/goal (parses "30 件", budget and lead-time phrases) with safe defaults.
- "与创作者适配" modal: checklist + spec + fit; reply email required; "确认适配 · 直达 Magic 邮箱" opens prefilled mailto and copies checklist; handoff status sent; "再次打开邮件", "复制清单".
- "创作者确认接单（实验）" marks the handoff confirmed; shows 需求匹配已完成 and ends the flow (animated/confirmed state; no further actions).
- Pre-work creator acceptance gate: clicking 开始工作 on craft/文创 projects opens 开前接单适配 (score, reasons, risks, spec) before tasks are created; strong = 适配通过 · 开始工作; fair/weak = warn and offer 先去完善需求 / 交付清单 or 仍然开始工作; non-craft projects start directly.
- Unsupported categories are capped to 45 (暂不建议) in plugin and public page fit calculation to prevent irrelevant work.
- README, workflow screenshots and project page updated.

## 1.44.0 — 2026-12-21

### 需求直达 · Direct commission (实验 01 · Magic 的手作碗具)
- New top-level tab after 人才匹配: Magic's storefront, demand form, fit score, direct email actions and local experiment ledger.
- Creator profile: Magic (小红书号 6290089134 · IP 广东), avatar/homepage stats and bowl/cup product images cropped from the provided Xiaohongshu screenshot; public partner email 2803613915@qq.com; editable experiment settings (email, categories, MOQ, price, lead/sample days, response time, capacity, shipping, status).
- Demand form: prefills from project, example demand, category/usage/quantity/budget/deadline/sample/custom/reference link/story/reply email, up to 3 compressed reference images, IP authorization and sharing consent.
- Transparent rule-based fit score (category 40, quantity 15, budget 20, lead time 15, custom 10) with reasons, risks and strong/fair/weak levels; single-creator experiment only (no fake ranking).
- Direct actions: mailto Magic email with prefilled subject/body, copy demand card, download .eml with reference images, mark opened/sent; experiment ledger with status transitions, stats, expand/copy/delete and CSV export.
- Public experiment page: https://MagicMOl.github.io/dsh-org-talent/direct/ — standalone dark editorial storefront + demand form + fit + mailto/copy/EML + visitor-side ledger, no login or binding.
- No backend, no auto-send, no payment/escrow; emails are sent by the user from their own mail client; replies arrive in Magic's QQ mailbox. README and project page updated.

## 1.43.0 — 2026-12-19

- Compact matching form layout:
  - team size, max per team, stage and workflow sit in one 4-column row;
  - requirements become a flat table (skill / min level / weight / remove) in one line per row;
  - requirement intelligence moved below the skill table; playbook collapses into a details row;
  - missing skills shown as inline pills instead of a tall list; redundant hints moved to tooltips;
  - compact match page header; wider plan column without reducing the result pane.
- Updated README matching screenshot.

## 1.42.0 — 2026-12-19

- Unified training plans for all employees (human and digital): 技能提升 knowledge panel + 一键培养.
- 一键培养 now upgrades any employee's selected skill to Lv.5 via the 工程师知识点培养 session/draft workflow.
- Removed 检索资料 from training plans and match improvement actions; search entry point hidden.
- README training section and screenshot updated.

## 1.41.0 — 2026-12-19

- Fixed project guide showing a missing role name from an unrelated high-level talent-pool holder while the team level was 0.
  - Role labels now use team holders or requirement-to-role mapping (e.g. 供应链对接 → 供应链 / 工厂对接).
- Fixed one-click solution / auto-created digital employees being excluded from matching: a Lv.5 senior delivery specialist holding 供应链对接/工厂打样 was misclassified as a supply-chain reserve.
  - Explicit digital reserve employees remain excluded; solution employees are always included.
- Fixed match result being cleared when auto-create/one-click changed employee data; one-click result and project guide now keep the rematched team.

## 1.40.0 — 2026-12-19

- Simplified match improvement plan: removed duplicate mechanisms, topics and long hints; compact actions, candidate names only.
- Added one-click fix: creates/updates a Lv.5 senior digital delivery specialist covering all requirements, adds it to the base team, expands team size if needed and rematches until depth/cross-coverage targets are met.
- Reserve supply-chain staff no longer appear as external improvement candidates.
- README updated with improvement screenshot.

## 1.39.0 — 2026-12-19

- Simplified the production efficiency & delivery readiness panel:
  - removed long explanatory subtitle, duplicate footer hints and visible reserve note (reserve note is now a tooltip);
  - single “仍缺：角色” summary replaces repeated level notes;
  - shorter gap reasons, candidate names only, shorter button label;
  - action buttons appear only when gaps exist.
- Updated README readiness screenshot.

## 1.38.0 — 2026-12-18

- Talent pool employee detail is now a centered modal instead of a right-side drawer.
- Detail box supports native corner-drag resizing and header +/-/reset controls for enlarging/shrinking; bounded to the viewport.
- Added resize hint and screenshot.

## 1.37.0 — 2026-12-17

- Cultural-creative requirement intelligence now references the 文创实验-书签设计 / wenchuang-designer five-step workflow and shows the playbook; one-line fast tasks follow insight → 3 directions/hero view → manufacturability/sampling → extension/product pack.
- Auto-create digital employees for missing roles/skills; factory/supply-chain staff are talent-pool reserves excluded from matching and missing lists.
- Digital employees: 检索资料 → 技能提升 with inline skill upgrade knowledge; new 一键培养 creates/opens 工程师知识点培养 session, sends knowledge points and upgrades to Lv.5.
- README updated with digital employee screenshots.

## 1.36.0 — 2026-12-17

- Requirement pool redesigned around projects:
  - project-level list with status, requirement/member counts and task progress;
  - click a project to expand its requirement snapshot (level, weight, note, in-current-need badge);
  - add pool requirements directly to an expanded project with duplicate-development checks;
  - unassigned pool requirements are shown separately with add-to-current-need, reference-to-project and delete actions;
  - header count shows projects and requirements.
- README updated with project-level pool documentation and screenshot.

## 1.35.0 — 2026-12-17

- Requirement intelligence:
  - one-line requirement brief in the matching plan;
  - automatic skill inference for software/Agent, cultural-creative goods and general projects;
  - missing/level-too-low skills, talent-pool counts and one-click “add skills and rematch”;
  - added library skills 文创设计, 包装设计, 商品企划, 供应链对接, 工厂打样.
- Cultural-creative production readiness:
  - separate production efficiency score for cultural/design-goods projects;
  - checks senior cultural-creative designer (文创设计 Lv.4+), factory/supply-chain liaison, merchandise planning and execution roles;
  - notes when visual design exists but productization experience is missing;
  - candidate list and “add role skills and rematch”.
- One-line fast workflow:
  - plan workflow mode standard / 一句话快反;
  - skips formal kickoff review, per-item delivery breakdown, standalone acceptance and retrospective;
  - generates four tasks: brief confirmation → factory-ready design goods & process notes → factory sampling handoff → product information pack handoff;
  - shorter due date; acceptance reviewer skipped for fast projects.
- Plan goal/workflow and project workflow persist; README updated with new screenshots.

## 1.34.0 — 2026-12-16

- Removed the separate 能力建设建议 / capability advice cards from matching results and the org chart.
- Matching training needs now sync into 人才库 → employee → 培养计划:
  - goals come from capability gaps, single-point B-role backups, depth improvement and synergy improvement;
  - a 匹配提升需求 block shows source, skill, Lv.from → Lv.to, weeks and whether it is already in the plan;
  - if the employee has no saved plan, the required skill is added automatically; a custom plan is preserved with a one-click add button;
  - matched targets override the generic next-level target in the training planner;
  - training goals persist in localStorage.
- README updated with new match/org/training screenshots and documentation.

## 1.33.0 — 2026-12-16

- Match improvement plan for below-target depth and cross-coverage:
  - depth target 75%, synergy target 60%, shown with current value, gap and projected value;
  - for depth: upskill current skill holders by one level, with target level, weeks, knowledge topics, training-plan and resource-search links;
  - for synergy: assign a B-role backup for single-point skills, with owner, backup, target level and weeks;
  - external/higher-level candidates from the talent pool;
  - collaboration measures (two-person review, owner/backup handoff);
  - explicit warning when internal measures still stay below target.
- README matching screenshot updated to show the improvement plan.

## 1.32.1 — 2026-12-12

- README: added an Interface preview section with four real UI screenshots (project guide, team matching, organization, talent pool).
- The screenshots live in docs/screenshots/ and are included in the npm package.
- No runtime behavior changed.

## 1.32.0 — 2026-12-01

- Replaced the regular hotspot grid with an irregular point field:
  - 2.5px silver-blue points on a jittered 24px lattice;
  - roughly twice the previous density;
  - points near the pointer light in a distance-staggered wave and interact with their neighbours;
  - silver-blue color, click ripple and CTA press feedback unchanged.

## 1.31.0 — 2026-12-01

- Reduced the pointer-glow hotspot grain from 64px to 32px in the plugin and from 72px to 32px on the project page.
- Everything else is unchanged: silver-blue color, opacity, click ripple and primary CTA press feedback.

## 1.30.0 — 2026-12-01

- Toned the pointer glow down from high-saturation cyan to a restrained silver-blue:
  - silver-white core, cool gray-blue mid, faint lilac rim;
  - lower saturation and opacity, still visible at 64px hotspot scale;
  - calmer cursor halo.
- Added tactile click feedback:
  - a short silver ripple expands from the click point and fades;
  - primary CTA compresses by 1px and gains an inset shadow on press.
- Updated both the plugin panel and the public project page.

## 1.29.0 — 2026-12-01

- Changed the pointer-follow glow from low-saturation sage to a high-saturation **silver fluorescent** treatment:
  - silver-white hot core with electric cyan and iridescent violet rim;
  - stronger saturation/brightness on the active hotspot cluster;
  - brighter cursor halo;
  - CTA halo uses the same silver/cyan/violet glow.

## 1.28.0 — 2026-12-01

- Added pointer-following ambient light:
  - a transparent 64px hotspot grid covers the panel;
  - the pointer lights a 3×3 cluster that fades after moving away;
  - a soft cursor halo follows the pointer;
  - disabled on touch devices and with prefers-reduced-motion.
- Primary CTA buttons now grow a soft sage/blue halo on hover.
- The public project page receives the same sea-glow effect and CTA halo.

## 1.27.0 — 2026-11-30

- Applied the Windows type hierarchy from windows-type-hierarchy.kui.fig:
  - Display 68/92, Title Large 40/52, Title 28/36, Subtitle 20/28;
  - Body Strong 14/20, Body 14/20, Caption 12/16;
  - page titles, section headings, result score, body, buttons, inputs, tabs and captions now use the corresponding level;
  - font stack remains Inter for Latin/numerals plus Segoe UI / Microsoft YaHei for Chinese;
  - responsive reductions for narrow panels.

## 1.26.0 — 2026-11-30

- Embedded **Inter** (SIL OFL 1.1) locally as the UI Latin/numeral typeface:
  - no network font request; the woff2 variable font ships inside the plugin;
  - Latin labels, English kickers and tabular numbers use Inter;
  - Chinese text falls back to PingFang SC / Microsoft YaHei;
  - optical sizing and tabular numerals enabled for the matching dashboard;
  - license included at docs/INTER-LICENSE.txt.

## 1.25.0 — 2026-11-30

- Matching now follows the project stage:
  - auto-detects kickoff / delivery / review from the project's task statuses;
  - offers an auto/manual stage selector;
  - re-weights requirements by stage, so kickoff favours discovery/PM skills, delivery favours build skills and review favours acceptance/data skills;
  - shows the detected stage on the matching result.
- Workspace → matching live sync:
  - completing/starting a task in the workspace recalculates the best team for the new stage when stage is auto;
  - the project progress and matching stage update from the same task state.
- Mentor-led advice removed:
  - no mentor recommendation, mentor row or mentor prompt remains in capability advice/training;
  - training plans, knowledge topics and skill-resource search are retained.
- Capacity policy simplified:
  - every employee has 100% capacity;
  - no availability input, leave exceptions or low-capacity warnings.

## 1.24.0 — 2026-11-30

- Applied the new **gray-glass-design** Skill to the plugin:
  - glass border strengthened to the spec's white 72% hairline;
  - page background now uses the spec's `#EDEEEF → #E7E8EA` linear base with warm/cool soft-focus blocks;
  - content is capped at 1200px and centered on wide panels;
  - project-guide secondary actions become quiet text links, leaving one charcoal primary action;
  - progress figures switch to 24px thin ink numbers instead of blue bold numbers;
  - glass, radii, shadows, tab style and quiet status colors follow the same shared material.
- Added the reusable **gray-glass-design** Skill to the DSH skill center.

## 1.23.0 — 2026-11-30

- Further aligned the project-guide interaction with the prototype:
  - 编辑需求 and 去人才匹配 actions moved to the page header, matching the prototype action placement;
  - the hero now shows every skill requirement as a pill, like the prototype, instead of only the top-priority requirement;
  - page subtitle now includes target size, skill count and current base-team count;
  - the workspace shortcut and memo remain as secondary header actions rather than being removed.
- All previous guides, matching, base-team, result, project and history information remains.

## 1.22.0 — 2026-11-30

- Completed the layout parity pass against the approved prototype, without removing any feature or data:
  - project guide page now uses the prototype hierarchy: kicker, current project title and concise requirement summary;
  - every main view has the prototype kicker label above its title;
  - 人才匹配 now places the base-team panel inside the left plan column, like the prototype, while keeping add/clear/use-current controls;
  - best-team result is the first block in the right column; the project team panel moves below it instead of disappearing;
  - tab count badges are retained, styled as quiet counters;
  - all existing history, project, acceptance, feedback, requirement and organization information remains available.

## 1.21.0 — 2026-11-30

- Synced the plugin UI with the approved standalone prototype:
  - larger editorial page titles (30px) and lighter 30px stat numbers;
  - flat underline tabs with dot markers instead of capsule tabs; tab order now **项目导览 / 需求池 / 工作区 / 人才库 / 组织架构 / 人才匹配**;
  - brand mark and primary actions use the ink color instead of brand fill;
  - pill buttons, rounded glass panels (20px), softer borders and lighter inner surfaces;
  - avatars switch to the filled color treatment from the prototype;
  - 人才匹配 gains the same page header and subtitle as the prototype;
  - result score is shown as a large thin number instead of a score ring.

## 1.20.0 — 2026-11-30

- Applied a restrained **gray-tone glassmorphism** visual refresh:
  - soft layered radial background instead of a flat surface;
  - translucent, blurred panels with hairline borders and subtle inner highlights;
  - glass pills for navigation and chips, muted primary buttons;
  - consistent translucent inputs, drawers, modals, memo, alert matrix and project panels;
  - slightly desaturated chart colors;
  - reduced visual noise while preserving type hierarchy and semantic status colors.

## 1.19.0 — 2026-11-28

- Reworked the **项目预警** section into the selected **B+A** design:
  - compact **project × alert-type matrix** with counts for 卡点 / 难点 / 变更点 and latest-update dates;
  - a right-side **预警摘要** showing one representative alert per category (single-line);
  - clicking a count opens full alert details for that project/type, with category tabs and jump-to-project behavior;
  - project search resets the detail panel.
- Removed the old three-column long-text alert list.

## 1.18.0 — 2026-11-28

- **Current project requirement is editable**: update project name, goal, target team size and skill requirements; save only, or **save and sync to the requirement pool**.
- The hero's right side is now the **默认团队配置 / Default team configuration**:
  - lists configured members explicitly;
  - when coverage is incomplete, shows missing-role prompts (e.g. 欠缺算法工程师) with required skill levels and current best levels;
  - shows a covered message when all requirements are met.
- Removed the **近期项目 / Recent projects** section from the project guide.
- Existing charts, base-team matching, product acceptance and duplicate-development guards remain.

## 1.17.0 — 2026-11-27

- Added lightweight, dependency-free data charts for summary information:
  - **项目状态分布** donut on the project guide (not started / active / reviewed);
  - **项目进度分布** horizontal bars (0%, 1–49%, 50–99%, 100%);
  - **部门人数分布** horizontal bars on the talent pool.
- Charts use the same multi-color visual language as the rest of the plugin, include numeric legends, and are responsive on narrow screens.
- No chart library or external request is added; SVGs and CSS are local.

## 1.16.0 — 2026-11-27

- Talent pool employee profiles can now be edited (role, level, department, team, availability, city, focus and skills); changes update the org chart and future matching immediately.
- Organization chart roster members are draggable onto teams in the left tree to reassign their department/team.
- Team matching now returns exactly **one best team** instead of three alternatives.
- Added a **基础团队 / Base team** panel to the matching right sidebar:
  - configure up to eight regular project members;
  - matching starts from the base team and only adds people when base coverage is insufficient;
  - result members are tagged **基础** or **新增**;
  - the base team persists and can be seeded from the current recommendation.

## 1.15.2 — 2026-11-26

- Backfills **产品验收 / Product acceptance** for existing projects:
  - projects created before 1.15 receive an acceptor automatically;
  - already-started projects receive the **产品验收：需求与成果校核** task assigned to that reviewer.
- Prevents duplicate acceptance-task insertion across locale changes by using a stable task id.
- Re-confirms the 1.15 fixes: no duplicate outcome band, no standalone outcomes card, and normalized duplicate-development guards.

## 1.15.1 — 2026-11-26

- Finalized the 1.15 project-workflow release:
  - the **人才匹配** tab label is restored consistently;
  - project outcomes appear only once, in the expanded progress detail (the duplicate row band is gone);
  - product-acceptance reviewer and acceptance task are present on new projects;
  - normalized requirement deduplication and duplicate-development blocking are active.

## 1.15.0 — 2026-11-26

- Removed the duplicated outcome band from each project progress row; outcomes now appear once, inside the expanded project progress detail.
- Added a dedicated **产品验收 / Product acceptance** role to each project:
  - selected automatically from the organization, preferring product/quality roles and excluding project members;
  - shown in the project panel and progress row;
  - project workspace gets a **产品验收：需求与成果校核** task assigned to them.
- Added duplicate-development protection:
  - requirements are normalized before task generation and duplicate requirements are skipped;
  - referencing a pool requirement checks both project requirements and existing development tasks using normalized names;
  - duplicate references are blocked with an explicit “无需重复开发” message.

## 1.14.0 — 2026-11-26

- Merged the standalone **项目成果** section into **项目进度**.
- Each project progress row now shows that project's latest outcome; expanding it lists all outcomes belonging to that project.
- Project outcomes are now strictly tied to their project (one project → its outcome timeline), including the outcome count in **近期项目**; there is no global outcome list or project-outcome filter.
- Removed the standalone outcomes card from both the project guide and the match result area.
- The progress project filter now filters projects and their outcomes together.

## 1.13.0 — 2026-11-26

- Added **新建员工 / Add employee** to the Talent pool header:
  - name, role, level, department, team, availability, city, current focus and optional skills;
  - created employees join the roster immediately and can participate in matching;
  - duplicate names are rejected.
- Added **删除员工 / Delete employee** to the employee detail drawer:
  - two-step confirmation;
  - removes the employee from the roster and training data;
  - removes them from project member lists while keeping task assignee names as historical records.
- The create action sits beside import/export in the Talent pool header.

## 1.12.1 — 2026-11-26

- Removed the **从 GitHub 导入 / Import from GitHub** employee import control and its contributor lookup from the import panel.
- CSV, TSV, JSON, Markdown and XLSX file/text import remain available; import/export still sit beside the **人才库 / Talent pool** title.
- No network request is made by employee import. GitHub is still used only for the separate skill research feature.
- Keeps the 1.12.0 alert deduplication: 卡点 / 难点 / 变更点 appear only in project alerts; project progress keeps stage outcomes and member progress.

## 1.12.0 — 2026-11-26

- Moved **导入员工 / 导出 CSV** from the global header to the **人才库 / Talent pool** page header.
- Added **GitHub employee import**:
  - paste a public repository URL or `owner/repo`;
  - read up to 100 contributors from `api.github.com`;
  - de-duplicate by GitHub login and add contributors with role, team and source focus;
  - only the repository address is sent to GitHub.
- Removed duplicate alert information from the project guide:
  - **项目进度** now keeps only outcome/stage/member information;
  - removed the progress **反馈信息** block and feedback count;
  - project outcomes show only outcome summaries, without blocker/difficulty/change tags;
  - **项目预警** is now the single place for 卡点 / 难点 / 变更点.
- Feedback parsing and desktop memo behavior are unchanged.

## 1.11.0 — 2026-11-26

- Replaced the four-field feedback form with a **single paste box** in both the direct project feedback modal and the match-result project panel.
- Added local intelligent parsing:
  - explicit labels such as **成果： / 卡点： / 难点： / 变更点：**;
  - bullet, numbered and Markdown-style pasted notes;
  - keyword fallback for unlabelled lines (e.g. 等待/依赖 → blocker, 分歧/复杂 → difficulty, 新增/调整 → change, 完成/交付 → outcome).
- The parsed result is previewed before saving and explicitly shows what will be written to **项目成果** and **项目预警**.
- Saving still updates project outcomes, progress feedback and the alert bar; desktop memo “记入反馈” now prefills the paste box.
- Parsing runs entirely in the browser; pasted text is not sent to a model or external service.

## 1.10.0 — 2026-11-25

- Added a **桌面备忘录 / Desktop memo**:
  - one lightweight sticky note per project, opened from the project hero or a project progress row;
  - auto-links to the current project, saves locally, and remembers the last update time;
  - **记入反馈 / Use in feedback** saves the memo and opens the feedback form with the memo text prefilled as the outcome.
- Project progress now has a direct **记录反馈 / Record feedback** action, so feedback can be recorded without returning to the match result.
- Renamed the in-page **智能匹配** tab to **人才匹配**, matching the left-sidebar entry and the requested flow; all related guidance now says 人才匹配.
- Memo data is stored alongside projects and survives reloads; direct feedback immediately updates project outcomes and the alert bar.

## 1.9.1 — 2026-11-25

- Added a clear typographic hierarchy across information cards:
  - card/section titles: 14px / 600;
  - subheads inside cards: 12.5px / 600;
  - primary body: 12px / 400;
  - hints and secondary text: 11.5px;
  - labels/meta: 11px.
- Increased distinction between outcome/warning task titles and their body text; project names, outcomes, blockers/difficulties/changes and progress facts no longer share the same visual weight.
- De-emphasized card hints so they no longer compete with the card title.

## 1.9.0 — 2026-11-25

- Stage feedback now captures **成果 / 卡点 / 难点 / 变更点** and synchronizes the three warning categories into the project alert bar.
- Project alerts support project search; the alert bar filters by project and reflects saved stage records as well as live risks.
- New **项目成果 / Project outcomes** section on the project guide and in the match result area, with a searchable project dropdown; outcomes show summary, blockers, difficulties and changes.
- Project progress, project outcomes and **近期项目 / Recent projects** (replacing recent matches) are stacked vertically as full-width sections; this was chosen over a three-column layout because each section carries lists, filters and detail text.
- All three sections, plus project alerts, use a searchable project dropdown.
- Project progress detail feedback now displays blockers, difficulties and changes separately.

## 1.8.0 — 2026-11-25

- New **需求池 / Requirement pool** tab:
  - add/edit-ready requirement entries with name, minimum level, weight and note;
  - **加入当前需求** references an entry into the current project need;
  - **引用到项目** references an entry into a selected project's requirement snapshot;
  - shows current-need and per-project usage counts; seed pool from the default project requirements and migrate existing local data.
- Workspace tasks now connect to the DSH conversation surface:
  - clicking a task title creates a conversation in the current DSH workspace and sends the task description (project, owner, status, team, goal);
  - all tasks of one project reuse the same `conversationId`, so a team's tasks share one conversation;
  - the task row keeps a separate status button for 待开始 / 进行中 / 已完成;
  - if session APIs are unavailable, opens a workspace draft with the task text as a fallback.
- Requirement pool is stored in local storage alongside employees, projects and planning data.

## 1.7.0 — 2026-11-25

- Project guide uses multi-color layer accents: violet project hero, four-color stat tiles, blue project progress, amber project alerts, teal recent matches.
- Project requirements now default to one **highest-priority requirement**, with an explicit “show all” toggle that preserves the full requirement list.
- New **项目进度 / Project progress** section: total projects, active projects, average progress, and a per-project progress row with cycle, start date and end date.
- Clicking a project progress row expands:
  - stage outcome preview (kickoff / delivery / acceptance),
  - per-member task completion,
  - feedback information points.
- New **项目预警 / Project alerts** bar with **卡点 / 难点 / 变更点**:
  - overdue or unassigned work,
  - skill gaps / low-capacity members / missing team,
  - requirement changes and latest feedback adjustments.
  Click an alert to jump to the project's progress detail.
- Projects now persist a planned end date (`dueAt`) when work starts, estimated from the requirement count.

## 1.6.0 — 2026-11-25

- **Project guide homepage redesign** with a clearer hierarchy: page kicker/title, a single primary project hero, compact requirement chips (4 + overflow), one primary CTA per state, a summary stats strip, and secondary project/history cards. Duplicate CTAs and competing actions were removed.
- **Workspace** tab (工作区) with started projects:
  - **开始工作 / Start work** on a project creates its workspace project and a skill-based task plan.
  - Tasks are assigned to project members (kickoff, one delivery task per requirement, acceptance/retrospective), with a kickoff task already in progress.
  - Click a task to cycle **待开始 → 进行中 → 已完成**; progress is shown per project and updates immediately.
  - Project cards show members, start date, task assignees and status.
- Project teams now distinguish **待开始 / 进行中 / 已复盘**; the project guide shows 开始工作 or 进入工作区 per project.
- Workspace projects and tasks persist in local storage alongside projects and feedback.

## 1.5.0 — 2026-11-25

- Split the old workbench into two pages:
  - **项目导览 / Project guide**: current need, recommended team, org summary tiles, created project teams and recent matches.
  - **人才库 / Talent pool**: the full roster, search/filter/sort, employee profiles, import/export and training plans.
- The tab bar now has four entries: 项目导览 / 人才库 / 组织架构 / 智能匹配.
- Stat tiles live on the project guide; skill, team and low-availability actions jump to the talent, organization or profile view.
- Import, reset, advice links and backup candidates now open the talent pool instead of a separate workbench.

## 1.4.1 — 2026-11-24

- Redesigned the skill research dialog: full-width search field with its own submit form, target-employee card, source counts, and clear loading / warning / empty states.
- GitHub failures no longer also show “no results”; the warning explains that skill-center results still work and the direct GitHub search link remains available.
- Removed the ambiguous inline layout that could collapse the search input on narrow or themed displays.

## 1.4.0 — 2026-11-23

- Training planner: current training skills now appear preselected in the skill center, the panel scrolls into view, the manual field has suggestions, and a “quick add from current skills” row makes existing skills visible before opening the center.
- Skill research dialog (from advice cards and the training planner): searches the skill center catalog and public GitHub repositories, with actions to add a result to the training plan or the employee’s skill profile at Lv.1. Includes a direct GitHub search fallback link.
- Project team module after matching: shows the recommended team, goal, coverage and availability; lets you create/track the project, record outcome / issues / adjustment feedback, and keeps a local feedback history.
- Local persistence now also stores project teams and their feedback.

## 1.3.0 — 2026-11-23

- Employee import now accepts CSV, TSV, JSON, Markdown tables and XLSX (first worksheet), by file picker or drag-and-drop; text files get a CSV preview before merging.
- Added a per-employee training plan in the profile drawer:
  - imports skills from the left-sidebar skill center (`api/dsh-skill-explorer/list`) or adds them manually;
  - skills can be removed, cleared and randomly combined (1–3 skills);
  - starts from vertical depth by default and warns when the selection is lateral (multiple skills), a brand-new skill, or has too thin a foundation;
  - shows target level, estimated weeks, mentor and knowledge topics; training plans persist locally;
  - capability advice cards now link straight into the training plan.
- The four summary tiles (people / teams / skills / capacity) are now clickable and open detail panels; team, skill and low-availability rows jump to the relevant team, filter or profile.

## 1.2.0 — 2026-11-23

- Added capability advice for single-point risks and skill gaps.
  - Single points: names the only holder, the best internal backup, a mentor-led plan, target level and estimated weeks.
  - Gaps: chooses skill upgrade when the learner is one level short, mentor-led training when an internal mentor exists, a knowledge plan when no mentor is available, and an external mentor/hire when nobody can take over.
  - Every recommendation includes three curated knowledge topics for that skill; custom/imported skills fall back to generic fundamentals, methods and case review.
  - Advice is shown per team under 组织架构 and inside each expanded 智能匹配 result.
- Updated the detail illustration palette and kept the package metadata current.

## 1.1.0 — 2026-11-23

- Market-ready packaging: MIT license, keywords, `engines.dsh`, public publish config, changelog and publishing guide.
- Added a localized detail document and a self-contained feature illustration for the plugin page.
- UI: wider spacing across stats, employee cards and team results; a department color system for people; colored avatars, rank, score ring, breakdown bars and semantic availability states.
- UI: the requirement form gained clearer section hierarchy and the result cards expose score composition at a glance.

## 1.0.0 — 2026-11-22

- First release: left-sidebar entry, 我的工作台 / 组织架构 / 智能匹配 tabs.
- Employee roster with current skills, availability, profile drawer, CSV import/export and local persistence.
- Organization tree, team coverage, single-point risks and an organization-wide skill matrix.
- Team matching over organization combinations with coverage, depth, availability, balance and synergy scores, gaps, single points, capacity impact and recent matches.
