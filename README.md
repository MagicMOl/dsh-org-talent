# Org Talent Match · 组织人才匹配

> 在线项目页 / Project page: https://MagicMOl.github.io/dsh-org-talent/
>
> 交互原型 / Interactive prototype: https://MagicMOl.github.io/dsh-org-talent/prototype/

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
| ![员工培养计划：匹配提升需求、目标等级、周期、知识点，以及已纳入当前培养计划的匹配提升计划](docs/screenshots/training.png) |
| 匹配后，能力缺口、单点 B 角、能力深度和协同互补的培养需求会同步到员工培养计划；即使已有自定义计划，也会显示「匹配提升需求」并可一键纳入。 |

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
| 缺失角色可自动创建数字员工；数字员工的「检索资料」替换为「技能提升」并展示升级知识，另有「一键培养」。 | 一键培养会打开「工程师知识点培养」会话、补充升级知识点，并将数字员工升级至最高级 Lv.5。 |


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
- **Digital employees & training**: missing roles/skills can be auto-created as digital employees (文创设计, 包装设计, 商品企划, etc.). Factory / supply-chain personnel are kept as talent-pool reserves: they are excluded from matching and are not shown as missing items. Digital employees replace “检索资料” with **技能提升** (shows skill upgrade knowledge in an inline panel), and add **一键培养**: it opens/creates the **工程师知识点培养** conversation, sends the upgrade knowledge points, and upgrades the employee to Lv.5.
- **Production readiness for cultural-creative goods**: a high match score is not the same as delivery readiness. For cultural-creative / designed-goods projects the result adds a separate **制作效率与交付就绪** score and checks for a senior cultural-creative designer (文创设计 Lv.4+), factory/supply-chain liaison, merchandise planning and execution roles. It explains whether visual design exists but productization experience is missing, lists available candidates, and lets you add the missing role skills and rematch.
- **One-line fast workflow**: choose **一句话快反** (also recommended automatically for cultural-creative briefs). It skips formal kickoff review, per-item delivery breakdown, standalone product acceptance and retrospective, and generates four tasks: brief confirmation → factory-ready design goods & process notes → factory sampling handoff → product information pack handoff. The workspace/project shows the skipped steps and a shorter due date.
- The right sidebar has a **基础团队 / Base team** panel: configure up to eight regular project members. Matching starts from them and adds people only when the base membership cannot cover the project requirements; result members are tagged **基础** or **新增**. The base team persists and can be seeded from the current recommendation.
- Large organizations or large teams are pre-shortlisted by individual fit; the result header states how many candidates were actually evaluated. Recent matches are saved and can be reloaded.
- 中文：填项目名称、团队人数、同团队上限和所需技能（最低等级 + 权重），系统枚举整个组织的团队组合并只给出**一组最佳团队**；右侧栏可配置基础团队，匹配优先使用基础成员，基础成员覆盖不了需求时才新增人员，结果会标记「基础 / 新增」。
- 中文：当**能力深度低于 75%** 或**协同互补低于 60%** 时，结果会生成「匹配提升方案」：列出应提升的技能持有人、目标等级、参考周期、知识点、培养计划与资料检索入口；为单点技能安排 B 角；给出人才库中的高阶候选；并提示双人复核与 AB 角交接等协作机制。若内部提升后仍达不到目标线，会明确提示需要外部补强或调整需求。
- 中文：**需求智能识别**——填写项目名称和一句话需求，自动识别所需技能（含「文创设计 / 供应链对接 / 商品企划 / 包装设计 / 工厂打样」），标记已覆盖、缺失或等级不足，显示人才库达标人数，并提供「补齐技能并重新匹配」。
- 中文：**制作效率与交付就绪**——针对文创/设计商品项目，在综合匹配分之外单独评估制作效率，检查是否缺资深文创设计师（文创设计 Lv.4+）、工厂对接、商品企划等角色；即使已有视觉设计，也会指出是否缺少商品化经验，并给出候选人与补齐按钮。
- 中文：**一句话快反流程**——适合简单的一句话商品项目；省略正式立项评审、逐项交付拆解、独立验收和复盘，只生成「需求洞察 → 3 个创意方向与主视图 → 量产可行性检查与工厂打样 → 系列延展与商品资料包」四个任务，并显示更短的交期。
- 中文：**数字员工与技能提升**——缺失角色/技能可一键自动创建数字员工；工厂/供应链人员作为人才库储备，不参与匹配也不显示为缺失项。数字员工的「检索资料」改为「技能提升」，点击显示升级知识点；「一键培养」会打开或创建「工程师知识点培养」会话、发送知识点并将该员工升级至 Lv.5。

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

## Skill research · 技能资料检索

“检索资料” (in a training plan or a match improvement action) opens a search dialog for the target employee:

- searches the skill center catalog and public GitHub repositories at the same time;
- shows source, description, stars and language for GitHub results;
- **加入培养** adds a result to that employee's training plan; **补到技能** adds it to the profile at Lv.1;
- a direct **在 GitHub 中搜索** link is available as a fallback if the API is unavailable.

Only the search keyword is sent to GitHub; employee names, skills and feedback are not included.

## Project team · 项目团队

After matching, the **项目团队** module shows the recommended team, goal, covered requirements, current stage, task completion and capacity. **立项并跟踪** saves the team as a local project; **开始工作** creates the workspace project and assigns tasks to members; **记录反馈** opens one paste box whose text is parsed into **成果 / 卡点 / 难点 / 变更点**, with a dated feedback history that also feeds the project alert bar and project outcomes. Feedback and workspace tasks stay in this browser and are kept separately for each distinct goal + member combination.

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

The package is npm-ready and also ships a GitHub Release tarball. The public repository is <https://github.com/MagicMOl/dsh-org-talent>; install from [v1.41.0](https://github.com/MagicMOl/dsh-org-talent/releases/tag/v1.41.0), and see [`PUBLISHING.md`](PUBLISHING.md) for the community-market catalog entry.

## License

MIT. See [LICENSE](LICENSE).
