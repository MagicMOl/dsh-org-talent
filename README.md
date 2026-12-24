# Org Talent Match · 组织人才匹配

> 在线项目页 / Project page: https://MagicMOl.github.io/dsh-org-talent/
>
> 交互原型 / Interactive prototype: https://MagicMOl.github.io/dsh-org-talent/prototype/
>
> 需求直达实验页 / Direct commission experiment (Magic 手作陶瓷碗具 + JiEDOU 文创定制): https://MagicMOl.github.io/dsh-org-talent/direct/

A DeepSeek Harness plugin that puts organization-wide employee matching in the left sidebar: a project guide with editable project requirements, searchable progress, outcomes and alerts; a reusable requirement pool; a lightweight desktop memo that feeds project feedback; a workspace with assigned project tasks connected to DSH conversations; a searchable talent pool; an org chart; and team recommendations scored from organization-wide candidates.

左侧栏的 DSH 组织人才匹配插件：以项目导览组织需求、进度、成果与反馈，用需求池复用需求，用桌面备忘录随手记录并带入反馈，在工作区把项目拆成成员任务并连接 DSH 对话，以组织架构为整体为项目组队。

## 界面预览 · Interface preview

这些截图来自插件内置示例数据，展示实际运行界面，不是静态概念图。

| 项目导览 · Project guide | 人才匹配 · Team matching |
| :---: | :---: |
| ![项目导览：当前需求、默认团队、项目状态与进度分布、项目预警、项目进度](docs/screenshots/guide.png) | ![人才匹配：阶段加权的一组最佳团队、成员分工、覆盖/深度/均衡/协同与培养建议](docs/screenshots/match.png) |
| 当前项目需求、基础团队、项目状态/进度分布、预警矩阵和项目进度集中在一个页面。 | 按项目阶段加权，只给出一组最佳团队；展示覆盖、深度、均衡、协同、成员分工，以及深度/协同未达标时的提升方案。 |

| 组织架构 · Organization | 人才库 · Talent pool |
| :---: | :---: |
| ![组织架构：团队技能覆盖与单点风险](docs/screenshots/organization.png) | ![人才库：员工卡片、部门人数分布、技能等级、产能和员工档案](docs/screenshots/talent.png) |
| 按团队查看技能覆盖和单点依赖；单点技能所需的 B 角培养计划会同步到对应员工的「培养计划」。 | 搜索、筛选、查看员工档案与技能矩阵；全部人员产能按 100% 计算。 |

| 员工培养计划 · Training plan |
| :---: |
| ![员工培养计划：所有员工统一使用技能提升与一键培养，展示技能升级知识](docs/screenshots/training.png) |
| 所有员工的培养计划统一：点击「技能提升」查看升级知识，点击「一键培养」进入工程师知识点培养会话并升级至 Lv.5；不再显示「检索资料」。 |

| 需求智能识别 · Requirement intelligence | 制作效率与交付就绪 · Production readiness |
| :---: | :---: |
| ![需求智能识别：录入一句话需求后自动识别缺失技能，提示人才库情况并给出补齐/重算方案](docs/screenshots/intel.png) | ![制作效率与交付就绪：匹配分之外单独评估资深文创设计、商品企划和工厂对接缺口](docs/screenshots/readiness.png) |
| 输入项目名称和一句话需求，自动识别应具备的技能；当前清单缺失时给出提示、人才库情况和一键补齐。 | 不只看匹配分：对文创/设计商品项目单独评估制作效率，指出是否缺资深文创设计师、工厂对接或商品企划。 |

| 一句话快反工作流 · One-line fast track |
| :---: |
| ![一句话快反工作流：只保留需求确认、设计商品化、工厂对接、商品交付四个任务](docs/screenshots/fast-workflow.png) |
| 简单的一句话商品项目可切换快反流程：省略正式立项评审、逐项交付拆解、独立验收与复盘，直接产出可对接工厂的设计商品资料。 |

| 需求池按项目查看 · Requirement pool by project |
| :---: |
| ![需求池：项目级列表，点击项目展开查看项目需求；未归属项目的池需求单独列出](docs/screenshots/pool.png) |
| 需求池主列表按项目陈列；点击项目展开查看该项目的需求、等级、权重与备注，未归属项目的池需求单独管理。 |

| 匹配提升方案 · One-click improvement |
| :---: |
| ![匹配提升方案精简版：一键解决按钮、紧凑行动项和候选名单](docs/screenshots/improvement.png) |
| 匹配提升方案精简为指标、行动项和候选；点击「一键解决」会创建/更新 Lv.5 高阶交付数字员工、加入基础团队并重新匹配。 |

| 员工档案居中弹窗 · Centered resizable dialog |
| :---: |
| ![人才库点击员工后居中显示可调整大小的档案弹窗](docs/screenshots/employee-modal.png) |
| 点击人才库员工，档案以居中弹窗展示；可拖动右下角调整大小，也可用右上角 + / − / 重置按钮放大、缩小或恢复默认。 |

| 数字员工与技能提升 · Digital employee training | 一键培养达标 · One-click training |
| :---: | :---: |
| ![数字员工：技能升级知识面板、技能提升按钮、一键培养按钮](docs/screenshots/digital.png) | ![一键培养后数字员工达到 Lv.5，匹配提升需求显示已达到目标](docs/screenshots/digital-upgraded.png) |
| 缺失角色可自动创建数字员工；所有员工统一使用「技能提升」+「一键培养」，不再显示「检索资料」。 | 一键培养会打开「工程师知识点培养」会话、补充升级知识点，并将培养技能升级至最高级 Lv.5。 |

| 需求直达 · Direct commission（2 位创作者） | 公开页 · Public creator & delivery page |
| :---: | :---: |
| ![精简后的需求直达：Magic 与 JiEDOU 两位创作者的头像和产品方向，点击进入公开页](docs/screenshots/direct.png) | ![公开页无需求表单：两位创作者展示、交付确认入口与「不用填写任何需求」说明](docs/screenshots/public-direct.png) |
| 插件内需求直达只保留两位创作者的头像 + 产品方向；点击头像或卡片打开公开页。 | 公开实验页：<https://MagicMOl.github.io/dsh-org-talent/direct/> — **不填写需求**；项目完成并一键适配后，创作者在这里确认接受，文件自动打包送达。 |

| 交付清单 → 一键适配 Magic | 交付清单 → 一键适配 JiEDOU |
| :---: | :---: |
| ![手作陶瓷碗项目：清单 5/5，上传交付文件；Magic 100 推荐直达，JiEDOU 58 暂不建议，一键适配 Magic](docs/screenshots/delivery-flow.png) | ![飞鸟 IP 周边项目：耳机包 + 挂件 + 卡片，300 件；JiEDOU 100 推荐直达，一键适配 JiEDOU](docs/screenshots/jiedou-flow.png) |
| 完成清单与交付文件后，按瓷器品类自动推荐 Magic。 | 按文创 / 耳机包 / 挂件 / 卡片品类与 300 件起订量自动推荐 JiEDOU。 |

| 公开页 · JiEDOU 制作要求 | 开前接单适配 · Pre-work fit check |
| :---: | :---: |
| ![JiEDOU 创作者卡片：飞鸟 IP 耳机包 / 滴胶亚克力挂件 / 卡片标签卡，300 / 500 起，打样 10–15 / 大货 25–30 个工作日，全包模式](docs/screenshots/public-creators.png) | ![开始工作前弹出创作者接单适配：最佳匹配创作者 100/100 推荐直达，可先去完善或适配通过后开始工作](docs/screenshots/preflight.png) |
| JiEDOU 的头像、作品、制作要求、数量、货期与全包模式整合自用户提供的小红书笔记截图。 | 点击开始工作前先评估最佳匹配创作者是否能接；不匹配时提醒先调整，避免团队做多余的事。 |

| 需求审核 + 参考图 · Requirement review | 一页 PDF 交付清单 · One-page checklist |
| :---: | :---: |
| ![参考图上传与需求审核 6/6，通过后才可一键适配并送达](docs/screenshots/review-reference.png) | ![A4 单页 PDF：项目、创作者、100分、参数、参考图、5 项清单与交付文件](docs/screenshots/one-page-checklist.jpg) |
| 参考图为必填审核项；审核未通过时不能一键送达，前期就能发现不清晰之处。 | 一页 PDF 同时是交付清单与提交凭证，自动随 ZIP 送达。 |

| 公开页 · 创作者交付确认 | 需求匹配完成 · Delivered |
| :---: | :---: |
| ![公开页创作者确认：显示项目、清单、交付文件与接受 / 婉拒按钮，无需填写任何需求](docs/screenshots/public-delivery.png) | ![创作者接受后，项目显示需求匹配已完成 · 交付文件已送达，流程结束](docs/screenshots/creator-matched.png) |
| 一键适配后，公开页出现项目交付包，由创作者接受或婉拒；接受即自动下载 ZIP。 | 接受后自动打包交付文件并送达，DSH 项目同步完成状态，本轮流程结束。 |

## Install · 安装

Once the package is available in a market or on npm:

```sh
dsh plugin --profile <profile> add dsh-org-talent
```

In DSH Desktop, open **Plugins → Add plugin** and install `dsh-org-talent` from the market or from this package directory.

For a local checkout:

```sh
dsh plugin --profile desktop add /absolute/path/to/org-talent
```

Reload the page after installing. The entry **人才匹配 (Talent match)** appears in the left sidebar between **排期** and **资料库**.

## What you get · 功能

### 项目导览 · Project guide

- Current project need: requirement name, target team size and required skills.
- The requirement area defaults to the **highest-priority requirement**; **展开全部** reveals the full list without changing the underlying requirements.
- Multi-color layers separate the page: violet project hero, four-color summary tiles, blue project progress with violet outcome bands and amber project alerts.
- **编辑当前需求**: edit project name, goal, target team size and skill requirements, then save or **保存并同步到需求池**.
- The hero's right side is the **默认团队配置 / Default team configuration**: it lists members plus a gap prompt such as **欠缺算法工程师**, with each missing skill's required level and current best level.
- **项目进度**: total projects, active projects, average progress, and a row per project with completion, cycle, start date and planned end date. A searchable project dropdown filters rows and their outcomes together.
- Click a progress row to expand **项目成果**, **阶段成果预览** and **成员完成情况**. Outcomes appear once here, not duplicated in the row.
- Each project gets a **产品验收 / Product acceptance** reviewer, selected automatically from the organization (preferring product/quality roles and excluding project members). Their workspace task is **产品验收：需求与成果校核**.
- Requirements are normalized before task generation; duplicate requirements and pool references pointing at an existing requirement or development task are blocked to avoid rebuilding the same feature.
- **Typography**: Inter (embedded locally, SIL OFL 1.1) handles Latin labels, English kickers and tabular numerals; Chinese falls back to Microsoft YaHei / PingFang SC. The Windows type hierarchy is applied as Display 68/92, Title Large 40/52, Title 28/36, Subtitle 20/28, Body Strong 14/20, Body 14/20 and Caption 12/16, with responsive reductions in narrow panels.
- **Pointer-follow glow**: a high-density irregular point field lights a restrained silver-blue wave under the pointer, with a soft ripple on click and fades as it moves away; primary CTA buttons grow a soft halo on hover. The effect is disabled on touch devices and when reduced motion is requested.
- **Visual style**: the plugin UI now follows the approved standalone prototype — kicker + editorial page titles, Title-scale stat numbers, flat underline tabs with dot markers and quiet count badges, pill actions, 20px glass panels, filled-color avatars and the prototype tab order. The 人才匹配 plan column now contains the base team, and the best-team result leads the right column; historical and project details remain below rather than being removed.
- **Data charts**: the project guide adds a **项目状态分布** donut and **项目进度分布** bars; the talent pool adds **部门人数分布** bars. They are dependency-free SVG/CSS charts with numeric legends and responsive stacking.
- Created project teams show **开始工作** / **进入工作区**; the project's planned end date is stored when work starts.
- Each progress row also offers **备忘录** and **记录反馈** directly, so feedback no longer requires returning to the match result.
- **项目预警** is the single place for **卡点 / 难点 / 变更点**, presented as a compact project × type matrix with counts and latest-update dates. A right-side summary shows one representative alert per category; click a count for full details and jump into the project. A project search resets the detail panel.

### 智能粘贴反馈 · Smart feedback paste

- **记录反馈** is now one paste box, both in the direct project modal and in the match-result project panel.
- Paste a progress update, meeting note or bullet list; the local parser separates:
  - **成果** → project outcomes;
  - **卡点 / 难点 / 变更点** → project alerts.
- Explicit labels such as `成果：`, `卡点：`, `难点：`, `变更点：` are respected; unlabelled lines fall back to keyword classification (等待/依赖 → 卡点, 分歧/复杂 → 难点, 新增/调整 → 变更点, 完成/交付 → 成果).
- A preview shows exactly where each item will go before saving; parsing runs entirely in the browser.

### 桌面备忘录 · Desktop memo

- Open **备忘录** from the project hero or any progress row; the memo auto-links to that project.
- One lightweight note per project with local persistence and last-saved time.
- **记入反馈** saves the memo and opens the paste box with the memo text prefilled.
- Memos are intentionally plain text — no rich text or formatting overhead.

### 需求池 · Requirement pool

- Add reusable requirements with a name, minimum level, weight and optional note.
- **Project-first display**: the main list is grouped by project instead of showing a flat requirement list. Each project row shows status, requirement count, member count and task progress (plus a fast-track badge when applicable).
- **Click a project** to expand and view its requirement snapshot: requirement name, minimum level, weight, pool note, whether it is in the current need, and actions to add it to the current need or remove the pool entry.
- Inside an expanded project, **从需求池添加** lets you attach another pool requirement to that project; duplicate development checks still apply.
- Any pool requirement not referenced by a project appears under **未归属项目的池需求**, where it can be added to the current need, referenced by the selected project, or deleted.
- Pool requirements persist locally and remain reusable across the current plan and projects.
- 中文：需求池的主列表改为**按项目陈列**；点击项目展开查看该项目的需求（最低等级、权重、备注、是否已在当前需求）。项目内可从需求池继续添加需求；未被任何项目引用的池需求单独放在「未归属项目的池需求」，可加入当前需求、引用到项目或删除。

### 工作区 · Workspace

- A started project appears with a skill-based task plan assigned to its members: requirements alignment, one delivery task per requirement, and integration/acceptance/retrospective.
- Click a task title to create/open its DSH conversation in the current workspace and send the task details (project, owner, status, team, goal).
- All tasks of one project reuse the same conversation; different projects get separate conversations.
- The separate status button cycles **待开始 → 进行中 → 已完成** and updates progress without sending another message.
- Task status is live state: finishing a task updates project progress and, when the matching stage is **自动**, recalculates the best team for the new kickoff/delivery/review stage.
- Each project card shows members, start date, task assignees and the current status.
- Workspace projects and tasks persist in this browser; conversation IDs are stored with the project.

### 人才库 · Talent pool

- Every employee in one roster with role, department/team, level, current skills and skill level.
- Capacity is normalized to 100% for every employee; no availability filter, leave exception or low-capacity warning is shown.
- Search by name, role, team or skill; filter by department; sort by name or skill count.
- A **部门人数分布 / Department headcount** bar chart summarises the roster by department.
- Open a profile for all skills, strengths, growth areas and current focus.
- **编辑资料**: edit name, role, level, department, team, city, focus and skills; changes update the talent pool, org chart and future matching.
- Import/export actions sit beside the **人才库 / Talent pool** title, not in the global header.
- **新建员工**: create a roster entry with name, role, level, department, team, city, focus and optional skills; duplicates by name are rejected.
- Open an employee profile to remove them with a two-step confirmation; deletion also removes them from project member lists while keeping task assignee names as history.
- Import employees from CSV, TSV, JSON, Markdown tables or XLSX (first worksheet) — choose a file or drop it in; text files show a CSV preview before merging. Export the current roster, or restore the sample organization.
- People are color-coded by department; capacity is fixed at 100%.

### 组织架构 · Organization

- Department → team tree with headcount.
- Team roster, capacity (100%), skill coverage, and single-point skills held by only one person.
- **Drag a roster member onto a team** in the left tree to reassign their department/team for organization adjustments.
- An organization skill matrix (skills × teams) to see where capability is concentrated.

### 人才匹配 · Team matching

- Set a project name, team size, maximum people from one team, project stage, and required skills with a minimum level and weight.
- Matching now follows the project stage: auto-detected **kickoff / delivery / review** from task statuses, or set manually. The stage re-weights requirements — kickoff favours discovery/PM/design skills, delivery favours build skills, review favours acceptance/data skills.
- Matching evaluates combinations of people across the organization and returns **one best team**:
  **coverage 55% + depth 13% + availability 12% + balance 12% + synergy 8%**.
- The best team shows the score, per-requirement owner, capability gaps, single-point dependencies, department mix, remaining team capacity after the draw, and backup candidates.
- **Match improvement plan**: when capability depth is below **75%** or cross-coverage (synergy) is below **60%**, the result lists concrete measures: which skill owners to upskill (target level, estimated weeks, knowledge topics, training plan and resource-search links), which single-point skills need a backup owner, external/higher-level candidates from the talent pool, and collaboration mechanisms (two-person review and owner/backup handoff). If internal upskilling alone still misses the target, it says so and points to external reinforcement or requirement adjustment.
- **Requirement intelligence**: enter a one-line brief for the project. The plugin infers the required skills (including 文创设计, 供应链对接, 商品企划, 包装设计, 工厂打样), checks the current skill list, tags each as covered/missing/level-too-low, shows how many people in the talent pool reach the target level, and offers one-click **Add skills and rematch**. Missing skills also explain the role gap and recommended level/weight.
- **Cultural-creative workflow reference**: cultural-creative briefs show a five-step playbook based on the 文创实验-书签设计 / wenchuang-designer workflow: insight → at least 3 creative directions → deepen/recommend → manufacturability check → series extension. The one-line fast tasks follow this sequence (insight, 3 directions/hero view, manufacturability/sampling, extension/product pack).
- **Digital employees & training**: missing roles/skills can be auto-created as digital employees (文创设计, 包装设计, 商品企划, etc.). Factory / supply-chain personnel are kept as talent-pool reserves: they are excluded from matching and are not shown as missing items. All employees now share the same training plan: **技能提升** shows skill upgrade knowledge in an inline panel, and **一键培养** opens/creates the **工程师知识点培养** conversation, sends the upgrade knowledge points, and upgrades the employee to Lv.5. “检索资料” has been removed from training plans and improvement actions.
- **Production readiness for cultural-creative goods**: a high match score is not the same as delivery readiness. For cultural-creative / designed-goods projects the result adds a separate **制作效率与交付就绪** score and checks for a senior cultural-creative designer (文创设计 Lv.4+), factory/supply-chain liaison, merchandise planning and execution roles. It explains whether visual design exists but productization experience is missing, lists available candidates, and lets you add the missing role skills and rematch.
- **One-line fast workflow**: choose **一句话快反** (also recommended automatically for cultural-creative briefs). It skips formal kickoff review, per-item delivery breakdown, standalone product acceptance and retrospective, and generates four tasks: brief confirmation → factory-ready design goods & process notes → factory sampling handoff → product information pack handoff. The workspace/project shows the skipped steps and a shorter due date.
- The right sidebar has a **基础团队 / Base team** panel: configure up to eight regular project members. Matching starts from them and adds people only when the base membership cannot cover the project requirements; result members are tagged **基础** or **新增**. The base team persists and can be seeded from the current recommendation.
- Large organizations or large teams are pre-shortlisted by individual fit; the result header states how many candidates were actually evaluated. Recent matches are saved and can be reloaded.
- 中文：填项目名称、团队人数、同团队上限和所需技能（最低等级 + 权重），系统枚举整个组织的团队组合并只给出**一组最佳团队**；右侧栏可配置基础团队，匹配优先使用基础成员，基础成员覆盖不了需求时才新增人员，结果会标记「基础 / 新增」。
- 中文：当**能力深度低于 75%** 或**协同互补低于 60%** 时，结果会生成「匹配提升方案」：列出应提升的技能持有人、目标等级、参考周期、知识点、培养计划与资料检索入口；为单点技能安排 B 角；给出人才库中的高阶候选；并提示双人复核与 AB 角交接等协作机制。若内部提升后仍达不到目标线，会明确提示需要外部补强或调整需求。
- 中文：**需求智能识别**——填写项目名称和一句话需求，自动识别所需技能（含「文创设计 / 供应链对接 / 商品企划 / 包装设计 / 工厂打样」），标记已覆盖、缺失或等级不足，显示人才库达标人数，并提供「补齐技能并重新匹配」。
- 中文：**制作效率与交付就绪**——针对文创/设计商品项目，在综合匹配分之外单独评估制作效率，检查是否缺资深文创设计师（文创设计 Lv.4+）、工厂对接、商品企划等角色；即使已有视觉设计，也会指出是否缺少商品化经验，并给出候选人与补齐按钮。
- 中文：**一句话快反流程**——适合简单的一句话商品项目；省略正式立项评审、逐项交付拆解、独立验收和复盘，只生成「需求洞察 → 3 个创意方向与主视图 → 量产可行性检查与工厂打样 → 系列延展与商品资料包」四个任务，并显示更短的交期。
- 中文：**数字员工与技能提升**——缺失角色/技能可一键自动创建数字员工；工厂/供应链人员作为人才库储备，不参与匹配也不显示为缺失项。所有员工的培养计划统一为「技能提升」+「一键培养」；「检索资料」已移除。点击「技能提升」显示升级知识点；「一键培养」会打开或创建「工程师知识点培养」会话、发送知识点并将该员工升级至 Lv.5。

## Match training goals · 匹配培养需求

The separate **能力建设建议 / capability advice** cards are no longer shown in matching results or the org chart. Their training outcomes are kept in **人才库 → 员工档案 → 培养计划** instead:

- After a match, learners identified by capability gaps, single-point B-role backups, depth improvement and synergy improvement are synced into their employee training plan.
- The training panel shows a **匹配提升需求 / Match upgrade need** block with:
  - the source: capability gap, single-point backup, capability depth or cross-coverage;
  - the skill, current level → target level and estimated weeks.
- If the employee has no saved training plan, the required skill is added automatically; if a custom plan already exists, the goal stays visible with **纳入培养计划 / Add to training plan**.
- The planner uses the matched target level (not just “next level”), and shows target, weeks and three knowledge topics.
- Training plans and **技能资料检索 / skill research** remain available; no mentor recommendation is produced.

中文：匹配结果和组织架构里不再显示「能力建设建议」卡片；能力缺口、单点 B 角、能力深度和协同互补对应的培养需求会自动同步到「人才库 → 员工档案 → 培养计划」。如果员工已有自定义培养计划，会在培养计划中保留「匹配提升需求」并可直接纳入；培养计划会显示匹配要求的目标等级、参考周期和知识点，不再出现导师带教或外部导师建议。全部为本地规则计算，不调用模型。

## Training plan · 培养计划

Each employee profile has a training planner:

- **Import from the skill center**: reads the left-sidebar skill center catalog (`api/dsh-skill-explorer/list`) and lets you search and tick skills; current training skills stay visible and preselected, and a manual field suggests known skills when the center is not installed.
- **Quick add**: existing employee skills are shown as one-click chips before the skill center is opened.
- **Combine and remove**: random mix picks 1–3 skills; each skill can be removed or the pool cleared.
- **Vertical depth first**: the planner starts from the employee's strongest deepenable skill (Lv.3–4). It warns when the selection is lateral (more than one skill), a brand-new skill, or has a foundation below Lv.2, and offers a one-click switch back to vertical depth.
- A valid vertical plan shows target level, estimated weeks, and three knowledge topics; plans persist in this browser.
- Matching goals are synced into the employee's training plan and can override the generic “next level” target with the matched target level.
- Match improvement actions in 智能匹配 link directly into the employee's training plan.

## Skill upgrade · 技能提升

Training plans for all employees (human and digital) now share the same actions:

- **技能提升** opens the skill upgrade knowledge panel (current → target level, level-by-level topics, source note);
- **一键培养** creates/reuses the target employee's **工程师知识点培养** conversation, sends role, skill, level path and knowledge points, and upgrades the trained skill to Lv.5;
- “检索资料” has been removed from training plans and match improvement actions.

### v1.61.1：银色壳身图壳适配 + 微信双通道修复 + 制作者六项资料

- **图壳适配改为银色壳身**：移除奶油色印刷面板，保留手机本身的银色亮面壳背；只叠加用户图案（自动裁边、去白底、等比居中）。默认 380×440，可在弹层内 55%–145% 缩放 / 拖动 / 换色。
- **微信扫码双通道修复**：公网 Cloudflare 429 时自动切换 **localhost.run SSH 备用隧道**；手机页内联访问配置，口令门禁更快；公网入口支持一键开启、口令、30 分钟自动关闭。局域网新增 token 持久化、防火墙自检 / 一键修复、本机 LAN 自检，以及「局域网扫不开？切公网 HTTPS」按钮；Wi-Fi 隔离时直接提示切换或使用手机热点。
- **制作者入驻 6 项资料**：基础 3 项（昵称和头像、产品方向、店铺链接）+ 合作 3 项（回邮邮箱、参考报价、打样建议）；邮箱格式校验、卡片展示 mailto / 报价 / 打样建议。

| 银色壳身 · 晚安水母图壳成品 | 制作者入驻 · 邮箱 / 报价 / 打样建议 |
| :---: | :---: |
| ![银色壳身图壳成品](docs/screenshots/case-silver-jellyfish.png) | ![制作者六项资料与卡片](docs/screenshots/maker-onboarding-six-fields.png) |

| 公网分享 · localhost.run 备用隧道 + 口令 | 银色壳身空白备用模板 |
| :---: | :---: |
| ![公网分享备用隧道](docs/screenshots/public-share-fallback.png) | ![银色壳身空白模板](docs/screenshots/case-template-silver.png) |

## 桌面画板 · Creation Board（v1.61.1）

组织人才匹配新增的「桌面画板」标签页，把「想法 → 草图/语音/文字 → 优化提示词 → 概念作品 → 人才匹配 → 开工」收进同一个桌面插件。

### 能做什么
- **画板**：Canvas 直接画（鼠标 / 触控笔）；6 种颜色、笔刷大小、橡皮、撤销、清空。画板笔迹只作为你自己的概念作品底稿。
- **语音指令**：点击「语音指令」用浏览器 SpeechRecognition（zh-CN）实时转写到提示词；不支持/未授权时会明确提示改用文字，或聚焦输入框后按 Win+H 使用系统听写。
- **调用提示词增强插件**：按钮直接 POST 已安装的 dsh-prompt-rewriter 的 /api/prompt-enhance 路由（复用当前会话模型与规则）；显示 ruleSet；接口不可用时用内置六要素规则补齐并明确标注为「内置规则」，不会冒充插件结果。
- **概念作品**：本机 Canvas 程序化创作，支持「依据画板笔迹 + 提示词」或「仅用提示词」两种方式；按关键词绘制飞鸟 / 耳机包 / 碗具 / 抽象色块、刺绣意向与配色。允许不完美、允许抽象；不调用、不下载、不拼贴需求直达 / 创作者的产品图；可下载 PNG。
- **一键送入人才匹配并开工**：把优化后的提示词加入需求池 + 当前需求；自动构建技能要求（文创设计 / 视觉设计 / 商品企划 / 供应链对接 / 项目管理 / 需求分析等），从全人才库匹配并自动培养/创建缺口；创建项目并把画板概念图作为需求参考图；在需求审核与接单适配（≥80 分）通过后直接开工、进入工作区（默认 8 人、一句话快反、生成 4 个任务）。若未通过则打开预检弹窗提示补齐。

### 边界与验证
- 画板是组织人才匹配插件内的新标签页，不是独立 exe；在 DSH 桌面端中打开。
- 测试（隔离无头 Chrome + 插件代码）：画板落笔 4,347 像素；优化接口在 file:// 不可用时回退内置规则并标注；生成 410 KB 概念作品 PNG（画板笔迹 + 提示词）；一键送入后需求池 +1、工作区 +1 项目、已生成任务并进入工作区。
- 真实的语音识别需要麦克风权限与内置浏览器支持；真实提示词增强需要 DSH 中安装 dsh-prompt-rewriter 并选中可用模型（当前 profile 已安装 1.14.0）。本次隔离测试未实际连到该模型接口，已在界面标明回退状态。
- 概念作品是程序化抽象草图，不追求完美写实，也不会抓取需求直达创作者的图片素材。

| 桌面画板 · Creation Board | 一键送入并开工 · Intake to workspace |
| :---: | :---: |
| ![画板笔迹、优化提示词与基于笔迹生成的概念作品](docs/screenshots/canvas-board.png) | ![送入需求池、匹配并开工后的工作区项目](docs/screenshots/canvas-workspace.png) |
| 画一画或说出指令 → 调用提示词插件优化 → 生成抽象概念作品（不使用创作者产品图）。 | 一键送入需求池 + 人才匹配并开工；画板概念图自动成为项目参考图。 |

### v1.61.1：放大画板 / 自动跳转 / 最终成品确认

- **画板缩放**：工具栏提供 − / 百分比 / + / 适应窗口；50%–200%，放大后滚动视口查看，落笔坐标按实际缩放换算。
- **四步向导**：01 画板与指令 → 02 提示词优化 → 03 成品确认 → 04 送入匹配并开工。完成一项自动进入下一项：优化完成自动生成成品并跳到第 3 步；确认成品自动到第 4 步；送入后自动进入工作区。
- **最终成品确认闸门**：第 3 步展示大图最终成品与参数、优化来源、创作依据；必须点「确认这张成品 · 进入下一步」；未确认点第 4 步会被拦截。发送前同时校验 canvasConfirmed + canvasArtwork。修改提示词/重新生成/改标题数量预算都会清除确认状态。
- **界面**：步骤条、右侧创作进度摘要（步骤勾选、成品缩略图、状态）、第 4 步确认摘要与最终按钮。新增截图 canvas-send-confirm.png。

| 成品确认后 · 送入匹配并开工 |
| :---: |
| ![四步向导的最终确认与送入步骤：已确认的最终成品、参数摘要与确认无误按钮](docs/screenshots/canvas-send-confirm.png) |
| 只有用户确认最终成品后才会到达本步；确认无误才写入需求池、匹配并开工。 |

## 独立桌面小窗 · Desktop Canvas（v1.61.1）

除了 DSH 内的「桌面画板」标签页，新增独立 Electron 小窗版，真正放到 Windows 桌面使用：

- **桌面快捷方式**：桌面「桌面画板」快捷方式（目标：wscript.exe → D:\本机电脑查询\canvas-desktop\launch.vbs）；源码在 org-talent/desktop-canvas，运行时在 D:\本机电脑查询\canvas-desktop\runtime。
- **窗口**：无边框自绘标题栏，可拖动；支持「置顶 / 已置顶」、最小化、关闭、打开 DSH；自动记住窗口位置和大小。
- **功能**：与 DSH 画板一致的四步向导、50%–200% 缩放、画板、语音按钮（不可用时提示 Win+H 系统听写）、最终成品展示和确认闸门、PNG 保存。
- **提示词优化**：独立小窗使用与 DSH 插件回退一致的本地六要素规则（界面明确标注）；DSH 内的画板标签页仍直接调用 dsh-prompt-rewriter 的 /api/prompt-enhance。
- **DSH 桥接**：小窗在本机 127.0.0.1:17890 暴露队列（/pending、/ack、/health）；DSH 的「桌面画板」标签页每 1.6 秒轮询队列，读到请求后自动执行需求池 + 当前需求 + 全人才库匹配/自动培养 + 立项 + 适配通过后开工，并回 ack。桌面端会显示「等待 DSH 读取 / DSH 已接收并完成匹配开工」。
- 只有打开 DSH 的「组织人才匹配」面板才会读取队列；若没打开，需求留在队列，切到该面板后自动读取。DSH 版本需要 1.61.1。
- 作品仍只用你的画板笔迹与提示词做本机程序化创作，不读取、不下载、不复制需求直达创作者的产品图。
- 测试：Electron --smoke 通过（150% → 第 3 步自动成品 → 未确认拦截 → 确认后第 4 步 → 队列 pending=1）；模拟 DSH 轮询 ack ok=true 并创建项目；DMG 以外的 Windows 桌面快捷方式已创建。

| 独立桌面小窗 · Desktop Canvas |
| :---: |
| ![独立 Electron 桌面小窗：四步向导、已确认成品与等待 DSH 读取的桥接状态](docs/screenshots/canvas-desktop.png) |
| 桌面小窗保留画板缩放、成品确认闸门与本机桥接；DSH 画板标签页读取队列后自动匹配并开工。 |

### v1.61.1：白蓝浅色主题 + 自动加粗重点

- 桌面画板与 DSH 画板标签页统一改为**白色 + 蓝色浅色配色**：浅蓝渐变底、白色卡片、蓝色主按钮与激活步骤、深蓝文字；全部浅色，不再有深色块。
- 自动加粗重点：提示词预览新增「自动加粗重点：开/关」；开启时自动加粗分段标题（目标 / 输入 / 约束 / 输出 / 验收）、需求关键词（飞鸟、耳机包、紫色棉麻、刺绣、小嘴巴、大圆扣、滴胶亚克力、挂件、卡片、标签卡、全包、抽象、参考图等）和数量 / 预算 / 交期数字（蓝色加粗 + 浅蓝底纹）。
- 桌面小窗的成品确认、送入 DSH 摘要及 DSH 画板提示词预览同步生效；标题/按钮/输入词全面加粗，重点更突出。
- 新截图见 canvas-desktop.png。

| 白蓝浅色主题 · Light Blue Canvas |
| :---: |
| ![白色+蓝色浅色主题的桌面画板：深蓝标题、浅蓝底、蓝色按钮与自动加粗重点词](docs/screenshots/canvas-desktop.png) |
| 桌面小窗与 DSH 画板统一浅色白蓝；提示词关键词、数字自动加粗，重点一眼可见。 |

### v1.61.1：真正调用提示词插件 + 开放随机创作

- 澄清：DSH 画板标签页一直调用 dsh-prompt-rewriter；但独立桌面小窗此前只用了本地六要素模板（固定模板），已修正为通过桥接让 DSH 画板调用真实提示词插件，模型输出直接采用，不追加固定案例、风格或输出限制。
- DSH 画板优化失败时不再自动用模板覆盖原稿；提供明确标注的「备用：本地开放扩写」按钮，中性扩写，不写死品类 / 配色 / 输出格式。
- 桌面画板默认标题 / 数量 / 预算留空，不再预置飞鸟耳机包案例；示例仅作为可选草稿。
- 概念作品生成加入时间 + 随机种子、5 套随机配色与随机弧线 / 圆环 / 色块，同一提示词每次生成都不同；保留「画板笔迹 + 提示词」或「仅提示词」选择。
- 桌面版提示词优化需要 DSH 1.61.1+ 且「组织人才匹配」面板已打开；否则会明确报超时/不可用。

### v1.61.1：Windows 本地离线语音识别（修复 network 不可用）

- 桌面小窗不再使用 Chromium Web Speech（Electron 无 Google 语音凭据，会报 network 错误）；改为调用 Windows 自带的 System.Speech / SAPI 本地离线听写（zh-CN 识别器，默认 MS-2052-80-DESK）。
- 无需联网；支持连续说多句，边说边显示 partial，识别 final 自动追加进提示词输入框；可随时停止。
- 本地语音助手脚本：desktop-canvas/voice-listener.ps1；Electron 主进程 IPC 启动/停止并转发事件到渲染层。
- 语音失败时会显示具体原因（未检测到麦克风 / Windows 麦克风权限 / 语音引擎）；仍可用 Win+H 系统听写作为回退。

### v1.61.1：个人创作模式 · 不再要求生产指标

- 画板顶部新增「创作目的」：**个人创作 · 灵感实现（默认）** / 小批量生产。
- 个人创作模式不要求数量、预算、交期、品类，不预置任何案例；团队按创意方向、视觉与制作可行性协作，不按批量生产门槛审核或拦截。仍会完成需求池、团队匹配、立项与自动开工。
- 小批量生产模式保留数量 / 预算 / 交期，用于匹配量产团队与工序。
- 项目页对个人创作项目显示「不要求数量 / 预算 / 交期等生产指标」，不展示手作需求参数表单。
- 个人创作 intake 跳过数量 / 预算 / 交期 / 品类审核与 80 分接单适配门槛；只检查创意方向、创作底稿 / 参考图与交付物，技能匹配改用文创设计 / 视觉设计 / 需求分析 / 项目管理 / 商品企划。

| 个人创作模式 · Personal Creation |
| :---: |
| ![个人创作模式的桌面画板：创作目的切换为个人创作，成品步骤只显示不设数量/预算/交期等创作信息](docs/screenshots/canvas-personal.png) |
| 默认「个人创作 · 灵感实现」：不需要生产指标，仍可确认成品并送入团队立项开工。 |

### v1.61.1：按复杂度匹配团队人数（简单作品不再凑 8 人）

- 画板送入人才匹配时不再固定 8 人：按作品复杂度估算团队（4–8 人）。**手机壳、书签、卡片、单件小物等简单作品默认 4 人**；多件套/系列 +1；结构、量产、供应链、包装开发 +1；APP / 软件 / 智能硬件 / 电子 / 游戏 / AI 等复杂项目 +3；长需求或跨 3+ 品类再加分；封顶 8 人。
- 有技能缺口时最多再扩 1 人（此前可一路扩到 8 人）；步骤 4 的芯片改为「按复杂度匹配 · 预计 N 人团队」。
- 隔离测试：个人创作「月潮鲸歌 · 简单手机壳」→ 4 人团队（林小满、叶知秋、沈亦、江屿），自动立项开工，ack ok=true。
- 已存在的旧「月潮鲸歌」项目仍保留 8 人记录；新送入项目按新规则匹配。

### v1.61.1：Magic 品牌 Logo · 以 Magic 为本体的桌面画板

- 以 Magic 的肖像（暖灯书房阅读侧影）为 Logo 本体，设计「Magic 肖像印章」：白色圆章 + 蓝色双环 + 琥珀手绘弧线 + 四芒星 + 蓝色 M 徽章。
- 桌面画板：窗口图标 / 桌面快捷方式图标换成新 Logo；标题栏显示 Logo +「Magic 桌面画板」+「CREATION BOARD · BY MAGIC」；页面标题改为「Magic 桌面画板」，副标题改为「Magic 的创作空间」。
- DSH 画板标签页：页头内嵌 Magic Logo，kicker 改为「MAGIC'S CREATION BOARD」，标题改为「Magic 的桌面画板」。
- 品牌资产：logo-mark.png、logo-wordmark.png、icon.png、logo-mark-160.png（canvas-desktop 与 org-talent/desktop-canvas；docs/brand 同步存档）。
- Logo 仅用于界面品牌，不参与概念作品生成。

![Magic 桌面画板品牌字标：肖像印章 + Magic 的桌面画板](docs/brand/logo-wordmark.png)

| Magic 肖像印章 Logo |
| :---: |
| ![Magic 肖像印章：圆形肖像 + 蓝色双环 + 琥珀笔触 + 四芒星 + M 徽章](docs/brand/logo-mark.png) |

### v1.61.1：修复语音 E_ACCESSDENIED

- 原因：从 DSH 自动化环境启动的 Electron 实例继承受限运行环境，Windows SAPI 被拒绝访问（E_ACCESSDENIED）；从桌面快捷方式正常启动时语音助手可进入 ready（MS-2052-80-DESK · zh-CN）。
- 修复：请从桌面「桌面画板」快捷方式由 Explorer 重新打开画板后再使用语音；语音助手在受限环境下会明确提示重新从快捷方式打开，不再误导为麦克风设置问题。
- 语音仍为 Windows 本地离线 SAPI 识别，不联网。

### v1.61.1：SSE 实时桥接，修复「提示词增强插件暂不可用」

- 根因：桥接原本依赖后台 setInterval 轮询，DSH 被遮到后台/最小化时 Chromium 节流计时器，桌面端 45 秒等待超时。
- 修复：桌面桥接新增 SSE 端点 /events，队列变化即时推送；DSH 画板用 EventSource 立即拉取处理，轮询保留兜底，并增加 focus / visibilitychange 唤醒。
- 使用：首次需在 DSH 打开一次「组织人才匹配」面板；以后即使 DSH 在画板后面或被最小化，提示词插件优化与送入匹配仍可即时到达。
- 验证：SSE 端点返回 event: queue，/health listeners=1。

### v1.61.1：画板只显示在桌面小窗，不再出现在人才匹配插件

- 自 1.61.1 起，「组织人才匹配」插件的标签栏不再有「桌面画板」；画板界面只在独立桌面小窗中显示。
- 插件内仍保留不可见的后台桥接：在 DSH 左侧打开过「组织人才匹配」面板后，桌面画板可通过 SSE 桥接调用 dsh-prompt-rewriter 并送入需求池/工作区匹配立项开工（面板可保持在后台）。
- 桌面小窗文案改为提示打开「组织人才匹配」面板，不再提及插件内画板标签。

### v1.61.1：提示词插件延迟返回也会自动应用

- 根因：桌面端 45 秒硬超时后显示「提示词增强插件暂不可用」，但 DSH 实际已返回 ok:true 和优化提示词。
- 修复：登记 enhancePending，由桥接轮询持续检查 lastAck；结果无论多晚返回都会自动应用、进入成品确认并生成最终成品；18 秒后只提示仍在等待，不再误报不可用。
- 验证：模拟延迟 ack 自动进入第 3 步并生成成品；用户会话 lastAck 为 ok:true。

### v1.61.1：手机扫码多人共创 + 制作者三项入驻

#### 手机扫码多人共创
- 桌面画板右侧「多人共创 · 手机扫码」：显示局域网二维码、可复制链接、提交份数、刷新二维码；按提交时间排序存储（最早在前）。
- 手机扫码进入 Magic 手机创作页：手指绘画（6 色 / 笔刷 / 橡皮 / 撤销 / 清空）、昵称、灵感文字，提交后实时同步到电脑画板。
- 电脑端实时列表：`#1 · 昵称 · 时间 · 提示词 · 缩略图`；点击可预览并「载入到我的画板」继续编辑。
- 数据持久化：`.userdata/mobile-submissions.json`（按 submittedAt 排序，最多 60 份）；服务端口 17891（局域网，独立于 DSH 桥接 17890）。

| 手机创作页 · Mobile Co-creation |
| :---: |
| ![Magic 手机创作页：手指绘画、昵称、灵感、提交到电脑画板](docs/screenshots/mobile-coop.png) |

| 桌面画板 · 扫码多人共创 |
| :---: |
| ![桌面画板右侧多人共创二维码和按提交时间排序的手机作品列表](docs/screenshots/canvas-mobile.jpg) |

#### 需求直达 · 制作者只需三项信息
- 制作者入驻弹窗：①昵称和头像 ②产品方向 ③店铺链接；不再要求邮箱、起订量、产能、价格等大量信息。
- 闭环实验期店铺链接仅接受小红书（xiaohongshu.com / xhslink.com）；后续开放经官方实名认证的其他平台店铺。
- 新制作者保存在本机并显示在需求直达画廊，可访问其小红书店铺链接或移除。

### v1.61.1：二维码校核与连接修复

- 校核：QR 解码正确（jsQR 得到 http://172.17.114.130:17891/m/<token>）；服务监听 0.0.0.0:17891，本机经 LAN IP 访问正常。打不开优先排查 **Windows 防火墙** 与 **Wi-Fi 设备隔离**。
- 改进：二维码放大为 140px，新增「放大二维码」大图弹窗；新增「允许手机访问（防火墙）」按钮（UAC 提权添加 TCP 17891 入站规则）；新增排查说明与手机热点建议；Escape 优先关闭弹层。
- 若扫码后打不开：1) 手机和电脑同 Wi-Fi；2) 点防火墙按钮并在 UAC 选是；3) Wi-Fi 有设备隔离时，开手机热点让电脑连上，点「刷新二维码」用新地址。

### v1.61.1：微信扫一扫共创 + 每日提交前核查

- **微信扫一扫**：桌面端卡片改为「多人共创 · 微信扫码」，二维码旁标注「微信扫一扫」，并提供「放大微信二维码」；手机页识别微信环境（微信内 / 普通浏览器提示），同时为旧版微信内核加入 touch 事件回退，确保在微信里可以手指绘画。微信提示外部链接时点「继续访问」；打不开时先点「允许手机访问（防火墙）」，或复制链接发到微信文件传输助手打开。
- **每日核查**：新增 `scripts/daily-check.mjs`，命令行运行 `npm run daily:check`；检查语法、版本、资源、手机共创/微信扫码/三项入驻/桥接回检、敏感信息与临时目录等；GitHub Actions 也会在每次 push / PR 自动执行。
- 建议流程：每天完成工作 → `npm run daily:check -- --report ../release/daily-check-report.md` → 全部通过再提交 GitHub / 发布 tag。

### v1.61.1：提示词优化提速 · 即时初稿 + 插件后台精修

- 不再干等真实模型：点「调用提示词插件优化」后先立即用中性本地开放扩写生成 **即时初稿**（约 1 秒内进入成品确认），插件在后台精修；返回后自动替换为「DSH 提示词增强插件 · ruleSet · 用时 N 秒」并重新生成成品。
- 已确认/已送出的成品不会被延迟返回的插件结果覆盖；可点「取消插件精修（保留即时初稿）」。
- DSH 桥接调用 /api/prompt-enhance 改为携带当前活动会话 sessionId，跟随当前会话模型；想进一步提速可在 DSH「设置 → 提示词增强」固定更快的改写模型。
- 实测延迟 ack 自动替换、取消按钮、成品重绘均通过。

### v1.61.1：公网分享（任意网络扫码）+ 安全护栏

- 桌面画板多人共创新增 **局域网 / 公网分享 · 任意网络** 切换（默认关闭）：公网模式通过 HTTPS 临时隧道生成二维码，手机用 4G/5G 或其他 Wi-Fi 也能微信扫一扫打开画板；提交仍自动同步回电脑，并按提交时间排序。
- 自动通道：优先 localhost.run SSH 备用隧道（Windows 自带 OpenSSH），Cloudflare Quick Tunnel 备选；需要时把官方 `cloudflared.exe` 放到 `desktop-canvas/bin/`（不随包分发，见 `desktop-canvas/bin/README.md`）。
- 安全护栏：随机链接 token；6 位访问口令（手机页先输入电脑显示的口令）；口令错误 5 分钟最多 6 次；每 IP 每分钟最多 8 次提交；每次分享最多 30 份；30 分钟自动到期关闭；关闭 / 换链接 / 退出应用立即失效；链接与口令不落盘；仅开放手机创作页，不暴露 DSH 桥接端口；CSP / 禁止跨域 / 安全响应头。
- 实测：公网页面 200 + 口令闸门；错误口令与无口令提交被拒；正确口令 + 提交 200 并同步电脑；停止后隧道结束。

## 需求直达 · Direct commission（实验 01 · Magic 手作陶瓷碗具 + JiEDOU 文创定制）

人才匹配之后的第 7 个标签页：把已经做好 / 整理好的项目交付物，直接交给合适的手作创作者。当前实验开放 **2 位创作者**：

- **Magic**：手作陶瓷碗具（小红书号 6290089134，IP 属地 广东，62 关注 / 654 粉丝 / 1.5万 获赞与收藏，合作邮箱 2803613915@qq.com）；
- **JiEDOU**：文创定制 · 来图定制（小红书：JiEDOU文创定制【私信不回】，IP 属地 广东，12-05，630 赞 / 556 收藏 / 23 评论）。

> 实验公开页：<https://MagicMOl.github.io/dsh-org-talent/direct/>
>
> 插件入口：人才匹配 → **需求直达**。无需注册、无需绑定。

> **v1.61.1 流程变化**：
> 1. 插件「需求直达」只展示两位创作者的头像与产品方向；点击头像或卡片打开公开页；
> 2. 公开页**不再有需求表单**，需求方不需要填写任何东西；公开页 = 两位创作者展示 + 交付确认（创作者接受 / 婉拒）；
> 3. 需求方在 DSH 项目中完成制作、交付清单并上传项目交付文件后，点击 **一键适配创作者**；
> 4. 创作者在公开确认页接受后，项目交付文件自动打包为 ZIP 下载（送达创作者），需求方项目同步「需求匹配已完成」，流程结束。

### v1.61.1 起：一键闭环 + 需求审核 + 一页 PDF（当前行为）

- **一键适配并送达**：项目完成清单、通过需求审核后，点击一次即可：自动生成一页 PDF 交付清单 → 推荐直达（≥80 分）视为创作者自动接单 → 自动打包并下载 ZIP（含交付文件 / 参考图 / 一页 PDF）→ 项目显示「需求匹配已完成 · 交付文件已送达」。不弹新窗口、不填邮箱、不需要二次确认；不再显示「浏览器拦截新窗口」。
- **需求审核前置**：清单区新增「参考图（必填，最多 3 张）」与 6 项审核（品类 / 数量 / 预算 / 交期 / 参考图 / 交付文件）。审核未通过时，开始工作前弹窗会显示审核 4/6 等缺项并引导先补齐；一键送达按钮也会阻断并列出缺失项。
- **参考图贯穿交付**：参考图显示为缩略图，写入 参考图/ 目录与交付说明；公开确认页展示参考图；一页 PDF 内嵌参考图。
- **一页 PDF 交付清单**：点击「下载一页 PDF 预览」或一键送达时自动生成 **交付清单-一页版.pdf**（A4 单页：项目 / 创作者 / 100 分 / 需求参数 / 需求摘要 / 参考图 / 5 项清单 / 交付文件 / 确认）。无外部依赖、无后端，内容来自当前项目。
- 公开确认链接仍可从已完成状态点「复制公开确认链接」发给创作者查看；主流程不再依赖它。

### 创作者一 · Magic（手作陶瓷碗具）
- 头像 / 主页数据 / 3 张作品图来自用户提供的小红书主页截图；店铺资料为实验配置。
- 擅长品类：碗 / 杯 / 碗杯套装 / 其他陶瓷餐具；
- 4 件起、小批量上限 200 件；参考价 ¥120–480/件；制作周期 21–35 天；打样约 7 天；24 小时内回复；全国发货易碎加固；
- 合作邮箱：**2803613915@qq.com**；
- 能力 / 价格 / 周期为实验初始配置，最终以 Magic 邮件确认的报价、排期与打样为准。

### 创作者二 · JiEDOU（文创定制 · 来图定制）
数据整合自用户提供的小红书笔记截图「客定｜飞鸟 · 客户来图&我们做出」；头像与作品图由截图裁切。

- 账号：小红书 **JiEDOU文创定制【私信不回】**；IP 属地 广东；12-05；630 赞 / 556 收藏 / 23 评论；
- 简介：专注 IP 周边与礼品定制：耳机包、滴胶亚克力挂件、卡片与标签卡；来图定制，全包交付；
- **制作要求（整合自笔记）**：
  1. 定制内容：**耳机包 + 滴胶亚克力挂件 + 卡片 + 标签卡**；
  2. 耳机包：不同面料和工艺可选，来图定制；飞鸟采用**紫色棉麻面料 + 图案刺绣 + 小嘴巴单独拼接**，搭配**紫色大圆扣**；既是耳机包也是挂件；
  3. 滴胶亚克力挂件：可定制滴胶 / 普通亚克力，双面 / 单面；飞鸟滴胶亚克力做的是双面做法；文字滴胶亚克力 “Flee as a bird to your mountains” 为透色黑字单面做法；
  4. 卡片 + 标签卡：可定制外包装（卡头 + OPP 透明袋 / 标签卡 + 麻绳 / 背卡 + 自粘袋）；
  5. 定制数量：**简单款 300 个 / 复杂款 500 个起**（根据图案评估）；
  6. 整体货期：**打样 10–15 个工作日 / 大货 25–30 个工作日**；
  7. 定制模式：**全包（耳机包 + 挂扣 + 外包装）**；
- 价格：按图案与工艺评估，以打样报价为准（不设固定参考价）；
- 标签：文创定制 / 周边定制 / 礼品定制 / 活动礼品定制 / 公司礼品定制 / IP周边 / 应援周边；
- 联系：笔记账号显示「私信不回」；**合作邮箱直接填写第一位创作者 Magic 的邮箱：2803613915@qq.com**（两位创作者共用该邮箱）。

### 公开页：创作者展示 + 交付确认（无表单）
- 页面不包含 input / textarea / select / form：**需求方不需要填写任何需求**；
- 展示两位创作者的资料、作品图与制作要求；
- 正常打开：显示「这里不用填写任何需求」提示 + 两位创作者展示；
- 当 DSH 项目点击「一键适配创作者」后，会带一个交付包打开公开页（URL hash 中传输项目交付包）：
  - 显示目标创作者、项目名称 / 说明 / 品类 / 数量 / 预算 / 交期 / 适配度、5 项交付清单、交付文件列表；
  - 创作者点击 **接受并接收交付文件**：自动把交付清单、说明和所有交付文件打成 ZIP 下载，页面显示「需求匹配完成」；并通过 `postMessage` 通知打开此页的 DSH 项目；
  - 点击 **暂不接受**：页面提示已婉拒，并通知 DSH 项目；
  - 无需登录、无账号绑定；决策只记录在浏览器 localStorage（以 packageId 区分）。
- 交付包内容完全在浏览器里生成与解码，**不经过任何服务器**；没有共享后端、没有代发邮件、没有支付/担保。

### 如何开始实验（1.46）
1. 完全退出 DSH 后重开，进入人才匹配 → 成立手作 / 文创项目（或使用已有的项目），必要时先调整「手作需求参数」中的品类、数量、预算、交期；
2. 在项目导览展开项目（或工作区项目卡）完成 5 项「项目交付清单」，并上传 **项目交付文件**（最多 5 个，图片自动压缩；打包总计约 0.9MB 上限）；
3. 清单全部完成后，系统按品类 / 数量 / 预算 / 交期 / 定制要求分别评估 Magic 和 JiEDOU，推荐最佳匹配创作者（可点击另一张可选卡片切换）；点击 **一键适配创作者**；
4. 新窗口打开公开页的创作者确认页（无需填写）：由创作者点击「接受并接收交付文件」；浏览器自动下载交付包 ZIP，DSH 项目同步为「需求匹配已完成 · 交付文件已送达」；
5. 若浏览器拦截弹窗 / DSH 内无法打开外部窗口：
   - 点击「重新打开创作者确认页」或「复制交付包链接」发给创作者；
   - 或点击 **创作者已接受（实验）**：在插件内模拟接受并自动下载交付包 ZIP，同时记录送达；
6. 创作者婉拒时显示「暂未接受」，可点击「重新选择创作者」。

### 边界（本轮实验）
- 这是 **无后端的静态实验**：
  - 交付包通过 URL hash 传给公开页；文件不经过服务器；
  - `postMessage` 只在「由 DSH 项目打开确认页的同一个浏览器窗口」时自动回传接受状态；若创作者从别的设备 / 浏览器打开链接，可以在确认页接受并下载 ZIP，但 DSH 无法自动收到回传，需要需求方在项目中点「创作者已接受（实验）」确认；
  - 「送达」= 创作者在确认页接受后，浏览器自动下载交付包 ZIP（含清单 + 全部上传文件），且 DSH 项目标记已送达；不是平台自动向外部邮箱 / 仓库投递，也不保证真实创作者已实际查看；
  - JiEDOU 的邮箱与 Magic 相同（2803613915@qq.com）；其制作要求、数量 / 货期来自小红书笔记截图，价格与最终工艺以创作者确认为准；
  - 没有账号登录与创作者身份校验；实验验证的是交付清单 → 适配 → 接受 → 文件送达的完整交互链路，不验证真实履约率与支付。

## 项目交付清单 → 创作者适配（v1.61.1）

在**项目导览**展开项目、或**工作区**的项目卡里，新增「项目交付清单」与「一键适配创作者」流程。清单、适配状态与交付文件只保存在本机项目中。

### 项目交付清单
默认 5 项（可逐项勾选，也可「全部完成」）：
1. 需求确认：范围、数量 / 规模、预算与交期
2. 方案确认：方向、结构或视觉方案
3. 规格清单：规格、工艺 / 技术标准与交付物
4. 可行性检查：关键风险与替代方案
5. 交付资料包：最终稿、参考图与验收标准

### 交付文件
- 清单下方新增「项目交付文件」上传：最多 5 个，支持图片（自动压缩）、PDF / 文本 / 压缩包等（单文件 ≤ 5MB，打包总计约 0.9MB 上限，超出会跳过并提示）；
- 文件名、大小会显示在清单中，可单独移除；
- 创作者接受后，交付文件 + `00-交付说明.md`（含项目说明、交付清单、适配度）自动生成 ZIP 下载。

### 清单完成 → 双创作者匹配 → 一键适配
- 完成全部清单后，自动评估并推荐创作者：
  - Magic：碗 / 杯 / 碗杯套装 / 其他陶瓷餐具；
  - JiEDOU：耳机包 / 滴胶亚克力挂件 / 卡片 / 标签卡 / 耳机包 + 挂件 + 卡片 / 文创周边定制；
  - 其他品类显示「当前品类暂无匹配的手作创作者」，不虚构推荐；
- 项目可编辑**手作需求参数**：品类（两位创作者全部品类 + 其他品类）、数量、预算/件、期望交期；从项目标题 / 描述中预填数量、预算、周期（如「300 个」「30 件」「预算 200」「交期 30 天」），没识别到则用可修改的默认值（20 件 / ¥180 / 30 天）；
- 每位创作者按同一套 100 分规则评估：品类 40 / 数量 15 / 预算 20 / 交期 15 / 定制 10：
  - Magic：4–200 件、参考价 ¥120 起、21 天起；
  - JiEDOU：300–5000 件、无固定参考价（预算 20 分按图案报价给满）、25 天起；
  - 低于起订量有分数封顶（Magic 最高 74，JiEDOU 最高 58，标为暂不建议）；
  - 品类不在创作者能力内封顶 45（暂不建议），不推荐；
- 推荐区显示两位创作者的适配度、可接方向、待确认项；默认选中最佳匹配，可点击另一位可选创作者切换；**点击「一键适配创作者 · 名字」**：
  - 不弹表单、不要求填写邮箱 / 文字；
  - 生成待确认交付包（packageId、适配度、品类 / 数量 / 预算 / 交期、清单快照、交付文件数）；
  - 打开公开页创作者确认页；状态显示「交付包已生成 · 等待 X 接受」，可重新打开、复制交付包链接；
  - 创作者接受（公开页按钮或插件内「创作者已接受（实验）」）：自动打包并下载 ZIP，状态更新为 **需求匹配已完成 · 交付文件已送达**，流程结束；
  - 婉拒后可「重新选择创作者」。
- 无需填写邮箱 / 回邮地址：旧版 1.45 的「与创作者适配」弹窗与邮件输入已退出主流程。

### 开前接单适配（避免团队做多余的事）
- 对涉及手作 / 文创 / 陶瓷的项目，点击项目或项目团队的**开始工作**时，不直接开工，先弹出「开始工作前 · 创作者接单适配」：
  - 自动选最佳创作者（Magic 或 JiEDOU），展示其适配分、品类 / 数量 / 预算 / 交期、适配理由与风险；
  - 分数 ≥80（推荐直达）：主按钮「适配通过 · 开始工作」；
  - 分数 60–79 或 <60（可沟通 / 暂不建议）：提示当前需求与该创作者接单能力不完全匹配，建议先调整；提供「先去完善需求 / 交付清单」与「仍然开始工作」；
  - 品类 / 起订量不匹配时封顶（品类不符最高 45；低于起订量按创作者规则封顶），避免直接开工后才发现没人能接；
  - 非手作 / 陶瓷 / 文创项目（如软件、Agent）跳过接单预检，直接开始工作；
- 项目展开后的交付清单区显示两位创作者的开前适配分（如「Magic 100 · 推荐直达」「JiEDOU 58 · 暂不建议」）；
- 创作者能力仍为实验配置：JiEDOU 简单款 300 / 复杂款 500 起，打样 10–15 个工作日 / 大货 25–30 个工作日，全包模式；Magic 为 4–200 件、¥120–480/件、21–35 天、约 7 天打样。

### v1.61.1：工作流简化与闭环修复
- **需求审核**：项目新增 referenceImages（最多 3 张）与 6 项审核：品类、数量、预算、交期、参考图、交付文件；审核卡显示 ✓ / ! 与缺失说明；预检弹窗与一键送达都以审核通过为前提。
- **一页 PDF**：项目清单区可「下载一页 PDF 预览」；点击一键送达时自动生成并附带。PDF 为 A4 单页，包含项目、创作者、适配度、参数、需求摘要、参考图、5 项清单、交付文件与确认。
- **一键闭环**：一键适配并送达 = 生成 PDF + 推荐直达自动接单 + 自动 ZIP 下载 + 标记送达；没有 window.open、没有 postMessage 依赖，也没有等待人工确认的中间态。公开确认页仅作为可选的人工链接（已完成状态可复制）。
- **参考图进入交付包**：ZIP 增加 参考图/ 目录与交付说明中的参考图列表；公开确认页展示参考图。
- 参考图缺失 / 交付文件缺失时，预检弹窗显示「需求审核 · 4/6」，主按钮变为「先去补齐参考图 / 需求」；一键按钮禁用并列出缺项。

> 旧版 1.45 的「需求直达」复杂表单、实验台账与邮件适配输入已从当前流程移除；公开页旧版需求表单也已替换为「创作者展示 + 交付确认」。历史需求记录不会迁移到 1.46 流程。

## Project team · 项目团队

After matching, the **项目团队** module shows the recommended team, goal, covered requirements, current stage, task completion and capacity. **立项并跟踪** saves the team as a local project; **开始工作** creates the workspace project and assigns tasks to members; **记录反馈** opens one paste box whose text is parsed into **成果 / 卡点 / 难点 / 变更点**, with a dated feedback history that also feeds the project alert bar and project outcomes. Feedback and workspace tasks stay in this browser and are kept separately for each distinct goal + member combination.

### v1.61.1：按实际需求匹配 + 自动补齐人才
- **不再锁死基础团队**：旧 baseTeamIds 默认被忽略（仅显式锁定 plan.lockBaseTeam 时才作为硬约束），每次匹配从全人才库按当前需求筛选。
- **相邻能力匹配**：同名技能优先；相邻 / 可迁移能力按比例折算（如 需求分析↔产品规划↔商品企划、文创设计↔视觉设计↔包装设计、供应链对接↔项目管理↔工厂打样），让候选人不再因技能名不同被硬性排除。
- **自动应用需求识别**：点击开始匹配时，自动把需求识别出的缺失 / 偏低技能要求并入匹配清单（例如自动补齐「需求分析 Lv.3」），无需手动点「补齐技能并重新匹配」。
- **自动培养 / 创建**：最佳团队仍存在能力缺口时，自动优先培养有相邻能力的现有员工（提升至最低要求，并写入培养记录与目标）；无合适人选时自动创建对应的数字员工；若仍缺人，在团队人数上限（默认 4，最高 8）内自动扩充团队后重算。提示会说明培养 / 创建了谁与最终团队分数。
- 匹配 UI 隐藏了历史「基础团队」面板，避免误以为必须沿用旧团队。

## How matching works · 匹配方式

1. Individual fit ranks the candidate pool; if the pool is small enough, every employee is used, otherwise a shortlist is taken (best per department first, then by fit).
2. Every combination of the requested team size is checked against the per-team limit.
3. Each team gets a 0–99 score from the five weighted dimensions above, with coverage measured against the weighted requirements.
4. Near-duplicate teams are removed so the three options are meaningfully different.

Weeks/duration is not part of the model; staffing is scored on skills, availability, balance and synergy. All calculations run locally in the page; no model call is made.

## Data & privacy · 数据与隐私

- Employee data, training plans, project teams, tasks, requirement pool, desktop memos, feedback and match history are stored in this browser's `localStorage`.
- CSV/TSV/JSON/Markdown/XLSX import and CSV export move data only through the file the user chooses.
- **Skill research** sends only the typed keyword to `api.github.com`; no employee data is sent.
- **Workspace task conversations** are explicit user actions: clicking a task sends its task/project/team details to a DSH conversation, which follows the workspace's agent and model settings. **Feedback paste parsing** runs locally with deterministic rules and is never sent to a model. Other calculations run locally, with no telemetry.
- Clearing site data or using another browser loses locally stored employees; export CSV as a backup.

## Limitations · 限制

- The built-in 26-person organization is fictional demo data.
- Matching is a deterministic local heuristic, not an AI judgement; it supports decisions rather than making them.
- CSV import merges by name: an employee with the same name is overwritten.
- The talent pool is single-browser, not a shared HR database.
- The organization chart uses the flattened department/team fields from the roster; it does not model a multi-level reporting line.
- Skill research needs internet access; the public GitHub search API is rate-limited (10 requests/minute unauthenticated). A GitHub repository is not a validated competency — **补到技能** adds it at Lv.1 for a human to review.
- Project feedback is local to this browser; it does not sync across devices.
- Task conversations require the running DSH workspace/session services. If they are unavailable, the plugin opens a workspace draft with the task text instead.
- If a project's conversation was archived or removed, the next task click creates a new conversation and updates the project's stored conversation ID.

## Development · 开发

- `client.js` is the browser half (React through the Module Loader, all styles in the bundled CSS string).
- `index.js` is an empty Host half; the bundle patch is `cordis.patch.yml`.
- `locale/*.json` provides plugin-page metadata; `docs/` holds the detail illustration.
- `npm pack --dry-run` shows the published file set.

## Publish to a market · 发布

The package is npm-ready and also ships a GitHub Release tarball. The public repository is <https://github.com/MagicMOl/dsh-org-talent>; install from [v1.61.1](https://github.com/MagicMOl/dsh-org-talent/releases/tag/v1.61.1), and see [`PUBLISHING.md`](PUBLISHING.md) for the community-market catalog entry.

## License

MIT. See [LICENSE](LICENSE).
