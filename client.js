/* Org talent matching — client half.
 * A full main panel plus its left-sidebar entry. Data is demo/imported and
 * kept in this browser; nothing leaves the page.
 */
window.__ModuleLoader__.load({
  id: 'dsh-org-talent',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useMemo, useEffect, useCallback, useRef } = React

    const PANEL_ID = 'org-talent'
    const NS = 'orgTalent'
    const LS_KEY = 'dsh-org-talent/v1'

    const DEPT_ORDER = ['产品与设计中心', '研发中心', '增长中心', '客户成功']

    const DICTS = {
      zh: {
        'panel.label': '人才匹配',
        'page.title': '组织人才匹配',
        'page.subtitle': '从项目需求出发，连接人才库与全组织匹配',
        'tab.project': '项目导览',
        'tab.talent': '人才库',
        'tab.workspace': '工作区',
        'tab.pool': '需求池',
        'tab.org': '组织架构',
        'tab.match': '人才匹配',
        'tab.direct': '需求直达',
        'pool.kicker': '需求资产',
        'pool.title': '需求池',
        'pool.hint': '维护可复用的需求；可引用到当前项目需求，或引用到某个项目。',
        'pool.count': '{n} 条需求',
        'pool.name': '需求名称',
        'pool.namePlaceholder': '例如 数据分析、React',
        'pool.min': '最低等级',
        'pool.weight': '权重',
        'pool.note': '备注',
        'pool.notePlaceholder': '可选：说明、验收标准或适用场景',
        'pool.add': '添加到需求池',
        'pool.added': '已添加需求“{name}”',
        'pool.needName': '请先填写需求名称',
        'pool.duplicate': '需求池中已有同名需求',
        'pool.referenceTarget': '引用到项目',
        'pool.referenceHint': '每条需求可加入当前需求，或引用到所选项目',
        'pool.noProjects': '还没有项目，先立项',
        'pool.inPlanBadge': '当前需求',
        'pool.inPlan': '已在当前需求',
        'pool.addPlan': '加入当前需求',
        'pool.addProject': '引用到项目',
        'pool.levelWeight': '最低 Lv.{min} · 权重 {weight}',
        'pool.usedBy': '{n} 个项目引用',
        'pool.delete': '删除需求',
        'pool.empty': '需求池为空',
        'pool.emptyHint': '添加常用需求，之后可在项目导览和项目中复用。',
        'pool.alreadyPlan': '“{name}”已在当前需求中',
        'pool.addedPlan': '已把“{name}”加入当前需求',
        'pool.alreadyProject': '“{name}”已在项目“{project}”中',
        'pool.duplicateDevelopment': '“{name}”已在项目“{project}”的需求或开发任务中，无需重复开发。',
        'pool.addedProject': '已把“{name}”引用到项目“{project}”',
        'pool.removed': '已从需求池删除“{name}”',
        'pool.summaryCount': '{projects} 个项目 · {n} 条需求',
        'pool.byProjectTitle': '按项目查看需求',
        'pool.byProjectHint': '点击项目展开查看该项目的需求；需求仍可在当前需求和项目之间复用。',
        'pool.projectReqCount': '{n} 条需求',
        'pool.projectMembers': '{n} 人',
        'pool.projectProgress': '任务 {done}/{total}',
        'pool.projectOnlyBadge': '项目需求',
        'pool.projectNoReq': '这个项目还没有需求记录。',
        'pool.addFromPool': '从需求池添加：',
        'pool.addProjectPlaceholder': '选择要加入的池需求',
        'pool.openProject': '查看项目导览',
        'pool.noProjectGroups': '还没有已立项的项目',
        'pool.noProjectHint': '在人才匹配中完成匹配并点击「立项并跟踪」后，这里会按项目展示需求。',
        'pool.goMatch': '去人才匹配',
        'pool.unassignedTitle': '未归属项目的池需求',
        'pool.unassignedHint': '这些需求还没有被任何项目引用；可加入当前需求，或引用到所选项目。',
        'workspace.title': '工作区',
        'workspace.hint': '已启动项目与成员任务；点任务可切换状态。',
        'workspace.count': '{n} 个进行中项目',
        'workspace.empty': '还没有开始的项目。',
        'workspace.emptyHint': '到「项目导览」的项目团队行点「开始工作」，系统会创建项目并按技能分配任务。',
        'workspace.back': '返回项目导览',
        'workspace.started': '已开始「{name}」，任务已分配。',
        'workspace.already': '这个项目已经在工作区中了。',
        'workspace.progress': '{done}/{total} 已完成',
        'workspace.startedAt': '启动于 {date}',
        'workspace.unassigned': '待分配',
        'workspace.toggle': '{title} · 当前{status}；点击切换状态',
        'workspace.toggleHint': '点击任务切换：待开始 → 进行中 → 已完成',
        'workspace.taskHint': '点击任务在左侧工作区创建/打开团队对话；右侧状态按钮切换进度。',
        'workspace.chatOpen': '打开团队对话处理 {title}',
        'workspace.chatHint': '打开团队对话',
        'workspace.chatProject': '项目',
        'workspace.chatOwner': '负责人',
        'workspace.chatStatus': '当前状态',
        'workspace.chatTeam': '团队成员',
        'workspace.chatGoal': '项目目标',
        'workspace.chatInstruction': '请与团队成员协作推进这个任务，完成后更新任务状态并记录成果。',
        'workspace.chatSent': '已把“{name}”的任务发送到工作区对话。',
        'workspace.chatDraft': '已在工作区打开对话并填入任务信息。',
        'workspace.chatUnavailable': '工作区服务不可用，无法创建对话。',
        'workspace.syncHint': '任务状态会实时同步到匹配阶段与项目进度。',
        'workspace.chatFailed': '发送任务到工作区对话失败，请重试。',
        'workspace.task.kickoff': '需求对齐与验收标准',
        'workspace.task.deliver': '交付：{skill}（≥Lv.{min}）',
        'workspace.task.review': '联调、验收与复盘',
        'workspace.task.acceptance': '产品验收：需求与成果校核',
        'workspace.task.todo': '待开始',
        'workspace.task.doing': '进行中',
        'workspace.task.done': '已完成',
        'talent.title': '人才库',
        'talent.hint': '搜索、筛选并查看员工档案；培养计划与技能补充也在这里。',
        'talent.count': '{n} 名员工',
        'guide.title': '项目导览',
        'guide.kicker': '项目总览',
        'guide.hint': '从项目需求出发，查看当前团队、项目进度与预警。',
        'guide.current': '当前项目需求',
        'guide.kicker': '项目导览 · PROJECT GUIDE',
        'guide.requirements': '{n} 项技能需求 · 目标 {size} 人',
        'guide.topRequirement': '最高优先级需求',
        'guide.weight': '权重 {n}',
        'guide.showAll': '展开全部 {n} 项',
        'guide.hideAll': '收起',
        'guide.warnings': '项目预警',
        'guide.warningsHint': '卡点、难点与变更点；点击预警可展开对应项目',
        'guide.warningCount': '{n} 条预警',
        'guide.warningProject': '项目',
        'guide.warningUpdated': '最近更新',
        'guide.warningSummary': '预警摘要',
        'guide.warningSummaryHint': '每类显示一条代表预警；点击矩阵数字查看全部',
        'guide.warningDetailHint': '点击条目在项目进度中查看',
        'guide.warningAll': '全部',
        'guide.warningBack': '返回摘要',
        'guide.noWarnings': '当前没有预警',
        'guide.noWarningsHint': '需求变更、反馈卡点或项目风险会出现在这里。',
        'guide.warnBlockers': '卡点',
        'guide.warnDifficulties': '难点',
        'guide.warnChanges': '变更点',
        'guide.none': '暂无',
        'guide.progress': '项目进度',
        'guide.progressHint': '每个项目的完成度、周期与起止时间',
        'guide.projectCount': '{n} 个项目',
        'guide.totalProjects': '全部项目',
        'guide.activeProjects': '进行中',
        'guide.avgProgress': '平均进度',
        'guide.cycle': '周期 {n} 天',
        'guide.cyclePending': '周期 未开始',
        'guide.startAt': '开始 {date}',
        'guide.endAt': '结束 {date}',
        'guide.stagePreview': '阶段成果预览',
        'guide.deliveryStage': '需求交付',
        'guide.deliveryDone': '{n}/{total} 已完成',
        'guide.outcomePreview': '最新成果',
        'guide.memberProgress': '成员完成情况',
        'guide.noTasks': '尚未开始任务',
        'guide.notStarted': '未开始',
        'guide.warn.overdue': '已超过计划结束时间 {n} 天',
        'guide.warn.unassigned': '存在未分配负责人的任务',
        'guide.warn.noMembers': '项目没有团队成员',
        'guide.warn.skillGap': '{skill} 需 Lv.{min}，团队最高 Lv.{best}',
        'guide.warn.lowCapacity': '{name} 可投入仅 {n}%',
        'guide.warn.requirementChanged': '当前需求已变更，项目仍按旧需求执行',
        'guide.warn.feedbackAdjust': '反馈调整：{text}',
        'role.algorithmEngineer': '算法工程师',
        'role.frontendEngineer': '前端工程师',
        'role.backendEngineer': '后端工程师',
        'role.dataEngineer': '数据工程师',
        'role.productManager': '产品经理',
        'role.designer': '设计师',
        'role.qaEngineer': '测试工程师',
        'role.devopsEngineer': '运维工程师',
        'demand.edit': '编辑需求',
        'demand.title': '编辑当前项目需求',
        'demand.hint': '修改项目名称、目标和技能要求；可保存并同步到需求池。',
        'demand.name': '项目名称',
        'demand.goal': '项目目标',
        'demand.goalPlaceholder': '可选：说明项目要达成的结果',
        'demand.size': '目标人数',
        'demand.skills': '技能要求',
        'demand.addSkill': '添加技能',
        'demand.skill': '技能名称',
        'demand.skillPlaceholder': '输入或选择技能',
        'demand.min': '最低等级',
        'demand.weight': '权重',
        'demand.weightValue': '权重 {n}',
        'demand.remove': '移除技能',
        'demand.save': '保存',
        'demand.saveSync': '保存并同步到需求池',
        'demand.saved': '当前项目需求已保存。',
        'demand.synced': '当前项目需求已保存，并同步到需求池。',
        'demand.empty': '至少保留一项技能需求。',
        'demand.duplicate': '技能需求不能重复。',
        'guide.defaultTeam': '默认团队配置',
        'guide.topTeam': '当前推荐团队',
        'guide.missingRoles': '缺口与角色建议',
        'guide.missingRole': '欠缺{role}',
        'guide.gapRequirement': '{skill} ≥Lv.{min} · 当前最高 Lv.{best}',
        'guide.gapRole.supply': '供应链 / 工厂对接',
        'guide.gapRole.cultural': '资深文创设计师',
        'guide.gapRole.merchandise': '商品企划',
        'guide.gapRole.packaging': '包装设计师',
        'guide.covered': '团队已覆盖全部需求',
        'guide.relatedRole': '相关角色',
        'guide.topMeta': '{n} 人 · 覆盖 {coverage}%',
        'guide.noTop': '还没有匹配结果，先到人才匹配生成团队。',
        'guide.openMatch': '查看匹配',
        'guide.goMatch': '去人才匹配',
        'guide.goTalent': '人才库',
        'guide.projects': '项目团队',
        'guide.projectsHint': '已立项团队与反馈进度',
        'guide.filterProject': '检索项目',
        'guide.noMatchingProjects': '没有匹配的项目',
        'guide.filterHint': '清空检索可查看全部项目',
        'guide.outcomes': '项目成果',
        'guide.outcomeCount': '{n} 项成果',
        'guide.noOutcomes': '暂无项目成果',
        'guide.recentProjects': '近期项目',
        'guide.recentProjectsHint': '按最近更新时间排序',
        'guide.projectUpdated': '更新于 {date}',
        'guide.noRecentProjects': '还没有项目',
        'guide.noRecentProjectsHint': '立项后项目会出现在这里。',
        'guide.recent': '最近匹配',
        'guide.recentHint': '点击记录恢复当时需求',
        'guide.historyMeta': '{n} 人 · {score} 分',
        'guide.noProjects': '还没有立项的项目团队。',
        'guide.noProjectsHint': '完成匹配后，在结果页点「立项并跟踪」。',
        'guide.noHistory': '还没有匹配记录。',
        'workbench.status': '已整合 {n} 名员工 · 数据只保存在本机浏览器',
        'workbench.import': '导入员工',
        'workbench.export': '导出 CSV',
        'workbench.reset': '恢复示例数据',
        'workbench.search': '搜索姓名、职位、团队或技能',
        'workbench.allDepts': '全部部门',
        'workbench.available': '只看现在可投入 ≥ 50%',
        'workbench.sort': '排序',
        'sort.name': '按姓名',
        'sort.available': '按可投入',
        'sort.skills': '按技能数',
        'stat.people': '员工',
        'stat.teams': '团队',
        'stat.skills': '技能项',
        'stat.capacity': '可投入',
        'stat.capacityUnit': 'FTE',
        'stat.detail.peopleHint': '按部门查看人员、团队与平均可投入。',
        'stat.detail.teamsHint': '点击团队进入组织架构查看名册与技能覆盖。',
        'stat.detail.skillsHint': '点击技能在员工中筛选；这里按掌握人数排序。',
        'stat.detail.capacityHint': '按部门查看可投入 FTE，并列出低于 50% 的员工。',
        'stat.detail.deptMeta': '{teams} 个团队 · {people} 人 · 平均可投入 {avg}%',
        'stat.detail.teamMeta': '{people} 人 · 平均可投入 {avg}% · {singles} 个单点',
        'stat.detail.skillMeta': '{holders} 人 ≥Lv.3 · 平均 Lv.{avg} · 最强 {name}',
        'stat.detail.capacityMeta': '{fte} FTE · 平均可投入 {avg}%',
        'stat.detail.lowTitle': '可投入偏低',
        'stat.detail.lowHint': '低于 50%，点击查看员工档案。',
        'stat.detail.lowNone': '没有低于 50% 的员工。',
        'stat.detail.teamOpen': '打开团队',
        'stat.detail.skillFilter': '在员工中筛选该技能',
        'chart.projectStatus': '项目状态分布',
        'chart.progressDistribution': '项目进度分布',
        'chart.departmentDistribution': '部门人数分布',
        'chart.projectCount': '{n} 个项目',
        'chart.peopleCount': '{n} 名员工',
        'chart.projects': '项目',
        'chart.zero': '0%',
        'chart.low': '1–49%',
        'chart.mid': '50–99%',
        'chart.done': '100%',
        'stat.detail.close': '关闭详情',
        'stat.detail.open': '点击查看详情',
        'employee.available': '可投入 {n}%',
        'employee.skills': '当前技能',
        'employee.updated': '技能更新',
        'employee.focus': '现在在做',
        'employee.profile': '员工档案',
        'employee.viewTeam': '查看所属团队',
        'employee.strengths': '强项',
        'employee.growth': '待提升',
        'employee.none': '暂无技能记录',
        'employee.dept': '部门',
        'employee.team': '团队',
        'employee.level': '职级',
        'employee.city': '城市',
        'employee.joined': '加入',
        'employee.lead': '负责人',
        'employee.create': '新建员工',
        'employee.edit': '编辑资料',
        'employee.editTitle': '编辑员工资料',
        'employee.editHint': '修改后会立即更新人才库和组织架构，已匹配结果需要重新运行。',
        'employee.updateSave': '保存修改',
        'employee.updated': '已更新员工“{name}”',
        'employee.createTitle': '新建员工',
        'employee.createHint': '创建后会加入人才库，并可参与组织匹配。',
        'employee.name': '姓名',
        'employee.roleLabel': '职位',
        'employee.defaultRole': '员工',
        'employee.defaultDept': '未分组',
        'employee.defaultTeam': '未分组',
        'employee.availableLabel': '可投入（%）',
        'employee.skillsPlaceholder': 'React:4|TypeScript:3（可选）',
        'employee.nameRequired': '请填写员工姓名',
        'employee.duplicate': '人才库中已有同名员工',
        'employee.created': '已创建员工“{name}”',
        'employee.delete': '删除员工',
        'employee.deleteConfirm': '确定删除“{name}”？会从项目团队中移除，任务中的姓名保留。',
        'employee.deleteYes': '确认删除',
        'employee.deleteNo': '取消',
        'employee.deleted': '已删除员工“{name}”',
        'employee.createSave': '创建员工',
        'employee.cancel': '取消',
        'empty.employees': '没有符合条件的员工',
        'empty.employeesHint': '换个筛选条件，或导入新的员工数据。',
        'org.members': '{n} 人',
        'org.teamSkills': '团队技能覆盖',
        'org.teamSkillsHint': '括号内为达到 Lv.3 的人数',
        'org.singlePoint': '单点风险',
        'org.dragHint': '拖动成员到左侧团队，可调整组织归属。',
        'org.moved': '已把 {name} 移到 {team}。',
        'org.singlePointHint': '只有 1 人达到 Lv.3 的技能；抽人时会先提示',
        'org.noRisk': '暂无单点风险',
        'org.matrix': '全员技能矩阵',
        'org.matrixHint': '颜色越深，掌握该技能的人越多',
        'org.capacity': '可投入',
        'org.empty': '选择左侧的团队查看详情',
        'org.openProfile': '档案',
        'match.title': '项目需求',
        'match.pageTitle': '人才匹配',
        'match.pageHint': '从基础团队出发，只补足缺口；结果只有一组最佳团队。',
        'match.formTitle': '匹配条件',
        'match.untitled': '未命名项目',
        'match.name': '项目名称',
        'match.namePlaceholder': '例如：企业知识库 Agent',
        'match.size': '团队人数',
        'match.maxPerTeam': '同团队最多',
        'match.peopleUnit': '人',
        'match.skills': '所需技能',
        'match.skillLevel': '最低等级',
        'match.skillColumn': '技能',
        'match.weight': '权重',
        'match.addSkill': '添加技能',
        'match.noMoreSkills': '所有技能都已加入',
        'match.brief': '需求描述 / 一句话需求',
        'match.briefPlaceholder': '例如：为文创实验做一套可对接工厂的文创商品，需要资深文创设计师，最好一周内出样品。',
        'match.workflow': '流程模式',
        'match.workflow.standard': '标准项目',
        'match.workflow.fast': '一句话快反',
        'match.workflowHint': '快反流程省略正式立项评审、逐项交付拆解、独立验收和复盘，直接产出对接工厂的设计商品资料。',
        'intel.title': '需求智能识别',
        'intel.hint': '根据项目名称和需求描述识别所需技能，并检查当前技能清单是否缺失。',
        'intel.shortHint': '识别技能缺口，并给出补齐方案。',
        'intel.warningShort': '缺少 {n} 项技能',
        'intel.domain.cultural-creative': '文化创意 / 商品',
        'intel.domain.software': '软件 / Agent 项目',
        'intel.domain.general': '通用项目',
        'intel.tag.covered': '已覆盖',
        'intel.tag.missing': '缺失',
        'intel.tag.low': '等级不足',
        'intel.warning': '当前技能清单缺少 {n} 项需求所涵盖的能力',
        'intel.talentCount': '人才库有 {n} 人达到目标等级',
        'intel.noTalent': '人才库暂无达到目标等级的人选',
        'intel.apply': '补齐技能并重新匹配',
        'intel.applyHint': '会补入需求技能并按建议等级/权重重新计算；不覆盖已有技能。',
        'intel.applied': '已补齐 {n} 项需求技能并重新匹配',
        'intel.allCovered': '当前技能清单已覆盖需求识别结果。',
        'workflow.suggest': '建议采用一句话快反流程',
        'workflow.fastOmitted': '省略：正式立项评审、逐项交付拆解、独立验收、复盘；只保留需求确认 → 设计商品化 → 工厂对接 → 商品交付。',
        'workflow.fastHint': '直接产出可对接工厂的设计商品稿、工艺说明、BOM 与商品资料包。',
        'workflow.apply': '应用快反流程',
        'workflow.applied': '已切换为一句话快反流程',
        'workflow.fast': '一句话快反',
        'culture.title': '制作效率与交付就绪',
        'culture.hint': '匹配分高只代表技能覆盖；文化创意/设计商品项目还要看资深设计、商品企划与工厂对接。',
        'culture.scoreUnit': '/100 制作效率',
        'culture.level.ready': '可交付',
        'culture.level.watch': '需补强',
        'culture.level.risk': '有风险',
        'culture.note.ready': '资深文创设计、商品企划与工厂对接角色齐备，可直接推进设计商品化与打样。',
        'culture.note.watch': '具备基础执行能力，但仍有关键角色缺口；建议补强后再进入打样/量产。',
        'culture.note.risk': '综合匹配分高，但缺少关键商品化角色，制作效率预计一般；建议先补齐以下角色。',
        'culture.gap.creative': '资深文创设计师',
        'culture.gap.factory': '工厂 / 供应链对接',
        'culture.gap.product': '商品企划',
        'culture.target': '建议补 {skill} · Lv.{level}+',
        'culture.reason.creative': '缺能把文化主题转成可生产商品的资深设计师。',
        'culture.reason.creativeVisual': '已有视觉设计，缺文创商品化经验。',
        'culture.reason.factory': '缺少工厂打样、工艺与量产可行性把关，容易返工、拖慢制作效率。',
        'culture.reason.product': '缺商品企划：SKU、成本与卖点无人负责。',
        'culture.candidates': '可补：',
        'culture.noCandidate': '人才库暂无达到目标等级的人选；可先新增/导入，或把该技能加入培养计划。',
        'culture.noCandidateShort': '暂无达标人选',
        'culture.missingLabel': '仍缺：',
        'culture.apply': '补齐技能并重匹配',
        'culture.hint2': '匹配分数不等于可交付；制作效率由资深设计、商品企划、工厂对接与执行角色共同决定。',
        'culture.allSet': '关键商品化角色齐备。',
        'workspace.task.fastBrief': '需求洞察：确认主题/IP、人群、场景与预算',
        'workspace.task.fastDesign': '输出 3 个创意方向并推荐主视图/结构',
        'workspace.task.fastFactory': '量产可行性检查与工厂打样确认',
        'workspace.task.fastDeliver': '系列延展建议与商品资料包交付',
        'match.run': '开始匹配',
        'match.saved': '匹配记录',
        'match.none': '还没有匹配记录，先设定需求并开始匹配。',
        'match.summary': '从 {people} 名员工中取 {pool} 位候选，评估 {teams} 种团队组合 · {ms} ms',
        'match.result': '推荐团队 {n}',
        'match.resultsHead': '{n} 组推荐团队',
        'match.member': '成员',
        'match.score': '综合分',
        'match.stage': '项目阶段',
        'match.stage.auto': '自动',
        'match.stage.kickoff': '启动期',
        'match.stage.delivery': '交付期',
        'match.stage.review': '验收期',
        'match.stageAuto': '自动识别当前阶段：{stage}',
        'match.stageHint': '阶段只调整需求权重，不修改需求本身',
        'match.stageSynced': '任务状态已同步，已按 {stage} 重新计算团队',
        'match.stageResult': '{stage} · 阶段加权',
        'match.taskProgress': '任务 {done}/{total} 已完成',
        'match.coverage': '需求覆盖',
        'match.depth': '能力深度',
        'match.availability': '可用产能',
        'match.balance': '组织均衡',
        'match.synergy': '协同互补',
        'match.gaps': '能力缺口',
        'match.gapItem': '{skill}（需 Lv.{min}，最高 Lv.{best}）',
        'match.noGaps': '全部需求技能都有人达到最低等级',
        'improve.title': '匹配提升方案',
        'improve.hint': '目标：能力深度 ≥75%、协同互补 ≥60%；可一键自动补强并重新匹配。',
        'improve.depth': '能力深度',
        'improve.synergy': '协同互补',
        'improve.target': '目标 {n}%',
        'improve.delta': '差 {n} 个点',
        'improve.after': '预计提升至 {n}%',
        'improve.depthHint': '提升以下持有人后，预计达到 {after}%。',
        'improve.synergyHint': '为单点技能安排 B 角后，预计达到 {after}%。',
        'improve.depthNone': '内部已达等级上限，需引入高阶成员。',
        'improve.depthShort': '内部提升仍不够，需引入高阶成员。',
        'improve.synergyNone': '暂无可安排 B 角，需补充第二持有人。',
        'improve.synergyShort': '内部补位仍不够，需补充第二持有人。',
        'improve.depthLine': '{name} Lv.{from} → Lv.{to}',
        'improve.backupLine': '主责 {holder} · B 角 {backup} Lv.{from} → Lv.{to}',
        'improve.action.depth': '技能提升',
        'improve.action.backup': '安排 B 角',
        'improve.weeks': '约 {n} 周',
        'improve.externalDepth': '或引入：',
        'improve.externalSynergy': '或补充：',
        'improve.externalNone': '暂无外部候选。',
        'improve.oneClick': '一键解决',
        'improve.oneClickHint': '自动创建 Lv.5 高阶数字员工补强，并重新匹配。',
        'improve.solved': '已创建/更新「{name}」并重新匹配，已补强深度与协同。',
        'improve.solutionName': '数字员工·高阶交付专家',
        'improve.solutionRole': '高阶交付专家',
        'improve.solutionFocus': '一键补强 · 覆盖当前需求的高阶交付',
        'improve.depthMechanism': '同步把知识点纳入培养计划，并在复盘中复核等级。',
        'improve.synergyMechanism': '关键技能执行双人复核与 AB 角交接，避免只依赖一人。',
        'improve.synergyCoverage': '仍有未覆盖需求，先补齐能力缺口再安排 B 角。',
        'advice.section': '能力建设建议',
        'advice.orgHint': '针对单点风险给出内部技能提升与知识点建议，并保留培养计划和资料检索。',
        'advice.matchHint': '按当前团队和组织内技能分布计算，周期为参考值。',
        'advice.action.upskill': '技能提升',
        'advice.action.mentor': '导师带教',
        'advice.action.knowledge': '知识点补充',
        'advice.action.external': '外部导师/招聘',
        'advice.reason.upskill': '只差 1 级，优先内部提升',
        'advice.reason.mentor': '组织内有导师，优先带教',
        'advice.reason.knowledge': '先补齐知识点，并打开资料检索',
        'advice.reason.external': '团队内暂时无人可接替，先补知识点或外部招聘',
        'advice.gapDiagnosis': '需 Lv.{min}，团队最高 Lv.{best}',
        'advice.soloDiagnosis': '仅 {name} 达到 Lv.{min}',
        'advice.learnerLabel': '学员',
        'advice.mentorLabel': '导师',
        'advice.plan': '培养周期',
        'advice.topics': '知识点',
        'advice.availability': '可投入 {n}%',
        'advice.noMentor': '组织内暂无 ≥Lv.{min} 的导师，建议外部导师/招聘',
        'advice.selfStudy': '可在知识点支持下自学，不强制配导师',
        'advice.weeks': '约 {n} 周',
        'advice.none': '需求技能都有备份，无需补位',
        'advice.more': '还有 {n} 项建议',
        'train.title': '培养计划',
        'train.hint': '先尝试垂直深耕：选一个已有技能继续加深；导入新技能会提示横向拓展。',
        'train.importShort': '技能中心',
        'train.random': '随机组合',
        'train.clear': '清空',
        'train.empty': '还没有培养技能',
        'train.emptyHint': '可点“技能中心”导入，或随机组合；也可以直接选已有技能。',
        'train.vertical': '垂直深耕型',
        'train.verticalHint': '在 {skill} 上从 Lv.{from} 到 Lv.{to}，约 {n} 周。',
        'train.warnMulti': '不符合垂直深耕型',
        'train.warnMultiHint': '已选 {n} 个技能，更像横向拓展；保留 1 个主技能，其余作为知识点。',
        'train.warnNew': '新技能，不是垂直深耕',
        'train.warnNewHint': '{skill} 不在该员工现有技能中；先补基础，或改选已有技能。',
        'train.warnFoundation': '基础不足，暂不适合垂直深耕',
        'train.warnFoundationHint': '{skill} 目前 Lv.{level}，垂直深耕建议从 Lv.2 以上开始。',
        'train.max': '已达 Lv.5',
        'train.maxHint': '{skill} 已是最高等级，建议承担复杂项目或分享知识点。',
        'train.target': '目标',
        'train.weeks': '周期',
        'train.mentor': '导师',
        'train.noMentor': '组织内暂无 ≥Lv.{n} 的导师',
        'train.topics': '知识点',
        'train.fix': '改为垂直深耕：{skill}',
        'train.openPlan': '制定培养计划',
        'train.goal.title': '匹配提升需求',
        'train.goal.source.gap': '能力缺口',
        'train.goal.source.solo': '单点 B 角',
        'train.goal.source.depth': '能力深度',
        'train.goal.source.synergy': '协同互补',
        'train.goal.path': 'Lv.{from} → Lv.{to}',
        'train.goal.weeks': '约 {n} 周',
        'train.goal.apply': '纳入培养计划',
        'train.goal.applied': '已纳入当前培养计划',
        'train.goal.planTitle': '匹配提升计划',
        'train.goal.planHint': '{skill}：Lv.{from} → Lv.{to}，约 {n} 周；来自最近一次团队匹配。',
        'train.goal.source.digital': '技能提升培养',
        'intel.playbook': '文创设计工作流（参考书签设计会话）',
        'intel.autoCreate': '自动创建数字员工',
        'culture.autoCreate': '自动创建数字员工',
        'culture.reserveNote': '工厂 / 供应链对接人员作为人才库储备，不参与本次匹配，也不计入缺失项。',
        'digital.badge': '数字员工',
        'digital.reserve': '人才库储备',
        'digital.skillUpgrade': '技能提升',
        'digital.oneClick': '一键培养',
        'digital.knowledgeTitle': '技能升级知识',
        'digital.knowledgeHint': '点击「一键培养」将以下知识补充到工程师知识点培养会话，并把 {skill} 升级到 Lv.5。',
        'digital.chatRole': '数字员工角色',
        'digital.chatSkill': '培养技能',
        'digital.chatKnowledge': '技能升级知识点',
        'digital.chatInstruction': '请在「工程师知识点培养」会话中逐项完成知识点补充、练习与复盘，并将该员工升级至最高级别 Lv.5。',
        'digital.trained': '已为 {name} 打开工程师知识点培养会话，技能已升级至 Lv.5。',
        'digital.trainedDraft': '已打开工程师知识点培养草稿并补充知识点；{name} 已升级至 Lv.5。',
        'digital.trainedOffline': '会话服务不可用；已把知识点记录到 {name} 的培养计划，技能已升级至 Lv.5。',
        'digital.created': '已创建 {n} 名数字员工并重新匹配（其中 {reserve} 名供应链储备不参与匹配）',
        'digital.noneToCreate': '当前没有需要新建的数字员工。',
        'digital.maxTitle': '已达最高级别 Lv.5',
        'digital.maxHint': '该员工已完成技能升级知识点培养，当前技能为最高级。',
        'digital.maxReached': '已达最高级别 Lv.5，无需继续补充知识点。',
        'digital.sourceNote': '来源：内置技能知识库与 wenchuang-designer Skill；工艺参数与价格以打样厂/供应商确认为准。',
        'train.goal.reached': '已达到目标 Lv.{n}',
        'train.centerLoading': '正在读取技能中心…',
        'train.centerError': '技能中心不可用：{error}；可以手动添加技能。',
        'train.centerEmpty': '技能中心里没有匹配的技能',
        'train.search': '搜索技能',
        'train.picked': '已选 {n}',
        'train.add': '加入培养',
        'train.manualPlaceholder': '手动添加技能名称',
        'train.addManual': '添加',
        'train.randomDone': '已随机组合 {n} 个技能',
        'train.randomEmpty': '没有可组合的技能',
        'train.noBase': '该员工还没有技能，无法做垂直深耕。',
        'train.remove': '移除',
        'train.otherGroup': '其他',
        'train.suggest': '从已有技能快速添加',
        'train.currentGroup': '当前培养',
        'train.currentHint': '当前培养计划中的技能',
        'search.openShort': '检索资料',
        'search.title': '技能资料检索',
        'search.hint': '从技能中心目录和 GitHub 公开仓库检索；可加入培养计划，或补充到员工技能档案。',
        'search.target': '目标员工：{name}',
        'search.targetLabel': '目标员工',
        'search.targetMeta': '{role} · {team} · 可投入 {available}%',
        'search.sourcesHint': '同时检索技能中心与 GitHub 公开仓库',
        'search.errorTitle': '检索未完成',
        'search.githubUnreachable': '无法连接 GitHub。你仍可以使用技能中心的结果，或点“在 GitHub 中搜索”直接打开网页。',
        'search.emptyHint': '可以换一个更短的关键词，或直接使用 GitHub 搜索。',
        'search.placeholder': '输入技能或关键词，例如 React、用户研究',
        'search.run': '检索',
        'search.loading': '正在检索技能中心与 GitHub…',
        'search.error': '检索失败：{error}',
        'search.empty': '没有找到相关技能或仓库，换个关键词试试。',
        'search.centerSource': '技能中心',
        'search.centerBadge': '技能中心',
        'search.githubSource': 'GitHub 公开仓库',
        'search.githubHint': 'GitHub 结果按 Star 排序；未认证 API 有速率限制。',
        'search.addTraining': '加入培养',
        'search.inTraining': '已在培养',
        'search.addProfile': '补到技能',
        'search.inProfile': '已有该技能',
        'search.openGithub': '打开仓库',
        'search.githubSearch': '在 GitHub 中搜索',
        'search.alreadyTraining': '“{skill}”已在 {name} 的培养计划中。',
        'search.trainingAdded': '已把“{skill}”加入 {name} 的培养计划。',
        'search.alreadySkill': '“{skill}”已在员工技能中。',
        'search.skillAdded': '已把“{skill}”补充到 {name} 的技能档案（Lv.1）。',
        'project.title': '项目团队',
        'project.hint': '组建后在这里立项、开始工作并记录成果与调整；反馈只保存在本机。',
        'project.status.pending': '待立项',
        'project.status.notStarted': '待开始',
        'project.status.active': '进行中',
        'project.status.reviewed': '已复盘',
        'project.name': '项目名称',
        'project.goal': '项目目标',
        'project.noGoal': '未填写目标',
        'project.untitled': '未命名项目',
        'project.defaultName': '{goal} 项目组',
        'project.create': '立项并跟踪',
        'project.start': '开始工作',
        'project.enterWorkspace': '进入工作区',
        'project.save': '保存名称',
        'project.feedback': '记录反馈',
        'project.adjust': '调整需求',
        'project.feedbackTitle': '项目反馈',
        'project.outcome': '成果',
        'project.outcomePlaceholder': '已完成什么、结果如何',
        'project.issues': '卡点',
        'project.issuesPlaceholder': '阻塞推进的问题、依赖或资源缺口',
        'project.difficulties': '难点',
        'project.difficultiesPlaceholder': '技能、协作或技术上的难点',
        'project.adjustment': '变更点 / 调整',
        'project.adjustmentPlaceholder': '下一次组队、范围或培养要调整什么',
        'project.saveFeedback': '保存反馈',
        'project.cancel': '取消',
        'project.emptyFeedback': '至少填写一项反馈再保存。',
        'project.feedbackSaved': '项目反馈已保存。',
        'project.feedbackParsed': '反馈已保存：成果 {outcomes} 项，预警 {alerts} 项。',
        'feedback.pasteLabel': '粘贴阶段反馈',
        'feedback.pastePlaceholder': '粘贴项目进展、会议纪要或一段反馈，系统会按关键词自动拆分…',
        'feedback.pasteHint': '支持「成果：」「卡点：」「难点：」「变更点：」标记；无标记时按关键词归类。内容只在本机解析。',
        'feedback.detected': '智能识别结果',
        'feedback.detectedCount': '共 {n} 项',
        'feedback.toOutcome': '项目成果',
        'feedback.toBlocker': '项目预警 · 卡点',
        'feedback.toDifficulty': '项目预警 · 难点',
        'feedback.toChange': '项目预警 · 变更点',
        'feedback.none': '未识别出可分配的内容',
        'project.created': '项目团队已立项，可以点「开始工作」分配任务。',
        'project.history': '反馈记录（{n}）',
        'project.recordFeedback': '记录反馈',
        'project.feedbackFor': '为「{name}」记录本阶段反馈',
        'project.acceptor': '产品验收',
        'project.acceptorHint': '产品验收会校核每次进入的需求与成果，拦截重复功能项。',
        'memo.title': '桌面备忘录',
        'memo.open': '备忘录',
        'memo.project': '关联项目',
        'memo.noProject': '暂无项目',
        'memo.placeholder': '随手记下进展、卡点、难点，或下次反馈要点…',
        'memo.save': '保存',
        'memo.saved': '已保存到本机',
        'memo.toFeedback': '记入反馈',
        'memo.hint': '自动关联当前项目，数据保存在本机。',
        'memo.updated': '保存于 {date}',
        'memo.selectProject': '先选择一个项目',
        'match.members': '成员与分工',
        'match.showMembers': '展开成员、分工与培养建议',
        'match.hideMembers': '收起成员、分工与培养建议',
        'match.impact': '组织影响',
        'match.impactHint': '抽取后各团队剩余产能',
        'match.impactWarn': '从 {team} 抽走 {n}% 产能',
        'match.backup': '补位建议',
        'match.backupHint': '未入选、但能补上缺口的员工',
        'match.historyScore': '{n} 分',
        'match.formula': '综合分 = 需求覆盖 55% + 能力深度 13% + 可用产能 12% + 组织均衡 12% + 协同互补 8%',
        'match.bestTeam': '最佳团队',
        'base.title': '基础团队',
        'base.hint': '先配置项目常规成员。匹配时优先使用基础团队；基础成员能覆盖需求就不增人，无法覆盖时才补充。',
        'base.members': '{n} 名基础成员',
        'base.empty': '还没有基础成员',
        'base.add': '添加基础成员',
        'base.clear': '清空',
        'base.fromCurrent': '用当前推荐团队',
        'base.remove': '移除 {name}',
        'base.updated': '基础团队已更新，请重新匹配。',
        'base.baseTag': '基础',
        'base.newTag': '新增',
        'match.dirty': '需求已修改，重新匹配后生效',
        'match.noResult': '点击「开始匹配」查看推荐团队',
        'match.noResultHint': '会从整个组织里评估团队组合，而不只是给每个人打分。',
        'match.reqEmpty': '至少添加一项技能需求',
        'match.noCombo': '当前人数或同团队上限下组不出团队，请放宽约束',
        'match.role': '分工',
        'match.team': '团队',
        'match.capacity': '产能',
        'match.teamCount': '{n} 个部门',
        'import.title': '导入员工',
        'import.hint': '每行一名员工：姓名,职位,部门,团队,职级,可投入(0-100),技能。技能用 | 分隔，等级 1-5，例如 React:4|TypeScript:3。同名员工会被覆盖。',
        'import.formats': '支持 CSV、TSV、JSON、Markdown 表格与 XLSX（首个工作表）；也可直接拖入文件。',
        'import.chooseFile': '选择文件',
        'import.dropHint': '或把文件拖到这里',
        'import.reading': '正在读取文件…',
        'import.fileLoaded': '已读取 {name}（{n} 名员工），确认后点击导入。',
        'import.fileFailed': '读取失败：{error}',
        'import.placeholder': '姓名,职位,部门,团队,职级,可投入,技能',
        'import.example': '示例,前端工程师,研发中心,前端组,P6,80,React:4|TypeScript:3',
        'import.confirm': '导入并整合',
        'import.cancel': '关闭',
        'import.reset': '恢复示例数据',
        'import.resetConfirm': '会覆盖当前 {n} 名员工，确定恢复示例数据？',
        'import.resetYes': '确认恢复',
        'import.resetNo': '取消',
        'import.bad': '没有解析到员工，请检查格式',
        'import.done': '已导入 {n} 名员工',
        'import.exported': '已导出 CSV',
        'import.exportFailed': '导出失败，请重试',
        'import.resetDone': '已恢复示例数据',
        'common.close': '关闭',
        'detail.shrink': '缩小显示框',
        'detail.enlarge': '放大显示框',
        'detail.reset': '恢复默认大小',
        'detail.resizeHint': '可拖动显示框右下角调整大小，或使用右上角 + / − 放大、缩小。',
        'common.remove': '移除',
        'common.all': '全部',
        'common.level': 'Lv.{n}',
        'footer.note': '示例数据仅用于展示匹配方式；导入真实员工后可用于实际组队。',
      },
      en: {
        'panel.label': 'Talent match',
        'page.title': 'Organization talent match',
        'page.subtitle': 'Start from a project need and connect the talent pool with organization-wide matching',
        'tab.project': 'Project guide',
        'tab.talent': 'Talent pool',
        'tab.workspace': 'Workspace',
        'tab.pool': 'Requirement pool',
        'tab.org': 'Organization',
        'tab.match': 'Talent match',
        'tab.direct': 'Direct commission',
        'pool.kicker': 'Requirement assets',
        'pool.title': 'Requirement pool',
        'pool.hint': 'Maintain reusable requirements and reference them from the current project need or a specific project.',
        'pool.count': '{n} requirements',
        'pool.name': 'Requirement name',
        'pool.namePlaceholder': 'e.g. data analysis, React',
        'pool.min': 'Minimum level',
        'pool.weight': 'Weight',
        'pool.note': 'Note',
        'pool.notePlaceholder': 'Optional: description, acceptance criteria or scenario',
        'pool.add': 'Add to pool',
        'pool.added': 'Added “{name}”',
        'pool.needName': 'Enter a requirement name',
        'pool.duplicate': 'A requirement with this name already exists',
        'pool.referenceTarget': 'Reference to project',
        'pool.referenceHint': 'Each requirement can join the current need or be referenced by the selected project',
        'pool.noProjects': 'No project yet; create one first',
        'pool.inPlanBadge': 'Current need',
        'pool.inPlan': 'Already in current need',
        'pool.addPlan': 'Add to current need',
        'pool.addProject': 'Reference to project',
        'pool.levelWeight': 'Min Lv.{min} · weight {weight}',
        'pool.usedBy': '{n} project(s) reference',
        'pool.delete': 'Delete requirement',
        'pool.empty': 'The requirement pool is empty',
        'pool.emptyHint': 'Add reusable requirements for project guides and projects.',
        'pool.alreadyPlan': '“{name}” is already in the current need',
        'pool.addedPlan': 'Added “{name}” to the current need',
        'pool.alreadyProject': '“{name}” is already in project “{project}”',
        'pool.duplicateDevelopment': '“{name}” is already a requirement or development task in “{project}”; no duplicate development needed.',
        'pool.addedProject': 'Referenced “{name}” by project “{project}”',
        'pool.removed': 'Removed “{name}” from the pool',
        'pool.summaryCount': '{projects} projects · {n} requirements',
        'pool.byProjectTitle': 'Requirements by project',
        'pool.byProjectHint': 'Click a project to expand its requirements; requirements stay reusable between the current need and projects.',
        'pool.projectReqCount': '{n} requirements',
        'pool.projectMembers': '{n} people',
        'pool.projectProgress': 'Tasks {done}/{total}',
        'pool.projectOnlyBadge': 'Project requirement',
        'pool.projectNoReq': 'This project has no requirement snapshot yet.',
        'pool.addFromPool': 'Add from pool:',
        'pool.addProjectPlaceholder': 'Choose a pool requirement to add',
        'pool.openProject': 'Open project guide',
        'pool.noProjectGroups': 'No saved project yet',
        'pool.noProjectHint': 'Match a team and click “Track as project”; requirements then appear grouped by project here.',
        'pool.goMatch': 'Go to matching',
        'pool.unassignedTitle': 'Pool requirements not linked to a project',
        'pool.unassignedHint': 'These requirements are not referenced by any project yet; add them to the current need or reference them by project.',
        'workspace.title': 'Workspace',
        'workspace.hint': 'Started projects and member tasks; click a task to change its status.',
        'workspace.count': '{n} active projects',
        'workspace.empty': 'No project has been started yet.',
        'workspace.emptyHint': 'Open a project team in Project guide and click “Start work”; the project and skill-based task assignments are created for you.',
        'workspace.back': 'Back to Project guide',
        'workspace.started': '“{name}” started; tasks have been assigned.',
        'workspace.already': 'This project is already in the workspace.',
        'workspace.progress': '{done}/{total} done',
        'workspace.startedAt': 'Started {date}',
        'workspace.unassigned': 'Unassigned',
        'workspace.toggle': '{title} · currently {status}; click to change status',
        'workspace.toggleHint': 'Click a task to cycle: to do → in progress → done',
        'workspace.taskHint': 'Click a task to create/open the team conversation in the left workspace; the status button on the right changes progress.',
        'workspace.chatOpen': 'Open the team conversation for {title}',
        'workspace.chatHint': 'Open team conversation',
        'workspace.chatProject': 'Project',
        'workspace.chatOwner': 'Owner',
        'workspace.chatStatus': 'Current status',
        'workspace.chatTeam': 'Team',
        'workspace.chatGoal': 'Project goal',
        'workspace.chatInstruction': 'Work with the team on this task, then update its status and record the outcome.',
        'workspace.chatSent': 'Sent “{name}” task to the workspace conversation.',
        'workspace.chatDraft': 'Opened the workspace conversation with the task details.',
        'workspace.chatUnavailable': 'Workspace services are unavailable; could not create a conversation.',
        'workspace.syncHint': 'Task status syncs live to the matching stage and project progress.',
        'workspace.chatFailed': 'Could not send the task to the workspace conversation. Please retry.',
        'workspace.task.kickoff': 'Requirements alignment and acceptance criteria',
        'workspace.task.deliver': 'Deliver: {skill} (≥Lv.{min})',
        'workspace.task.review': 'Integration, acceptance and retrospective',
        'workspace.task.acceptance': 'Product acceptance: requirement and outcome review',
        'workspace.task.todo': 'To do',
        'workspace.task.doing': 'In progress',
        'workspace.task.done': 'Done',
        'talent.title': 'Talent pool',
        'talent.hint': 'Search, filter and open employee profiles; training plans and skill research live here too.',
        'talent.count': '{n} employees',
        'guide.title': 'Project guide',
        'guide.kicker': 'Project overview',
        'guide.hint': 'Start from the project need and review the current team, project progress and alerts.',
        'guide.current': 'Current project need',
        'guide.kicker': 'PROJECT GUIDE',
        'guide.requirements': '{n} skill requirements · target {size} people',
        'guide.topRequirement': 'Highest-priority requirement',
        'guide.weight': 'weight {n}',
        'guide.showAll': 'Show all {n}',
        'guide.hideAll': 'Collapse',
        'guide.warnings': 'Project alerts',
        'guide.warningsHint': 'Blockers, difficulties and changes; click an alert to expand the project',
        'guide.warningCount': '{n} alerts',
        'guide.warningProject': 'Project',
        'guide.warningUpdated': 'Updated',
        'guide.warningSummary': 'Alert summary',
        'guide.warningSummaryHint': 'One representative alert per category; click a matrix count for all',
        'guide.warningDetailHint': 'Click an item to open the project progress',
        'guide.warningAll': 'All',
        'guide.warningBack': 'Back to summary',
        'guide.noWarnings': 'No alerts right now',
        'guide.noWarningsHint': 'Requirement changes, feedback blockers or project risks will appear here.',
        'guide.warnBlockers': 'Blockers',
        'guide.warnDifficulties': 'Difficulties',
        'guide.warnChanges': 'Changes',
        'guide.none': 'None',
        'guide.progress': 'Project progress',
        'guide.progressHint': 'Completion, cycle, start and end for every project',
        'guide.projectCount': '{n} projects',
        'guide.totalProjects': 'All projects',
        'guide.activeProjects': 'In progress',
        'guide.avgProgress': 'Average progress',
        'guide.cycle': 'Cycle {n} days',
        'guide.cyclePending': 'Cycle not started',
        'guide.startAt': 'Start {date}',
        'guide.endAt': 'End {date}',
        'guide.stagePreview': 'Stage outcome preview',
        'guide.deliveryStage': 'Delivery',
        'guide.deliveryDone': '{n}/{total} done',
        'guide.outcomePreview': 'Latest outcome',
        'guide.memberProgress': 'Member completion',
        'guide.noTasks': 'Tasks have not started',
        'guide.notStarted': 'Not started',
        'guide.warn.overdue': 'Overdue by {n} days',
        'guide.warn.unassigned': 'Some tasks have no assignee',
        'guide.warn.noMembers': 'The project has no team members',
        'guide.warn.skillGap': '{skill} needs Lv.{min}; team best is Lv.{best}',
        'guide.warn.lowCapacity': '{name} is only {n}% available',
        'guide.warn.requirementChanged': 'Requirements changed; the project still follows the old plan',
        'guide.warn.feedbackAdjust': 'Feedback adjustment: {text}',
        'guide.topTeam': 'Current recommended team',
        'guide.defaultTeam': 'Default team configuration',
        'guide.missingRoles': 'Missing roles',
        'guide.missingRole': 'Missing {role}',
        'guide.gapRequirement': '{skill} ≥Lv.{min} · current best Lv.{best}',
        'guide.gapRole.supply': 'Supply chain / factory liaison',
        'guide.gapRole.cultural': 'Senior cultural-creative designer',
        'guide.gapRole.merchandise': 'Merchandise planning',
        'guide.gapRole.packaging': 'Packaging designer',
        'guide.covered': 'Team covers all requirements',
        'guide.relatedRole': 'Relevant role',
        'role.algorithmEngineer': 'Algorithm engineer',
        'role.frontendEngineer': 'Frontend engineer',
        'role.backendEngineer': 'Backend engineer',
        'role.dataEngineer': 'Data engineer',
        'role.productManager': 'Product manager',
        'role.designer': 'Designer',
        'role.qaEngineer': 'QA engineer',
        'role.devopsEngineer': 'DevOps engineer',
        'demand.edit': 'Edit requirement',
        'demand.title': 'Edit current project requirement',
        'demand.hint': 'Update the project name, goal and skill requirements; save and optionally sync to the requirement pool.',
        'demand.name': 'Project name',
        'demand.goal': 'Project goal',
        'demand.goalPlaceholder': 'Optional: describe the intended outcome',
        'demand.size': 'Target team size',
        'demand.skills': 'Skill requirements',
        'demand.addSkill': 'Add skill',
        'demand.skill': 'Skill',
        'demand.skillPlaceholder': 'Type or choose a skill',
        'demand.min': 'Minimum level',
        'demand.weight': 'Weight',
        'demand.weightValue': 'Weight {n}',
        'demand.remove': 'Remove skill',
        'demand.save': 'Save',
        'demand.saveSync': 'Save and sync to pool',
        'demand.saved': 'Current project requirement saved.',
        'demand.synced': 'Current project requirement saved and synced to the pool.',
        'demand.empty': 'Keep at least one skill requirement.',
        'demand.duplicate': 'Skill requirements cannot be duplicated.',
        'guide.topMeta': '{n} people · {coverage}% coverage',
        'guide.noTop': 'No match yet. Go to Talent match to generate a team.',
        'guide.openMatch': 'View match',
        'guide.goMatch': 'Go to Talent match',
        'guide.goTalent': 'Talent pool',
        'guide.projects': 'Project teams',
        'guide.projectsHint': 'Created teams and feedback progress',
        'guide.filterProject': 'Search projects',
        'guide.noMatchingProjects': 'No matching project',
        'guide.filterHint': 'Clear the filter to see all projects',
        'guide.outcomes': 'Project outcomes',
        'guide.outcomeCount': '{n} outcomes',
        'guide.noOutcomes': 'No project outcomes yet',
        'guide.recentProjects': 'Recent projects',
        'guide.recentProjectsHint': 'Sorted by most recently updated',
        'guide.projectUpdated': 'Updated {date}',
        'guide.noRecentProjects': 'No projects yet',
        'guide.noRecentProjectsHint': 'Projects will appear here after they are created.',
        'guide.recent': 'Recent matches',
        'guide.recentHint': 'Click a record to restore its requirements',
        'guide.historyMeta': '{n} people · {score} pts',
        'guide.noProjects': 'No project team has been created yet.',
        'guide.noProjectsHint': 'After matching, click “Create & track” in the result.',
        'guide.noHistory': 'No match history yet.',
        'workbench.status': '{n} employees integrated · data stays in this browser',
        'workbench.import': 'Import',
        'workbench.export': 'Export CSV',
        'workbench.reset': 'Restore sample data',
        'workbench.search': 'Search name, role, team, or skill',
        'workbench.allDepts': 'All departments',
        'workbench.available': 'Only available ≥ 50%',
        'workbench.sort': 'Sort',
        'sort.name': 'Name',
        'sort.available': 'Availability',
        'sort.skills': 'Skill count',
        'stat.people': 'People',
        'stat.teams': 'Teams',
        'stat.skills': 'Skills',
        'stat.capacity': 'Capacity',
        'stat.capacityUnit': 'FTE',
        'stat.detail.peopleHint': 'People, teams and average availability by department.',
        'stat.detail.teamsHint': 'Click a team to open its roster and skill coverage.',
        'stat.detail.skillsHint': 'Click a skill to filter employees; sorted by how many people hold it.',
        'stat.detail.capacityHint': 'Available FTE by department, plus people below 50%.',
        'stat.detail.deptMeta': '{teams} teams · {people} people · {avg}% average availability',
        'stat.detail.teamMeta': '{people} people · {avg}% average availability · {singles} single points',
        'stat.detail.skillMeta': '{holders} people ≥Lv.3 · average Lv.{avg} · strongest {name}',
        'stat.detail.capacityMeta': '{fte} FTE · {avg}% average availability',
        'stat.detail.lowTitle': 'Low availability',
        'stat.detail.lowHint': 'Below 50%; click to open the profile.',
        'stat.detail.lowNone': 'Nobody is below 50%.',
        'stat.detail.teamOpen': 'Open team',
        'stat.detail.skillFilter': 'Filter employees by this skill',
        'chart.projectStatus': 'Project status',
        'chart.progressDistribution': 'Progress distribution',
        'chart.departmentDistribution': 'Department headcount',
        'chart.projectCount': '{n} projects',
        'chart.peopleCount': '{n} employees',
        'chart.projects': 'projects',
        'chart.zero': '0%',
        'chart.low': '1–49%',
        'chart.mid': '50–99%',
        'chart.done': '100%',
        'stat.detail.close': 'Close details',
        'stat.detail.open': 'Open details',
        'employee.available': '{n}% available',
        'employee.skills': 'Current skills',
        'employee.updated': 'Updated',
        'employee.focus': 'Current focus',
        'employee.profile': 'Employee profile',
        'employee.viewTeam': 'View team',
        'employee.strengths': 'Strengths',
        'employee.growth': 'Growth areas',
        'employee.none': 'No skills recorded',
        'employee.dept': 'Department',
        'employee.team': 'Team',
        'employee.level': 'Level',
        'employee.city': 'City',
        'employee.joined': 'Joined',
        'employee.lead': 'Lead',
        'employee.create': 'Add employee',
        'employee.edit': 'Edit profile',
        'employee.editTitle': 'Edit employee profile',
        'employee.editHint': 'Changes update the talent pool and org chart immediately; re-run matching if needed.',
        'employee.updateSave': 'Save changes',
        'employee.updated': 'Updated “{name}”',
        'employee.createTitle': 'Add employee',
        'employee.createHint': 'The employee joins the talent pool and can participate in organization-wide matching.',
        'employee.name': 'Name',
        'employee.roleLabel': 'Role',
        'employee.defaultRole': 'Employee',
        'employee.defaultDept': 'Ungrouped',
        'employee.defaultTeam': 'Ungrouped',
        'employee.availableLabel': 'Availability (%)',
        'employee.skillsPlaceholder': 'React:4|TypeScript:3 (optional)',
        'employee.nameRequired': 'Enter an employee name',
        'employee.duplicate': 'An employee with this name already exists',
        'employee.created': 'Created “{name}”',
        'employee.delete': 'Delete employee',
        'employee.deleteConfirm': 'Delete “{name}”? They will be removed from project teams; task assignee names are kept.',
        'employee.deleteYes': 'Delete',
        'employee.deleteNo': 'Cancel',
        'employee.deleted': 'Deleted “{name}”',
        'employee.createSave': 'Create employee',
        'employee.cancel': 'Cancel',
        'empty.employees': 'No employees match these filters',
        'empty.employeesHint': 'Adjust the filters or import new employee data.',
        'org.members': '{n} people',
        'org.teamSkills': 'Team skill coverage',
        'org.teamSkillsHint': 'Numbers show how many people reach Lv.3',
        'org.singlePoint': 'Single points of failure',
        'org.dragHint': 'Drag a member onto a team on the left to change their organization assignment.',
        'org.moved': 'Moved {name} to {team}.',
        'org.singlePointHint': 'Skills only one person reaches Lv.3 in; flagged before staffing',
        'org.noRisk': 'No single points of failure',
        'org.matrix': 'Organization skill matrix',
        'org.matrixHint': 'Darker cells mean more people hold that skill',
        'org.capacity': 'Availability',
        'org.empty': 'Pick a team on the left',
        'org.openProfile': 'Profile',
        'match.title': 'Project requirement',
        'match.pageTitle': 'Team matching',
        'match.pageHint': 'Start from the base team and fill only the gaps; the result is one best team.',
        'match.formTitle': 'Matching criteria',
        'match.untitled': 'Untitled project',
        'match.name': 'Project name',
        'match.namePlaceholder': 'e.g. Enterprise knowledge Agent',
        'match.size': 'Team size',
        'match.maxPerTeam': 'Max per team',
        'match.peopleUnit': 'people',
        'match.skills': 'Required skills',
        'match.skillLevel': 'Min level',
        'match.skillColumn': 'Skill',
        'match.weight': 'Weight',
        'match.addSkill': 'Add skill',
        'match.noMoreSkills': 'Every skill is already required',
        'match.brief': 'Requirement brief / one-line brief',
        'match.briefPlaceholder': 'e.g. Build a factory-ready cultural-creative product range; need a senior cultural-creative designer and samples within a week.',
        'match.workflow': 'Workflow',
        'match.workflow.standard': 'Standard project',
        'match.workflow.fast': 'One-line fast track',
        'match.workflowHint': 'Fast track skips formal kickoff review, per-item delivery breakdown, standalone acceptance and retrospective; it goes straight to factory-ready design goods.',
        'intel.title': 'Requirement intelligence',
        'intel.hint': 'Infers required skills from the project name and brief, then checks what is missing from the current skill list.',
        'intel.shortHint': 'Detect skill gaps and suggest fixes.',
        'intel.warningShort': '{n} skill gaps',
        'intel.domain.cultural-creative': 'Cultural creative / goods',
        'intel.domain.software': 'Software / Agent project',
        'intel.domain.general': 'General project',
        'intel.tag.covered': 'covered',
        'intel.tag.missing': 'missing',
        'intel.tag.low': 'level too low',
        'intel.warning': 'The current skill list is missing {n} capabilities implied by the requirement',
        'intel.talentCount': '{n} people in the talent pool reach the target level',
        'intel.noTalent': 'No one in the talent pool reaches the target level yet',
        'intel.apply': 'Add skills and rematch',
        'intel.applyHint': 'Adds missing requirements at the suggested level/weight and rematches; existing skills are not removed.',
        'intel.applied': 'Added {n} required skills and rematched',
        'intel.allCovered': 'The current skill list covers the inferred requirement.',
        'workflow.suggest': 'One-line fast track recommended',
        'workflow.fastOmitted': 'Skipped: formal kickoff review, per-item delivery breakdown, standalone acceptance, retrospective; kept: brief confirmation → design goods → factory handoff → goods handoff.',
        'workflow.fastHint': 'Produces factory-ready design files, process notes, BOM and a product handoff pack.',
        'workflow.apply': 'Use fast track',
        'workflow.applied': 'Switched to the one-line fast track',
        'workflow.fast': 'One-line fast track',
        'culture.title': 'Production efficiency & delivery readiness',
        'culture.hint': 'A high match score only covers skills; cultural-creative goods also need senior design, product planning and factory liaison.',
        'culture.scoreUnit': '/100 production readiness',
        'culture.level.ready': 'Ready',
        'culture.level.watch': 'Needs reinforcement',
        'culture.level.risk': 'At risk',
        'culture.note.ready': 'Senior cultural-creative design, product planning and factory liaison are in place; move to prototyping and sampling.',
        'culture.note.watch': 'Basic execution exists, but key productization roles are missing; reinforce before sampling or production.',
        'culture.note.risk': 'The match score is high, but key productization roles are missing; production efficiency is likely average. Fill these roles first.',
        'culture.gap.creative': 'Senior cultural-creative designer',
        'culture.gap.factory': 'Factory / supply-chain liaison',
        'culture.gap.product': 'Product / merchandise planning',
        'culture.target': 'Add {skill} · Lv.{level}+',
        'culture.reason.creative': 'Missing a senior designer who can turn the theme into a producible product.',
        'culture.reason.creativeVisual': 'Visual design exists, but cultural-creative productization experience is missing.',
        'culture.reason.factory': 'No factory sampling, process or mass-production feasibility owner; rework will slow production.',
        'culture.reason.product': 'Missing merchandise planning for SKU, cost and selling points.',
        'culture.candidates': 'Candidates:',
        'culture.noCandidate': 'No one reaches the target level in the talent pool; add/import people or add this skill to training plans.',
        'culture.noCandidateShort': 'No ready candidate',
        'culture.missingLabel': 'Still missing: ',
        'culture.apply': 'Fill skills & rematch',
        'culture.hint2': 'A match score is not delivery readiness; production efficiency depends on senior design, merchandise planning, factory liaison and execution.',
        'culture.allSet': 'All key productization roles are covered.',
        'workspace.task.fastBrief': 'Insight: theme/IP, audience, scenario and budget',
        'workspace.task.fastDesign': 'Produce 3 creative directions and recommend a hero view/structure',
        'workspace.task.fastFactory': 'Manufacturability check and factory sampling confirmation',
        'workspace.task.fastDeliver': 'Series extension suggestions and product pack handoff',
        'match.run': 'Start matching',
        'match.saved': 'Match history',
        'match.none': 'No matches yet. Set a requirement and start matching.',
        'match.summary': 'Evaluated {teams} team combinations from {pool} candidates of {people} people · {ms} ms',
        'match.result': 'Team option {n}',
        'match.resultsHead': '{n} team options',
        'match.member': 'Member',
        'match.score': 'Score',
        'match.stage': 'Project stage',
        'match.stage.auto': 'Auto',
        'match.stage.kickoff': 'Kickoff',
        'match.stage.delivery': 'Delivery',
        'match.stage.review': 'Review',
        'match.stageAuto': 'Detected current stage: {stage}',
        'match.stageHint': 'Stage adjusts requirement weights only; requirements stay unchanged',
        'match.stageSynced': 'Task status synced; team recalculated for {stage}',
        'match.stageResult': '{stage} · stage-weighted',
        'match.taskProgress': '{done}/{total} tasks done',
        'match.coverage': 'Coverage',
        'match.depth': 'Depth',
        'match.availability': 'Availability',
        'match.balance': 'Balance',
        'match.synergy': 'Synergy',
        'match.gaps': 'Gaps',
        'match.gapItem': '{skill} (needs Lv.{min}, best Lv.{best})',
        'match.noGaps': 'Every required skill is covered at its minimum level',
        'improve.title': 'Match improvement plan',
        'improve.hint': 'Targets: depth ≥75%, cross-coverage ≥60%. One click can reinforce and rematch.',
        'improve.depth': 'Capability depth',
        'improve.synergy': 'Cross-coverage',
        'improve.target': 'Target {n}%',
        'improve.delta': '{n} pts short',
        'improve.after': 'Projected {n}%',
        'improve.depthHint': 'Upskill the holders below; projected depth {after}%.',
        'improve.synergyHint': 'Assign backups to single-point skills; projected {after}%.',
        'improve.depthNone': 'Internal skills are at the ceiling; bring in a stronger specialist.',
        'improve.depthShort': 'Internal upskilling is not enough; bring in a stronger specialist.',
        'improve.synergyNone': 'No internal backup available; add a second holder.',
        'improve.synergyShort': 'Internal backups are not enough; add a second holder.',
        'improve.depthLine': '{name} Lv.{from} → Lv.{to}',
        'improve.backupLine': 'Owner {holder} · backup {backup} Lv.{from} → Lv.{to}',
        'improve.action.depth': 'Skill upgrade',
        'improve.action.backup': 'Assign backup',
        'improve.weeks': '~{n} weeks',
        'improve.externalDepth': 'Or add:',
        'improve.externalSynergy': 'Or add:',
        'improve.externalNone': 'No external candidate.',
        'improve.oneClick': 'Fix it in one click',
        'improve.oneClickHint': 'Create an Lv.5 senior digital employee, reinforce the team and rematch.',
        'improve.solved': 'Created/updated “{name}” and rematched; depth and cross-coverage reinforced.',
        'improve.solutionName': 'Digital employee · Senior delivery specialist',
        'improve.solutionRole': 'Senior delivery specialist',
        'improve.solutionFocus': 'One-click reinforcement · senior delivery across current requirements',
        'improve.depthMechanism': 'Add the knowledge topics to the training plan and re-check the level in the next review.',
        'improve.synergyMechanism': 'Use two-person review and owner/backup handoffs for critical skills so no single person is the only holder.',
        'improve.synergyCoverage': 'Some requirements are still uncovered; close the capability gaps first, then assign backups.',
        'advice.section': 'Capability plan',
        'advice.orgHint': 'For single points it recommends internal upskilling and knowledge topics, keeping the training plan and resource search.',
        'advice.matchHint': 'Based on this team and the organization skill mix; durations are estimates.',
        'advice.action.upskill': 'Skill upgrade',
        'advice.action.mentor': 'Mentor-led',
        'advice.action.knowledge': 'Knowledge plan',
        'advice.action.external': 'External mentor',
        'advice.reason.upskill': 'Only one level short; upskill internally first',
        'advice.reason.mentor': 'An internal mentor is available; mentor-led training first',
        'advice.reason.knowledge': 'Cover the knowledge topics and open resource search first',
        'advice.reason.external': 'Nobody in the team can take over yet; cover knowledge or hire externally',
        'advice.gapDiagnosis': 'Needs Lv.{min}; team best Lv.{best}',
        'advice.soloDiagnosis': 'Only {name} reaches Lv.{min}',
        'advice.learnerLabel': 'Learner',
        'advice.mentorLabel': 'Mentor',
        'advice.plan': 'Plan',
        'advice.topics': 'Knowledge',
        'advice.availability': '{n}% available',
        'advice.noMentor': 'No internal mentor at Lv.{min}+; consider an external mentor or hire',
        'advice.selfStudy': 'Can self-study with the knowledge plan; a mentor is optional',
        'advice.weeks': '~{n} weeks',
        'advice.none': 'Every required skill has a backup; no cover needed',
        'advice.more': '{n} more recommendations',
        'train.title': 'Training plan',
        'train.hint': 'Start with vertical depth: deepen one existing skill. Importing new skills raises a lateral-training warning.',
        'train.importShort': 'Skill center',
        'train.random': 'Random mix',
        'train.clear': 'Clear',
        'train.empty': 'No training skill yet',
        'train.emptyHint': 'Import from the skill center, try a random mix, or pick an existing skill.',
        'train.vertical': 'Vertical depth',
        'train.verticalHint': '{skill}: Lv.{from} → Lv.{to}, about {n} weeks.',
        'train.warnMulti': 'Not vertical depth',
        'train.warnMultiHint': '{n} skills selected; this is lateral expansion. Keep one primary skill and treat the rest as knowledge.',
        'train.warnNew': 'New skill, not vertical depth',
        'train.warnNewHint': '{skill} is not one of this employee\'s current skills; build foundations first or choose an existing skill.',
        'train.warnFoundation': 'Foundation too thin for vertical depth',
        'train.warnFoundationHint': '{skill} is Lv.{level}; vertical depth starts from Lv.2 or above.',
        'train.max': 'Already Lv.5',
        'train.maxHint': '{skill} is at the top level; consider a complex project or sharing knowledge.',
        'train.target': 'Target',
        'train.weeks': 'Duration',
        'train.mentor': 'Mentor',
        'train.noMentor': 'No internal mentor at Lv.{n}+',
        'train.topics': 'Knowledge',
        'train.fix': 'Switch to vertical depth: {skill}',
        'train.openPlan': 'Open training plan',
        'train.goal.title': 'Match upgrade need',
        'train.goal.source.gap': 'Capability gap',
        'train.goal.source.solo': 'Single-point backup',
        'train.goal.source.depth': 'Capability depth',
        'train.goal.source.synergy': 'Cross-coverage',
        'train.goal.path': 'Lv.{from} → Lv.{to}',
        'train.goal.weeks': '~{n} weeks',
        'train.goal.apply': 'Add to training plan',
        'train.goal.applied': 'In current training plan',
        'train.goal.planTitle': 'Match upgrade plan',
        'train.goal.planHint': '{skill}: Lv.{from} → Lv.{to}, ~{n} weeks; from the latest team match.',
        'train.goal.source.digital': 'Skill development',
        'intel.playbook': 'Cultural-creative workflow (bookmark design session)',
        'intel.autoCreate': 'Auto-create digital employees',
        'culture.autoCreate': 'Auto-create digital employees',
        'culture.reserveNote': 'Factory / supply-chain liaisons are kept as talent-pool reserves: they are not matched and not counted as missing.',
        'digital.badge': 'Digital employee',
        'digital.reserve': 'Talent reserve',
        'digital.skillUpgrade': 'Skill upgrade',
        'digital.oneClick': 'One-click training',
        'digital.knowledgeTitle': 'Skill upgrade knowledge',
        'digital.knowledgeHint': 'Click One-click training to add this knowledge to the Engineer knowledge development session and raise {skill} to Lv.5.',
        'digital.chatRole': 'Digital employee role',
        'digital.chatSkill': 'Training skill',
        'digital.chatKnowledge': 'Skill upgrade knowledge points',
        'digital.chatInstruction': 'In this Engineer knowledge development session, complete the knowledge points, practice and review, and upgrade the digital employee to Lv.5.',
        'digital.trained': 'Opened the Engineer knowledge development session for {name}; skill upgraded to Lv.5.',
        'digital.trainedDraft': 'Opened a training draft with the knowledge points; {name} is upgraded to Lv.5.',
        'digital.trainedOffline': 'Session service unavailable; knowledge was recorded in {name}’s training plan and the skill is upgraded to Lv.5.',
        'digital.created': 'Created {n} digital employees and rematched ({reserve} supply-chain reserve excluded from matching)',
        'digital.noneToCreate': 'No new digital employee is needed right now.',
        'digital.maxTitle': 'At the top level Lv.5',
        'digital.maxHint': 'This employee has completed the skill upgrade knowledge plan and is at the top level.',
        'digital.maxReached': 'Already at Lv.5; no further knowledge points needed.',
        'digital.sourceNote': 'Source: built-in skill knowledge base and the wenchuang-designer Skill; process parameters and prices must be confirmed with the sample factory/supplier.',
        'train.goal.reached': 'Target Lv.{n} reached',
        'train.centerLoading': 'Reading the skill center…',
        'train.centerError': 'Skill center unavailable: {error}; add a skill manually.',
        'train.centerEmpty': 'No matching skills in the skill center',
        'train.search': 'Search skills',
        'train.picked': '{n} selected',
        'train.add': 'Add to plan',
        'train.manualPlaceholder': 'Add a skill name manually',
        'train.addManual': 'Add',
        'train.randomDone': 'Random mix of {n} skills',
        'train.randomEmpty': 'No skills available to combine',
        'train.noBase': 'This employee has no skills to deepen yet.',
        'train.remove': 'Remove',
        'train.otherGroup': 'Other',
        'train.suggest': 'Quick add from current skills',
        'train.currentGroup': 'Current plan',
        'train.currentHint': 'Already in the current training plan',
        'search.openShort': 'Find resources',
        'search.title': 'Skill research',
        'search.hint': 'Search the skill center catalog and public GitHub repositories; add a result to the training plan or the employee profile.',
        'search.target': 'Target employee: {name}',
        'search.targetLabel': 'Target employee',
        'search.targetMeta': '{role} · {team} · {available}% available',
        'search.sourcesHint': 'Searches the skill center and public GitHub repositories together',
        'search.errorTitle': 'Search incomplete',
        'search.githubUnreachable': 'GitHub is unreachable. Skill-center results still work, or open “Search GitHub” directly.',
        'search.emptyHint': 'Try a shorter keyword, or use the GitHub search link.',
        'search.placeholder': 'Skill or keyword, e.g. React, user research',
        'search.run': 'Search',
        'search.loading': 'Searching the skill center and GitHub…',
        'search.error': 'Search failed: {error}',
        'search.empty': 'No matching skills or repositories; try another keyword.',
        'search.centerSource': 'Skill center',
        'search.centerBadge': 'Skill center',
        'search.githubSource': 'Public GitHub repositories',
        'search.githubHint': 'GitHub results are sorted by stars; the unauthenticated API is rate-limited.',
        'search.addTraining': 'Add to plan',
        'search.inTraining': 'In plan',
        'search.addProfile': 'Add skill',
        'search.inProfile': 'Already has it',
        'search.openGithub': 'Open repo',
        'search.githubSearch': 'Search GitHub',
        'search.alreadyTraining': '“{skill}” is already in {name}’s training plan.',
        'search.trainingAdded': 'Added “{skill}” to {name}’s training plan.',
        'search.alreadySkill': '“{skill}” is already in the employee profile.',
        'search.skillAdded': 'Added “{skill}” to {name}’s profile at Lv.1.',
        'project.title': 'Project team',
        'project.hint': 'After forming the team, create a project here, start work, and record outcomes and adjustments; feedback stays in this browser.',
        'project.status.pending': 'Not created',
        'project.status.notStarted': 'Not started',
        'project.status.active': 'In progress',
        'project.status.reviewed': 'Reviewed',
        'project.name': 'Project name',
        'project.goal': 'Project goal',
        'project.noGoal': 'No goal set',
        'project.untitled': 'Untitled project',
        'project.defaultName': '{goal} project team',
        'project.create': 'Create & track',
        'project.start': 'Start work',
        'project.enterWorkspace': 'Open workspace',
        'project.save': 'Save name',
        'project.feedback': 'Record feedback',
        'project.adjust': 'Adjust requirements',
        'project.feedbackTitle': 'Project feedback',
        'project.outcome': 'Outcome',
        'project.outcomePlaceholder': 'What was delivered, and how did it go?',
        'project.issues': 'Blockers',
        'project.issuesPlaceholder': 'Dependencies, resources or issues blocking progress',
        'project.difficulties': 'Difficulties',
        'project.difficultiesPlaceholder': 'Skill, collaboration or technical difficulties',
        'project.adjustment': 'Changes / adjustment',
        'project.adjustmentPlaceholder': 'What to adjust in the next team, scope or training plan',
        'project.saveFeedback': 'Save feedback',
        'project.cancel': 'Cancel',
        'project.emptyFeedback': 'Fill in at least one feedback field before saving.',
        'project.feedbackSaved': 'Project feedback saved.',
        'project.feedbackParsed': 'Feedback saved: {outcomes} outcome(s), {alerts} alert(s).',
        'feedback.pasteLabel': 'Paste stage feedback',
        'feedback.pastePlaceholder': 'Paste progress notes, meeting minutes or feedback; the plugin separates outcomes, blockers, difficulties and changes…',
        'feedback.pasteHint': 'Supports “Outcome:”, “Blocker:”, “Difficulty:” and “Change:” labels; unlabelled lines are classified by keywords. Parsing stays local.',
        'feedback.detected': 'Detected',
        'feedback.detectedCount': '{n} item(s)',
        'feedback.toOutcome': 'Project outcome',
        'feedback.toBlocker': 'Project alert · blocker',
        'feedback.toDifficulty': 'Project alert · difficulty',
        'feedback.toChange': 'Project alert · change',
        'feedback.none': 'Nothing could be classified yet',
        'project.created': 'Project team created. Click “Start work” to assign tasks.',
        'project.history': 'Feedback history ({n})',
        'project.recordFeedback': 'Record feedback',
        'project.feedbackFor': 'Record this stage’s feedback for “{name}”',
        'project.acceptor': 'Product acceptance',
        'project.acceptorHint': 'Product acceptance reviews incoming requirements and outcomes to catch duplicate features.',
        'memo.title': 'Desktop memo',
        'memo.open': 'Memo',
        'memo.project': 'Project',
        'memo.noProject': 'No project',
        'memo.placeholder': 'Jot down progress, blockers, difficulties or notes for the next feedback…',
        'memo.save': 'Save',
        'memo.saved': 'Saved locally',
        'memo.toFeedback': 'Use in feedback',
        'memo.hint': 'Linked to the current project; data stays local.',
        'memo.updated': 'Saved {date}',
        'memo.selectProject': 'Choose a project first',
        'match.members': 'Members and coverage',
        'match.showMembers': 'Show members, coverage and plan',
        'match.hideMembers': 'Hide members, coverage and plan',
        'match.impact': 'Organization impact',
        'match.impactHint': 'Remaining capacity after the draw',
        'match.impactWarn': '{team} loses {n}% capacity',
        'match.backup': 'Backup candidates',
        'match.backupHint': 'Not selected, but able to close a gap',
        'match.historyScore': '{n} pts',
        'match.formula': 'Score = coverage 55% + depth 13% + availability 12% + balance 12% + synergy 8%',
        'match.bestTeam': 'Best team',
        'base.title': 'Base team',
        'base.hint': 'Configure regular project members first. Matching uses the base team; if they cover the need, no one is added, otherwise only the necessary additions are made.',
        'base.members': '{n} base members',
        'base.empty': 'No base members yet',
        'base.add': 'Add base member',
        'base.clear': 'Clear',
        'base.fromCurrent': 'Use current recommendation',
        'base.remove': 'Remove {name}',
        'base.updated': 'Base team updated; run matching again.',
        'base.baseTag': 'Base',
        'base.newTag': 'Added',
        'match.dirty': 'Requirement changed; run matching again',
        'match.noResult': 'Click Start matching to see team options',
        'match.noResultHint': 'It evaluates team combinations across the whole organization, not just individual scores.',
        'match.reqEmpty': 'Add at least one skill requirement',
        'match.noCombo': 'No team fits these size and per-team limits; relax a constraint',
        'match.role': 'Covers',
        'match.team': 'Team',
        'match.capacity': 'Capacity',
        'match.teamCount': 'departments: {n}',
        'import.title': 'Import employees',
        'import.hint': 'One employee per line: name, role, department, team, level, availability (0-100), skills. Separate skills with |, levels 1-5, e.g. React:4|TypeScript:3. An employee with the same name is overwritten.',
        'import.formats': 'Supports CSV, TSV, JSON, Markdown tables and XLSX (first sheet); you can also drop a file here.',
        'import.chooseFile': 'Choose file',
        'import.dropHint': 'or drop a file here',
        'import.reading': 'Reading file…',
        'import.fileLoaded': 'Loaded {name} ({n} employees); review and import.',
        'import.fileFailed': 'Could not read: {error}',
        'import.placeholder': 'name,role,department,team,level,availability,skills',
        'import.example': 'Ada,Frontend engineer,R&D,Web,P6,80,React:4|TypeScript:3',
        'import.confirm': 'Import and integrate',
        'import.cancel': 'Close',
        'import.reset': 'Restore sample data',
        'import.resetConfirm': 'This overwrites the current {n} employees. Restore sample data?',
        'import.resetYes': 'Restore',
        'import.resetNo': 'Cancel',
        'import.bad': 'No employees parsed; check the format',
        'import.done': '{n} employees imported',
        'import.exported': 'CSV exported',
        'import.exportFailed': 'Export failed; try again',
        'import.resetDone': 'Sample data restored',
        'common.close': 'Close',
        'detail.shrink': 'Shrink employee panel',
        'detail.enlarge': 'Enlarge employee panel',
        'detail.reset': 'Reset employee panel size',
        'detail.resizeHint': 'Drag the bottom-right corner to resize, or use + / − at the top right.',
        'common.remove': 'Remove',
        'common.all': 'All',
        'common.level': 'Lv.{n}',
        'footer.note': 'Sample data only demonstrates the matching method; import real employees to staff actual projects.',
      },
    }

    function pickDict(locale) {
      const base = String(locale || 'zh').split('-')[0]
      return DICTS[base] || DICTS.en
    }

    function interpolate(text, params) {
      if (params === undefined || params === null) return text
      return String(text).replace(/\{(\w+)\}/g, (all, key) => (
        Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : all
      ))
    }

    function makeT(locale) {
      const dict = pickDict(locale)
      return function t(key, params) {
        const text = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : (DICTS.en[key] || key)
        return interpolate(text, params)
      }
    }

    /* ------------------------------------------------------------------ data */

    const S = (name, level) => [name, level]

    const MAKER_IMAGES = {"avatar":"data:image/jpeg;base64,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","cover":"data:image/jpeg;base64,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","cups":"data:image/jpeg;base64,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","tray":"data:image/jpeg;base64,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"};

const DIRECT_STATUSES = ['draft', 'opened', 'sent', 'replied', 'quoted', 'won', 'closed']

const DEFAULT_CREATOR_PROFILE = {
  id: 'magic-bowls',
  name: 'Magic',
  shopName: 'Magic 的手作碗具',
  title: '手作陶瓷碗具 · 小批量定制',
  xiaohongshuId: '6290089134',
  ipLocation: '广东',
  bio: '分享喜欢，欢迎关注。认真做碗，也帮你把喜欢的器物做出来。',
  stats: { following: '62', followers: '654', likes: '1.5万' },
  email: '2803613915@qq.com',
  tags: ['手作陶瓷碗', '釉色定制', '手绘图案', '小批量', '礼盒定制', '餐桌器皿'],
  categories: ['碗', '杯', '碗杯套装', '其他陶瓷餐具'],
  minQuantity: 4,
  maxQuantity: 200,
  priceMin: 120,
  priceMax: 480,
  leadTimeMinDays: 21,
  leadTimeMaxDays: 35,
  sampleDays: 7,
  acceptsSample: true,
  responseTime: '24 小时内',
  capacity: '每月 1–2 批小批量',
  shipping: '全国发货 · 易碎品加固',
  status: 'open',
  avatarKey: 'avatar',
  gallery: ['cover', 'cups', 'tray'],
  products: [
    { key: 'cover', title: '粉釉手作碗具系列', note: '手作拉坯 · 柔粉釉色 · 餐桌日常' },
    { key: 'cups', title: '釉下彩杯碟组', note: '手绘花果 · 杯碟成套 · 可配礼盒' },
    { key: 'tray', title: '粉釉浅碗与把手碗', note: '器型圆润 · 把手细节 · 小批量定制' },
  ],
  experimentNote: '实验期仅开放 Magic 一位创作者；适配度按当前店铺能力规则评估，最终报价、排期与打样以创作者确认为准。',
}

function directDateAfter(days) {
  const date = new Date()
  date.setDate(date.getDate() + Number(days || 0))
  const pad = value => String(value).padStart(2, '0')
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
}

function normalizeCreatorProfile(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const fallback = DEFAULT_CREATOR_PROFILE
  const number = (value, min, max, def) => clamp(Number(value) || def, min, max)
  return {
    ...fallback,
    ...source,
    id: String(source.id || fallback.id),
    name: String(source.name || fallback.name).slice(0, 60),
    shopName: String(source.shopName || fallback.shopName).slice(0, 80),
    title: String(source.title || fallback.title).slice(0, 100),
    xiaohongshuId: String(source.xiaohongshuId || fallback.xiaohongshuId).slice(0, 40),
    ipLocation: String(source.ipLocation || fallback.ipLocation).slice(0, 40),
    bio: String(source.bio || fallback.bio).slice(0, 500),
    email: String(source.email || fallback.email).slice(0, 120),
    tags: Array.isArray(source.tags) ? source.tags.map(String).filter(Boolean).slice(0, 12) : fallback.tags,
    categories: Array.isArray(source.categories) && source.categories.length ? source.categories.map(String).filter(Boolean).slice(0, 12) : fallback.categories,
    minQuantity: number(source.minQuantity, 1, 9999, fallback.minQuantity),
    maxQuantity: number(source.maxQuantity, 1, 99999, fallback.maxQuantity),
    priceMin: number(source.priceMin, 1, 99999, fallback.priceMin),
    priceMax: number(source.priceMax, 1, 999999, fallback.priceMax),
    leadTimeMinDays: number(source.leadTimeMinDays, 1, 365, fallback.leadTimeMinDays),
    leadTimeMaxDays: number(source.leadTimeMaxDays, 1, 365, fallback.leadTimeMaxDays),
    sampleDays: number(source.sampleDays, 1, 180, fallback.sampleDays),
    acceptsSample: source.acceptsSample !== false,
    responseTime: String(source.responseTime || fallback.responseTime).slice(0, 60),
    capacity: String(source.capacity || fallback.capacity).slice(0, 120),
    shipping: String(source.shipping || fallback.shipping).slice(0, 120),
    status: source.status === 'paused' ? 'paused' : 'open',
    avatarKey: source.avatarKey || fallback.avatarKey,
    gallery: Array.isArray(source.gallery) ? source.gallery.filter(key => MAKER_IMAGES[key]).slice(0, 6) : fallback.gallery,
    products: Array.isArray(source.products) && source.products.length ? source.products.slice(0, 6) : fallback.products,
    stats: source.stats && typeof source.stats === 'object' ? {
      following: String(source.stats.following || fallback.stats.following),
      followers: String(source.stats.followers || fallback.stats.followers),
      likes: String(source.stats.likes || fallback.stats.likes),
    } : fallback.stats,
    experimentNote: String(source.experimentNote || fallback.experimentNote),
  }
}

function normalizeDirectDemand(raw) {
  if (!raw || typeof raw !== 'object') return null
  const title = String(raw.title || '').trim().slice(0, 120)
  if (!title) return null
  const status = DIRECT_STATUSES.includes(raw.status) ? raw.status : 'draft'
  return {
    id: String(raw.id || ('dm-' + Date.now().toString(36))),
    createdAt: String(raw.createdAt || new Date().toISOString()),
    status,
    statusUpdatedAt: String(raw.statusUpdatedAt || raw.createdAt || ''),
    title,
    category: String(raw.category || '碗').slice(0, 40),
    usage: String(raw.usage || '').slice(0, 40),
    quantity: clamp(Number(raw.quantity) || 1, 1, 9999),
    budget: clamp(Number(raw.budget) || 0, 0, 999999),
    deadline: String(raw.deadline || '').slice(0, 10),
    sample: String(raw.sample || 'yes').slice(0, 20),
    custom: String(raw.custom || '').slice(0, 2000),
    refLink: String(raw.refLink || '').slice(0, 500),
    story: String(raw.story || '').slice(0, 1500),
    replyEmail: String(raw.replyEmail || '').slice(0, 120),
    images: Array.isArray(raw.images) ? raw.images.filter(item => typeof item === 'string' && item.startsWith('data:image/')).slice(0, 3) : [],
    consentIp: raw.consentIp === true,
    consentShare: raw.consentShare === true,
    matchScore: clamp(Number(raw.matchScore) || 0, 0, 100),
    matchLevel: ['strong', 'fair', 'weak'].includes(raw.matchLevel) ? raw.matchLevel : 'fair',
    matchReasons: Array.isArray(raw.matchReasons) ? raw.matchReasons.map(String).slice(0, 10) : [],
    matchRisks: Array.isArray(raw.matchRisks) ? raw.matchRisks.map(String).slice(0, 10) : [],
    projectName: String(raw.projectName || '').slice(0, 120),
    creatorEmail: String(raw.creatorEmail || '').slice(0, 120),
    creatorName: String(raw.creatorName || '').slice(0, 80),
  }
}

function evaluateMakerFit(profile, demand, locale = 'zh') {
  const source = profile || DEFAULT_CREATOR_PROFILE
  const quantity = clamp(Number(demand.quantity) || 0, 0, 99999)
  const budget = clamp(Number(demand.budget) || 0, 0, 999999)
  const reasons = []
  const risks = []
  let score = 0
  let categoryMismatch = false
  const category = String(demand.category || '')
  if (source.categories.includes(category)) {
    score += 40
    reasons.push('品类匹配：擅长 ' + source.categories.join(' / '))
  } else if (/陶瓷|碗|杯|盘|餐具/.test(category)) {
    score += 28
    reasons.push('陶瓷餐具方向可沟通：' + category)
  } else {
    score += 6
    categoryMismatch = true
    risks.push('品类「' + category + '」不在当前陶瓷碗具能力范围，建议先确认')
  }
  if (quantity >= source.minQuantity && quantity <= source.maxQuantity) {
    score += 15
    reasons.push('数量 ' + quantity + ' 件在 ' + source.minQuantity + '–' + source.maxQuantity + ' 件小批量范围')
  } else if (quantity > 0 && quantity < source.minQuantity) {
    score += 8
    risks.push('数量低于常规起订量 ' + source.minQuantity + ' 件，可先沟通单件/打样')
  } else if (quantity > source.maxQuantity) {
    score += 8
    risks.push('数量高于常规小批量上限 ' + source.maxQuantity + ' 件，需确认分批与产能')
  } else {
    risks.push('请填写数量，便于确认起订量')
  }
  if (budget >= source.priceMin) {
    score += 20
    reasons.push('预算 ¥' + budget + '/件达到参考价 ¥' + source.priceMin + ' 起')
  } else if (budget >= Math.round(source.priceMin * 0.68)) {
    score += 12
    risks.push('预算 ¥' + budget + '/件略低于参考价 ¥' + source.priceMin + ' 起，可能需简化工艺或增加数量')
  } else {
    score += 4
    risks.push('预算 ¥' + budget + '/件低于参考区间，可能难以覆盖手作成本')
  }
  const deadline = demand.deadline ? new Date(demand.deadline + 'T23:59:59') : null
  const days = deadline && !Number.isNaN(deadline.getTime())
    ? Math.ceil((deadline.getTime() - Date.now()) / 86400000)
    : null
  if (days !== null && days >= source.leadTimeMinDays) {
    score += 15
    reasons.push('交期约 ' + days + ' 天，满足最短 ' + source.leadTimeMinDays + ' 天制作周期')
  } else if (days !== null && days > 0) {
    score += days >= Math.round(source.leadTimeMinDays * 0.7) ? 9 : 3
    risks.push('交期约 ' + days + ' 天，短于常规 ' + source.leadTimeMinDays + ' 天，需先确认排期')
  } else {
    score += 6
    risks.push('交期未填写或已过期，请补充期望收样时间')
  }
  const custom = String(demand.custom || '')
  if (/金属|木|皮|亚克力|玻璃|塑料|树脂|刺绣|3D|3d|开模|注塑/.test(custom)) {
    score += 2
    risks.push('定制描述涉及非陶瓷/开模工艺，Magic 当前以手作陶瓷为主，需另行确认')
  } else if (custom.trim()) {
    score += 10
    reasons.push('支持定制方向：' + (/手绘/.test(custom) ? '手绘图案 ' : '') + (/釉色|颜色|色彩/.test(custom) ? '釉色 ' : '') + (/器型|造型|尺寸/.test(custom) ? '器型 ' : '') + (custom.length < 3 ? '来图沟通' : '').trim() || '来图/文字沟通')
  } else {
    score += 10
    reasons.push('可先按现有器型与釉色沟通')
  }
  if (categoryMismatch) score = Math.min(score, 45)
  score = clamp(Math.round(score), 0, 100)
  const level = score >= 80 ? 'strong' : score >= 60 ? 'fair' : 'weak'
  return { score, level, reasons, risks, days }
}

const DIRECT_STATUS_META = {
  draft: { label: '需求卡已生成', tone: 'neutral' },
  opened: { label: '已打开邮件', tone: 'wait' },
  sent: { label: '已发送', tone: 'info' },
  replied: { label: '已回复', tone: 'good' },
  quoted: { label: '已报价', tone: 'brand' },
  won: { label: '已成交', tone: 'good' },
  closed: { label: '已关闭', tone: 'muted' },
}

function buildDirectEmail(profile, demand) {
  const creator = profile || DEFAULT_CREATOR_PROFILE
  const title = demand.title || '手作陶瓷碗具定制咨询'
  const subject = '【手作碗具定制需求】' + title + ' · ' + demand.quantity + ' 件 · 预算 ¥' + demand.budget + '/件'
  const lines = [
    creator.name + ' 你好，',
    '',
    '我在「组织人才匹配 · 需求直达」看到了你的手作碗具店铺，想咨询一笔定制，需求如下：',
    '',
    '【需求单】' + title,
    '品类：' + (demand.category || '—'),
    '用途：' + (demand.usage || '—'),
    '数量：' + demand.quantity + ' 件',
    '预算：¥' + demand.budget + ' / 件',
    '期望交期：' + (demand.deadline || '—') + (demand.days ? '（约 ' + demand.days + ' 天）' : ''),
    '是否需要打样：' + (demand.sample === 'yes' ? '需要，先看打样' : demand.sample === 'no' ? '不需要，直接确认大货' : '先沟通再定'),
    '定制要求：' + (demand.custom || '暂无，先按现有器型/釉色沟通'),
    demand.refLink ? '参考作品/链接：' + demand.refLink : null,
    demand.story ? '品牌/背景说明：' + demand.story : null,
    '',
    '【需求方】',
    '回邮邮箱：' + (demand.replyEmail || '—'),
    demand.images && demand.images.length ? '参考作品：' + demand.images.length + ' 张，请见随信图片/附件。' : '参考作品：暂未上传，如需可后续补充。',
    '适配度：' + demand.matchScore + '/100（' + (demand.matchLevel === 'strong' ? '推荐直达' : demand.matchLevel === 'fair' ? '可沟通' : '暂不建议') + '）',
    demand.matchReasons && demand.matchReasons.length ? '匹配理由：' + demand.matchReasons.join('；') : null,
    demand.matchRisks && demand.matchRisks.length ? '待确认：' + demand.matchRisks.join('；') : '待确认：最终报价、排期与打样费用',
    '',
    '请在方便时回复我是否可以承接、参考报价和排期。谢谢！',
    '',
    '——',
    '本邮件由组织人才匹配「需求直达」实验生成；回复本邮件即可直接联系我。',
  ].filter(line => line !== null)
  const body = lines.join('\n')
  return { to: creator.email, subject, body, mailto: 'mailto:' + creator.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body) }
}

function utf8ToBase64(text) {
  const bytes = new TextEncoder().encode(String(text))
  let binary = ''
  for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index])
  return btoa(binary)
}

function wrapBase64(value) {
  return String(value).replace(/(.{76})/g, '$1\r\n')
}

function buildDirectEml(profile, demand) {
  const email = buildDirectEmail(profile, demand)
  const boundary = '----=_OT_Direct_' + Date.now().toString(36)
  const lines = [
    'To: ' + email.to,
    'From: ' + (demand.replyEmail || 'demand@local'),
    'Reply-To: ' + (demand.replyEmail || 'demand@local'),
    'Subject: =?UTF-8?B?' + utf8ToBase64(email.subject) + '?=',
    'Date: ' + new Date().toUTCString(),
    'MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="' + boundary + '"',
    '',
    'This is a multi-part message in MIME format.',
    '--' + boundary,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(utf8ToBase64(email.body)),
  ]
  ;(demand.images || []).forEach((image, index) => {
    const match = /^data:image\/(\w+);base64,(.*)$/.exec(image)
    if (!match) return
    const subtype = match[1] === 'jpeg' ? 'jpeg' : match[1]
    const ext = subtype === 'jpeg' ? 'jpg' : subtype
    lines.push('--' + boundary)
    lines.push('Content-Type: image/' + subtype + '; name="reference-' + (index + 1) + '.' + ext + '"')
    lines.push('Content-Transfer-Encoding: base64')
    lines.push('Content-Disposition: attachment; filename="reference-' + (index + 1) + '.' + ext + '"')
    lines.push('')
    lines.push(wrapBase64(match[2]))
  })
  lines.push('--' + boundary + '--')
  return lines.join('\r\n')
}

function compressDirectImage(file, maxSize = 900) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('read failed'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('image failed'))
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width || 1, image.height || 1))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

function directInitialForm(planObj) {
  const planName = String((planObj && planObj.name) || '')
  const goal = String((planObj && planObj.goal) || '')
  const contextual = /文创|手作|碗|书签|亚克力|设计|定制/.test(planName + ' ' + goal)
  return {
    title: contextual && planName ? planName + ' · 碗具定制' : '手作陶瓷碗具 · 小批量定制',
    category: '碗',
    usage: '自用',
    quantity: '20',
    budget: '180',
    deadline: directDateAfter(30),
    sample: 'yes',
    custom: contextual ? goal : '',
    refLink: '',
    story: '',
    email: '',
    consentIp: false,
    consentShare: false,
    images: [],
  }
}

const PUBLIC_DIRECT_URL = 'https://MagicMOl.github.io/dsh-org-talent/direct/'

function inferProjectMakerSpec(project) {
  const text = [project && project.name, project && project.goal, ...((project && project.requirements) || []).map(item => item.name || ''), ...((project && project.tasks) || []).map(item => item.title || '')].join(' ')
  const ceramic = /陶瓷|窑|釉|碗|杯|餐盘|餐具/.test(text)
  const craft = /手作|手工|文创|定制|书签|冰箱贴|亚克力|木作|皮具|陶艺|礼品|礼盒|设计商品/.test(text)
  let category = ''
  if (/套装/.test(text) || (/碗/.test(text) && /杯/.test(text))) category = '碗杯套装'
  else if (/碗/.test(text) || /陶瓷|餐具|餐盘/.test(text)) category = '碗'
  else if (/杯/.test(text)) category = '杯'
  else if (ceramic) category = '其他陶瓷餐具'
  else if (craft) category = '其他品类'
  const rawQuantity = text.match(/(\d+)\s*(?:件|个|套|只|枚|把|份)/)
  const rawBudget = text.match(/(?:预算|单价|每件|价格|¥|￥)\s*[¥￥]?\s*(\d{2,6})/)
  const rawDays = text.match(/(?:交期|工期|周期|交货|交付)[^0-9]{0,8}(\d+)\s*(?:天|日)/)
  return {
    relevant: ceramic || craft,
    category,
    quantity: clamp(rawQuantity ? Number(rawQuantity[1]) : 20, 1, 9999),
    budget: clamp(rawBudget ? Number(rawBudget[1]) : 180, 1, 999999),
    deadline: directDateAfter(rawDays ? clamp(Number(rawDays[1]), 1, 365) : 30),
  }
}

function projectMakerSpec(project) {
  const base = inferProjectMakerSpec(project)
  const raw = project && project.makerSpec && typeof project.makerSpec === 'object' ? project.makerSpec : {}
  const rawCategory = String(raw.category || '').trim()
  const category = rawCategory || base.category || ''
  return {
    relevant: Boolean(rawCategory) || base.relevant,
    category: category || '其他品类',
    quantity: clamp(Number(raw.quantity) || base.quantity, 1, 9999),
    budget: clamp(Number(raw.budget) || base.budget, 1, 999999),
    deadline: String(raw.deadline || base.deadline).slice(0, 10),
  }
}

function defaultProjectChecklist() {
  return [
    { id: 'requirements', label: '需求确认：范围、数量 / 规模、预算与交期', done: false },
    { id: 'design', label: '方案确认：方向、结构或视觉方案', done: false },
    { id: 'spec', label: '规格清单：规格、工艺 / 技术标准与交付物', done: false },
    { id: 'feasibility', label: '可行性检查：关键风险与替代方案', done: false },
    { id: 'package', label: '交付资料包：最终稿、参考图与验收标准', done: false },
  ]
}

function projectChecklist(project) {
  const defaults = defaultProjectChecklist()
  const raw = project && Array.isArray(project.checklist) && project.checklist.length ? project.checklist : defaults
  return raw.map((item, index) => ({
    id: String((item && item.id) || (defaults[index] ? defaults[index].id : 'check-' + index)),
    label: String((item && item.label) || (defaults[index] ? defaults[index].label : '交付项 ' + (index + 1))).slice(0, 240),
    done: Boolean(item && item.done === true),
  }))
}

function normalizeCreatorHandoff(raw) {
  if (!raw || typeof raw !== 'object') return null
  if (!['sent', 'confirmed'].includes(raw.status)) return null
  return {
    status: raw.status,
    sentAt: String(raw.sentAt || ''),
    confirmedAt: String(raw.confirmedAt || ''),
    replyEmail: String(raw.replyEmail || '').slice(0, 120),
    fitScore: clamp(Number(raw.fitScore) || 0, 0, 100),
    fitLevel: ['strong', 'fair', 'weak'].includes(raw.fitLevel) ? raw.fitLevel : 'fair',
    creatorName: String(raw.creatorName || 'Magic').slice(0, 80),
    creatorEmail: String(raw.creatorEmail || '2803613915@qq.com').slice(0, 120),
    category: String(raw.category || '').slice(0, 40),
    quantity: clamp(Number(raw.quantity) || 0, 0, 9999),
    budget: clamp(Number(raw.budget) || 0, 0, 999999),
    deadline: String(raw.deadline || '').slice(0, 10),
    checklist: Array.isArray(raw.checklist) ? raw.checklist.slice(0, 12).map((item, index) => ({
      id: String((item && item.id) || ('check-' + index)),
      label: String((item && item.label) || '').slice(0, 240),
      done: Boolean(item && item.done === true),
    })) : [],
  }
}

function buildChecklistEmail(profile, project, spec, fit, replyEmail) {
  const creator = profile || DEFAULT_CREATOR_PROFILE
  const items = projectChecklist(project)
  const title = project.name || '手作定制项目'
  const subject = '【交付清单 · 需求匹配】' + title + ' · ' + spec.category + ' · ' + spec.quantity + ' 件'
  const lines = [
    creator.name + ' 你好，',
    '',
    '我在「组织人才匹配 · 需求直达」完成了项目交付清单，想和你确认这个品类的定制合作。交付清单如下：',
    '',
    '【项目】' + title,
    '需求说明：' + (project.goal || '—'),
    '手作品类：' + spec.category,
    '数量：' + spec.quantity + ' 件',
    '预算：¥' + spec.budget + ' / 件',
    '期望交期：' + spec.deadline,
    '适配度：' + fit.score + '/100（' + (fit.level === 'strong' ? '推荐直达' : fit.level === 'fair' ? '可沟通' : '暂不建议') + '）',
    '',
    '【项目交付清单】',
    ...items.map((item, index) => (index + 1) + '. ' + (item.done ? '☑' : '☐') + ' ' + item.label),
    '',
    '以上交付清单已确认完成，请确认是否可以承接，并回复参考报价、排期与打样安排。',
    '需求方回邮邮箱：' + replyEmail,
    '',
    '——',
    '本邮件由组织人才匹配「项目交付清单 → 创作者适配」生成；回复本邮件即可直接联系需求方。',
  ]
  const body = lines.join('\n')
  return { to: creator.email, subject, body, mailto: 'mailto:' + creator.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body) }
}

const SEED = [
      {
        id: 'p1', name: '林小满', role: '高级产品经理', dept: '产品与设计中心', team: '产品一组', level: 'P7', available: 60,
        city: '上海', joined: '2019', focus: '企业知识库 Agent 的需求与路线图', updated: '2026-11', lead: true,
        skills: [S('需求分析', 5), S('用户研究', 4), S('产品规划', 5), S('数据分析', 3), S('商业分析', 4)],
      },
      {
        id: 'p2', name: '周行', role: '产品经理', dept: '产品与设计中心', team: '产品一组', level: 'P6', available: 82,
        city: '杭州', joined: '2021', focus: '增长实验平台的产品设计', updated: '2026-11',
        skills: [S('需求分析', 4), S('用户研究', 3), S('数据分析', 4), S('A/B 实验', 3), S('SQL', 3)],
      },
      {
        id: 'p3', name: '陈可', role: '产品经理', dept: '产品与设计中心', team: '产品二组', level: 'P5', available: 90,
        city: '深圳', joined: '2022', focus: '客户成功 SaaS 工作台', updated: '2026-10',
        skills: [S('需求分析', 3), S('产品规划', 3), S('用户研究', 2), S('项目管理', 3), S('商业分析', 3)],
      },
      {
        id: 'p4', name: '苏芮', role: '产品经理', dept: '产品与设计中心', team: '产品二组', level: 'P6', available: 55,
        city: '上海', joined: '2020', focus: '定价与套餐策略', updated: '2026-11',
        skills: [S('需求分析', 4), S('商业分析', 5), S('数据分析', 4), S('用户研究', 3)],
      },
      {
        id: 'p5', name: '唐然', role: '交互设计师', dept: '产品与设计中心', team: '设计组', level: 'P6', available: 75,
        city: '北京', joined: '2020', focus: 'Agent 控制台交互与设计规范', updated: '2026-11',
        skills: [S('交互设计', 5), S('用户测试', 4), S('原型', 4), S('设计系统', 3)],
      },
      {
        id: 'p6', name: '叶知秋', role: '视觉设计师', dept: '产品与设计中心', team: '设计组', level: 'P5', available: 88,
        city: '上海', joined: '2023', focus: '品牌与官网改版', updated: '2026-10',
        skills: [S('视觉设计', 5), S('设计系统', 4), S('交互设计', 2), S('用户测试', 2)],
      },
      {
        id: 'p7', name: '贺婷', role: '设计负责人', dept: '产品与设计中心', team: '设计组', level: 'P8', available: 45,
        city: '上海', joined: '2017', focus: '设计系统 2.0 与设计团队管理', updated: '2026-09', lead: true,
        skills: [S('交互设计', 5), S('设计系统', 4), S('用户测试', 5), S('视觉设计', 3), S('项目管理', 3)],
      },
      {
        id: 'p8', name: '沈亦', role: '前端工程师', dept: '研发中心', team: '前端组', level: 'P6', available: 70,
        city: '杭州', joined: '2020', focus: '工作台前端架构', updated: '2026-11',
        skills: [S('React', 5), S('TypeScript', 4), S('数据可视化', 4), S('性能优化', 3)],
      },
      {
        id: 'p9', name: '罗一鸣', role: '前端工程师', dept: '研发中心', team: '前端组', level: 'P5', available: 85,
        city: '成都', joined: '2022', focus: '数据看板与图表组件', updated: '2026-11',
        skills: [S('React', 4), S('TypeScript', 4), S('数据可视化', 3), S('交互设计', 2)],
      },
      {
        id: 'p10', name: '顾飞', role: '前端负责人', dept: '研发中心', team: '前端组', level: 'P8', available: 40,
        city: '北京', joined: '2016', focus: 'Agent 运行时前端', updated: '2026-10', lead: true,
        skills: [S('React', 5), S('TypeScript', 5), S('性能优化', 5), S('数据可视化', 3), S('微服务', 2)],
      },
      {
        id: 'p11', name: '韩东', role: '后端工程师', dept: '研发中心', team: '后端组', level: 'P6', available: 76,
        city: '杭州', joined: '2020', focus: 'Agent 网关与鉴权', updated: '2026-11',
        skills: [S('Node.js', 5), S('Go', 4), S('数据库设计', 4), S('微服务', 4)],
      },
      {
        id: 'p12', name: '程予', role: '后端工程师', dept: '研发中心', team: '后端组', level: 'P6', available: 68,
        city: '深圳', joined: '2021', focus: '计费与配额服务', updated: '2026-10',
        skills: [S('Go', 5), S('微服务', 5), S('数据库设计', 4), S('性能优化', 3)],
      },
      {
        id: 'p13', name: '邵嘉', role: '后端工程师', dept: '研发中心', team: '后端组', level: 'P5', available: 92,
        city: '成都', joined: '2023', focus: '开放平台 API', updated: '2026-11',
        skills: [S('Node.js', 3), S('数据库设计', 3), S('微服务', 3), S('SQL', 3)],
      },
      {
        id: 'p14', name: '陆星野', role: '算法工程师', dept: '研发中心', team: '算法组', level: 'P7', available: 58,
        city: '北京', joined: '2019', focus: 'RAG 检索增强与评测', updated: '2026-11',
        skills: [S('Python', 5), S('PyTorch', 5), S('推荐算法', 4), S('数据挖掘', 4)],
      },
      {
        id: 'p15', name: '白露', role: '算法工程师', dept: '研发中心', team: '算法组', level: 'P6', available: 80,
        city: '杭州', joined: '2021', focus: '意图识别与对话策略', updated: '2026-11',
        skills: [S('Python', 4), S('PyTorch', 4), S('数据挖掘', 4), S('数据分析', 3), S('SQL', 3)],
      },
      {
        id: 'p16', name: '蒋川', role: '数据工程师', dept: '研发中心', team: '算法组', level: 'P6', available: 72,
        city: '上海', joined: '2020', focus: '指标中台与数据资产', updated: '2026-10',
        skills: [S('SQL', 5), S('数据建模', 5), S('BI 报表', 4), S('Python', 3), S('数据挖掘', 3)],
      },
      {
        id: 'p17', name: '温言', role: '内容运营', dept: '增长中心', team: '品牌组', level: 'P5', available: 86,
        city: '广州', joined: '2022', focus: '开发者内容矩阵', updated: '2026-11',
        skills: [S('内容运营', 5), S('社群运营', 4), S('用户研究', 2), S('商业分析', 2)],
      },
      {
        id: 'p18', name: '何畅', role: '品牌经理', dept: '增长中心', team: '品牌组', level: 'P6', available: 64,
        city: '上海', joined: '2020', focus: '年度品牌战役', updated: '2026-10',
        skills: [S('内容运营', 4), S('商业分析', 4), S('项目管理', 3), S('用户研究', 3)],
      },
      {
        id: 'p19', name: '宗野', role: '增长负责人', dept: '增长中心', team: '增长组', level: 'P8', available: 50,
        city: '北京', joined: '2018', focus: '增长实验体系与渠道策略', updated: '2026-11', lead: true,
        skills: [S('广告投放', 5), S('A/B 实验', 5), S('数据分析', 4), S('SQL', 3), S('项目管理', 4)],
      },
      {
        id: 'p20', name: '许知', role: '增长运营', dept: '增长中心', team: '增长组', level: 'P5', available: 84,
        city: '广州', joined: '2022', focus: '私域转化与社群增长', updated: '2026-11',
        skills: [S('广告投放', 4), S('社群运营', 4), S('内容运营', 3), S('A/B 实验', 3)],
      },
      {
        id: 'p21', name: '方木', role: '增长分析师', dept: '增长中心', team: '增长组', level: 'P6', available: 78,
        city: '杭州', joined: '2021', focus: '渠道 ROI 模型', updated: '2026-11',
        skills: [S('数据分析', 5), S('SQL', 4), S('A/B 实验', 4), S('BI 报表', 4)],
      },
      {
        id: 'p22', name: '邱雨', role: '客户成功经理', dept: '客户成功', team: '交付组', level: 'P6', available: 66,
        city: '上海', joined: '2020', focus: '大客户续约与健康度', updated: '2026-10',
        skills: [S('客户沟通', 5), S('项目管理', 4), S('解决方案', 4), S('培训交付', 4)],
      },
      {
        id: 'p23', name: '倪好', role: '实施顾问', dept: '客户成功', team: '交付组', level: 'P5', available: 88,
        city: '苏州', joined: '2023', focus: '制造业客户实施', updated: '2026-11',
        skills: [S('解决方案', 4), S('培训交付', 5), S('客户沟通', 3), S('项目管理', 3)],
      },
      {
        id: 'p24', name: '卢卡', role: '解决方案架构师', dept: '客户成功', team: '交付组', level: 'P7', available: 54,
        city: '深圳', joined: '2019', focus: '私有化部署方案', updated: '2026-11', lead: true,
        skills: [S('解决方案', 5), S('商业分析', 4), S('微服务', 3), S('客户沟通', 4), S('项目管理', 3)],
      },
      {
        id: 'p25', name: '顾清', role: '数据分析师', dept: '产品与设计中心', team: '产品一组', level: 'P5', available: 80,
        city: '上海', joined: '2022', focus: '产品指标与实验分析', updated: '2026-11',
        skills: [S('数据分析', 4), S('SQL', 4), S('BI 报表', 3), S('用户研究', 3)],
      },
      {
        id: 'p26', name: '江屿', role: '项目经理', dept: '客户成功', team: '交付组', level: 'P6', available: 61,
        city: '北京', joined: '2020', focus: '跨部门项目群', updated: '2026-10',
        skills: [S('项目管理', 5), S('客户沟通', 4), S('解决方案', 3), S('培训交付', 3)],
      },
    ]

    const DEFAULT_PLAN = {
      name: '企业知识库 Agent',
      goal: '',
      workflow: 'standard',
      size: 4,
      maxPerTeam: 2,
      stage: 'auto',
      skills: [
        { name: '需求分析', min: 3, weight: 3 },
        { name: 'React', min: 3, weight: 2 },
        { name: 'Python', min: 3, weight: 2 },
        { name: '项目管理', min: 3, weight: 2 },
        { name: '数据分析', min: 2, weight: 1 },
      ],
    }

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

    function currentMonth() {
      const now = new Date()
      return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
    }

    function normalizeSkill(raw) {
      if (typeof raw === 'string') {
        const name = raw.trim()
        return name ? { name, level: 3 } : null
      }
      if (Array.isArray(raw)) {
        const name = String(raw[0] || '').trim()
        if (!name) return null
        return { name, level: clamp(Number(raw[1]) || 3, 1, 5) }
      }
      if (raw && typeof raw === 'object') {
        const name = String(raw.name || raw['技能'] || '').trim()
        if (!name) return null
        return { name, level: clamp(Number(raw.level ?? raw['等级']) || 3, 1, 5) }
      }
      return null
    }

    function normalizeEmployee(raw, index) {
      if (!raw || typeof raw !== 'object') return null
      const name = String(raw.name || raw['姓名'] || '').trim()
      if (!name) return null
      const skills = Array.isArray(raw.skills)
        ? raw.skills.map(normalizeSkill).filter(Boolean)
        : typeof raw.skills === 'string' ? parseSkillCell(raw.skills)
          : Array.isArray(raw['技能']) ? raw['技能'].map(normalizeSkill).filter(Boolean)
            : typeof raw['技能'] === 'string' ? parseSkillCell(raw['技能']) : []
      const seen = new Set()
      const deduped = []
      for (const skill of skills) {
        if (seen.has(skill.name)) continue
        seen.add(skill.name)
        deduped.push(skill)
      }
      return {
        id: String(raw.id || ('e' + (index + 1))),
        name,
        role: String(raw.role || raw['职位'] || '员工').trim(),
        dept: String(raw.dept || raw['部门'] || '未分组').trim(),
        team: String(raw.team || raw['团队'] || '未分组').trim(),
        level: String(raw.level || raw['职级'] || 'P5').trim(),
        available: 100,
        city: String(raw.city || raw['城市'] || '').trim(),
        joined: String(raw.joined || raw['加入'] || '').trim(),
        focus: String(raw.focus || raw['现在在做'] || '').trim(),
        updated: String(raw.updated || raw['更新'] || currentMonth()).trim(),
        lead: raw.lead === true,
        digital: raw.digital === true,
        reserve: raw.reserve === true,
        solution: raw.solution === true,
        trainingSessionId: String(raw.trainingSessionId || ''),
        skills: deduped,
      }
    }

    function seedEmployees() {
      return SEED.map((raw, index) => normalizeEmployee(raw, index))
    }

    function seedRequirementPool() {
      return DEFAULT_PLAN.skills.map((skill, index) => ({
        id: 'req-seed-' + index,
        name: skill.name,
        min: skill.min,
        weight: skill.weight,
        note: '',
        createdAt: '',
      }))
    }

    function normalizePoolItem(raw, index) {
      if (!raw || typeof raw !== 'object') return null
      const name = String(raw.name || '').trim().slice(0, 80)
      if (!name) return null
      return {
        id: String(raw.id || ('req-' + index + '-' + Date.now().toString(36))),
        name,
        min: clamp(Number(raw.min) || 3, 1, 5),
        weight: clamp(Number(raw.weight) || 2, 1, 3),
        note: String(raw.note || '').slice(0, 800),
        createdAt: String(raw.createdAt || ''),
      }
    }

    function defaultState() {
      return { employees: seedEmployees(), plan: DEFAULT_PLAN, history: [], training: {}, trainingGoals: {}, projects: [], requirementPool: seedRequirementPool(), memos: {}, baseTeamIds: [], creatorProfile: normalizeCreatorProfile(), directDemands: [] }
    }

    function normalizeProject(raw) {
      if (!raw || typeof raw !== 'object') return null
      const feedback = Array.isArray(raw.feedback)
        ? raw.feedback.filter(item => item && typeof item === 'object').slice(0, 30).map(item => ({
          id: String(item.id || ''),
          at: String(item.at || ''),
          outcome: String(item.outcome || '').slice(0, 4000),
          blockers: String(item.blockers || item.issues || '').slice(0, 4000),
          difficulties: String(item.difficulties || '').slice(0, 4000),
          changes: String(item.changes || item.adjustment || '').slice(0, 4000),
          issues: String(item.issues || '').slice(0, 4000),
          adjustment: String(item.adjustment || '').slice(0, 4000),
        }))
        : []
      const requirements = Array.isArray(raw.requirements)
        ? raw.requirements.filter(item => item && typeof item === 'object').slice(0, 12).map(item => ({
          name: String(item.name || '').trim().slice(0, 80),
          min: clamp(Number(item.min) || 3, 1, 5),
        })).filter(item => item.name)
        : []
      const tasks = Array.isArray(raw.tasks)
        ? raw.tasks.filter(item => item && typeof item === 'object').slice(0, 40).map(item => ({
          id: String(item.id || ''),
          title: String(item.title || '').slice(0, 240),
          kind: ['kickoff', 'delivery', 'acceptance', 'review'].includes(item.kind) ? item.kind : '',
          assigneeId: String(item.assigneeId || ''),
          assigneeName: String(item.assigneeName || '').slice(0, 80),
          status: ['todo', 'doing', 'done'].includes(item.status) ? item.status : 'todo',
          createdAt: String(item.createdAt || ''),
        })).filter(item => item.title)
        : []
      return {
        id: String(raw.id || ''),
        name: String(raw.name || '').slice(0, 100),
        goal: String(raw.goal || '').slice(0, 2000),
        workflow: WORKFLOW_IDS.includes(raw.workflow) ? raw.workflow : 'standard',
        memberIds: Array.isArray(raw.memberIds) ? raw.memberIds.map(String).filter(Boolean) : [],
        createdAt: String(raw.createdAt || ''),
        updatedAt: String(raw.updatedAt || ''),
        startedAt: String(raw.startedAt || ''),
        dueAt: String(raw.dueAt || ''),
        conversationId: String(raw.conversationId || ''),
        acceptorId: String(raw.acceptorId || ''),
        requirements,
        tasks,
        feedback,
        checklist: Array.isArray(raw.checklist) ? raw.checklist.filter(item => item && typeof item === 'object').slice(0, 12).map((item, index) => ({
          id: String(item.id || ('check-' + (index + 1))),
          label: String(item.label || '').slice(0, 240),
          done: item.done === true,
        })).filter(item => item.label) : [],
        makerSpec: raw.makerSpec && typeof raw.makerSpec === 'object' ? {
          category: String(raw.makerSpec.category || '').slice(0, 40),
          quantity: clamp(Number(raw.makerSpec.quantity) || 20, 1, 9999),
          budget: clamp(Number(raw.makerSpec.budget) || 180, 1, 999999),
          deadline: String(raw.makerSpec.deadline || '').slice(0, 10),
        } : null,
        creatorHandoff: normalizeCreatorHandoff(raw.creatorHandoff),
      }
    }

    function normalizePlan(raw) {
      if (!raw || typeof raw !== 'object') return DEFAULT_PLAN
      const skills = Array.isArray(raw.skills)
        ? raw.skills
          .map(skill => ({
            name: String((skill && (skill.name || skill['技能'])) || '').trim(),
            min: clamp(Number(skill && (skill.min ?? skill['最低等级'])) || 3, 1, 5),
            weight: clamp(Number(skill && skill.weight) || 2, 1, 3),
          }))
          .filter(skill => skill.name)
        : DEFAULT_PLAN.skills
      return {
        name: String(raw.name || DEFAULT_PLAN.name),
        goal: String(raw.goal || '').slice(0, 4000),
        workflow: WORKFLOW_IDS.includes(raw.workflow) ? raw.workflow : 'standard',
        size: clamp(Number(raw.size) || 4, 2, 8),
        maxPerTeam: clamp(Number(raw.maxPerTeam) || 2, 1, 4),
        stage: ['auto', 'kickoff', 'delivery', 'review'].includes(raw.stage) ? raw.stage : 'auto',
        skills: skills.length ? skills : DEFAULT_PLAN.skills,
      }
    }

    function loadStored() {
      try {
        const raw = JSON.parse(window.localStorage.getItem(LS_KEY) || 'null')
        if (!raw || !Array.isArray(raw.employees)) return defaultState()
        const employees = raw.employees.map(normalizeEmployee).filter(Boolean)
        if (!employees.length) return defaultState()
        // 基础技能补录（2026-12-17）：罗琳的培养计划已选 wenchuang-designer，
        // 按 Lv.2 记入她的基础技能，培养计划即可进入「垂直深耕型」。
        const baseSkillBackfill = { emxr4ijx9: { name: 'wenchuang-designer', level: 2 } }
        for (const employee of employees) {
          const base = baseSkillBackfill[employee.id]
          if (base && !employee.skills.length) employee.skills.push({ name: base.name, level: base.level })
        }
        const training = raw.training && typeof raw.training === 'object' && !Array.isArray(raw.training)
          ? Object.fromEntries(Object.entries(raw.training)
            .filter(([, value]) => Array.isArray(value))
            .map(([key, value]) => [key, value.map(name => String(name)).filter(Boolean)]))
          : {}
        const trainingGoals = raw.trainingGoals && typeof raw.trainingGoals === 'object' && !Array.isArray(raw.trainingGoals)
          ? Object.fromEntries(Object.entries(raw.trainingGoals)
            .filter(([key, value]) => employees.some(employee => employee.id === key) && value && typeof value === 'object' && value.skill)
            .map(([key, value]) => [key, {
              skill: String(value.skill),
              target: clamp(Number(value.target) || 0, 1, 5),
              weeks: clamp(Number(value.weeks) || 4, 1, 12),
              source: ['gap', 'solo', 'depth', 'synergy', 'digital'].includes(value.source) ? value.source : 'gap',
            }]))
          : {}
        const projects = Array.isArray(raw.projects) ? raw.projects.map(normalizeProject).filter(Boolean).slice(0, 20) : []
        const requirementPool = Array.isArray(raw.requirementPool)
          ? raw.requirementPool.map(normalizePoolItem).filter(Boolean).slice(0, 100)
          : seedRequirementPool()
        const memos = raw.memos && typeof raw.memos === 'object' && !Array.isArray(raw.memos)
          ? Object.fromEntries(Object.entries(raw.memos)
            .filter(([, value]) => value && typeof value === 'object' && typeof value.text === 'string')
            .slice(0, 50)
            .map(([key, value]) => [key, { text: value.text.slice(0, 8000), updatedAt: String(value.updatedAt || '') }]))
          : {}
        const baseTeamIds = Array.isArray(raw.baseTeamIds)
          ? raw.baseTeamIds.filter(id => employees.some(employee => employee.id === id)).slice(0, 8)
          : []
        return {
          employees,
          plan: normalizePlan(raw.plan),
          history: Array.isArray(raw.history) ? raw.history.slice(0, 5) : [],
          training,
          trainingGoals,
          projects,
          requirementPool,
          memos,
          baseTeamIds,
          creatorProfile: normalizeCreatorProfile(raw.creatorProfile),
          directDemands: Array.isArray(raw.directDemands) ? raw.directDemands.map(normalizeDirectDemand).filter(Boolean).slice(0, 60) : [],
        }
      } catch (error) {
        return defaultState()
      }
    }

    function saveStored(state) {
      try {
        window.localStorage.setItem(LS_KEY, JSON.stringify(state))
      } catch (error) {
        /* Storage can be full or blocked; the page keeps working in memory. */
      }
    }

    /* --------------------------------------------------------------- derived */

    function buildOrg(employees) {
      const byDept = new Map()
      for (const employee of employees) {
        if (!byDept.has(employee.dept)) byDept.set(employee.dept, new Map())
        const teams = byDept.get(employee.dept)
        if (!teams.has(employee.team)) teams.set(employee.team, { name: employee.team, dept: employee.dept, members: [] })
        teams.get(employee.team).members.push(employee)
      }
      const depts = [...byDept.entries()].map(([name, teams]) => ({
        name,
        teams: [...teams.values()].sort((a, b) => a.name.localeCompare(b.name, 'zh')),
      }))
      depts.sort((a, b) => {
        const ia = DEPT_ORDER.indexOf(a.name)
        const ib = DEPT_ORDER.indexOf(b.name)
        if (ia !== -1 || ib !== -1) return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib)
        return a.name.localeCompare(b.name, 'zh')
      })
      return depts
    }

    function allSkillNames(employees) {
      const names = new Set()
      for (const employee of employees) for (const skill of employee.skills) names.add(skill.name)
      return [...names]
    }

    const DEPT_COLORS = {
      '产品与设计中心': '#8b5cf6',
      '研发中心': '#4c7df0',
      '增长中心': '#e0932f',
      '客户成功': '#17a398',
    }
    const DEPT_PALETTE = ['#8b5cf6', '#4c7df0', '#e0932f', '#17a398', '#e05a7d', '#5470c6']

    function deptColor(name) {
      const key = String(name || '')
      if (DEPT_COLORS[key]) return DEPT_COLORS[key]
      let hash = 0
      for (let index = 0; index < key.length; index += 1) hash = (hash * 31 + key.charCodeAt(index)) >>> 0
      return DEPT_PALETTE[hash % DEPT_PALETTE.length]
    }

    function availabilityTone(value) {
      if (value >= 70) return 'high'
      if (value >= 50) return 'mid'
      return 'low'
    }

    function scoreTone(score) {
      if (score >= 90) return 'high'
      if (score >= 80) return 'mid'
      return 'low'
    }

    const SKILL_TOPICS = {
      '需求分析': {
        zh: ['用户访谈与场景拆解', '需求分层与优先级（MoSCoW / KANO）', '验收标准与需求评审'],
        en: ['User interviews and scenario mapping', 'Prioritisation with MoSCoW / KANO', 'Acceptance criteria and requirement reviews'],
      },
      '用户研究': {
        zh: ['研究问题与样本设计', '访谈与可用性测试', '洞察归纳与用户画像'],
        en: ['Research questions and sampling', 'Interviews and usability tests', 'Synthesis and personas'],
      },
      '产品规划': {
        zh: ['路线图与里程碑', '机会评估与投入产出', '版本范围与依赖管理'],
        en: ['Roadmaps and milestones', 'Opportunity sizing and ROI', 'Scope and dependency management'],
      },
      '数据分析': {
        zh: ['指标口径与漏斗', 'SQL 取数与清洗', '归因与实验分析'],
        en: ['Metric definitions and funnels', 'SQL extraction and cleaning', 'Attribution and experiment analysis'],
      },
      '商业分析': {
        zh: ['商业模式画布', '单位经济模型', '竞品与市场测算'],
        en: ['Business model canvas', 'Unit economics', 'Competitor and market sizing'],
      },
      '交互设计': {
        zh: ['信息架构与任务流', '交互规范与状态设计', '可用性走查'],
        en: ['Information architecture and task flows', 'Interaction states and patterns', 'Usability reviews'],
      },
      '用户测试': {
        zh: ['测试脚本与任务设计', '观察记录与问题编码', '问题分级与迭代'],
        en: ['Test scripts and tasks', 'Observation notes and coding', 'Severity and iteration'],
      },
      '原型': {
        zh: ['低保真到高保真', '组件与交互状态', '原型评审与交接'],
        en: ['Low- to high-fidelity prototyping', 'Components and interaction states', 'Prototype review and handoff'],
      },
      '设计系统': {
        zh: ['Design token 与组件库', '组件 API 与文档', '版本与治理'],
        en: ['Design tokens and component libraries', 'Component APIs and documentation', 'Versioning and governance'],
      },
      '视觉设计': {
        zh: ['版式与栅格', '色彩与字体系统', '品牌一致性'],
        en: ['Layout and grids', 'Colour and type systems', 'Brand consistency'],
      },
      '文创设计': {
        zh: ['文化符号与 IP 转译', '文创商品形态与结构', '工厂可制造性审校'],
        en: ['Cultural symbols and IP translation', 'Merchandise form and structure', 'Design-for-manufacturing review'],
      },
      '包装设计': {
        zh: ['包装结构与材料', '印刷工艺与成本', '系列化视觉规范'],
        en: ['Pack structure and materials', 'Print processes and cost', 'Series visual guidelines'],
      },
      '商品企划': {
        zh: ['SKU 与商品组合', '定价与成本模型', '上市节奏与卖点'],
        en: ['SKU and assortment planning', 'Pricing and cost model', 'Launch cadence and selling points'],
      },
      '供应链对接': {
        zh: ['工厂筛选与打样', '工艺单与 BOM 对齐', '量产排期与质检'],
        en: ['Factory sourcing and sampling', 'Spec sheet and BOM alignment', 'Production scheduling and QC'],
      },
      '工厂打样': {
        zh: ['样品需求与工艺单', '打样确认与改版', '产前样与量产交接'],
        en: ['Sample brief and spec sheet', 'Sample review and revisions', 'Pre-production sample and handoff'],
      },
      'React': {
        zh: ['组件与状态管理', 'Hooks 与渲染性能', '可访问性与测试'],
        en: ['Components and state management', 'Hooks and render performance', 'Accessibility and testing'],
      },
      'TypeScript': {
        zh: ['类型建模', '泛型与工具类型', '严格模式迁移'],
        en: ['Type modelling', 'Generics and utility types', 'Strict-mode migration'],
      },
      '数据可视化': {
        zh: ['图表选型', '视觉编码与交互', '可读性与无障碍'],
        en: ['Chart selection', 'Visual encoding and interaction', 'Readability and accessibility'],
      },
      '性能优化': {
        zh: ['指标与火焰图', '渲染与缓存', '加载与网络优化'],
        en: ['Metrics and flame charts', 'Rendering and caching', 'Loading and network optimisation'],
      },
      'Node.js': {
        zh: ['事件循环与异步', '服务分层与错误处理', '性能与可观测性'],
        en: ['Event loop and async', 'Service layers and error handling', 'Performance and observability'],
      },
      'Go': {
        zh: ['并发模型', '接口与工程结构', '性能剖析'],
        en: ['Concurrency model', 'Interfaces and project structure', 'Profiling'],
      },
      '数据库设计': {
        zh: ['建模与范式', '索引与查询计划', '迁移与一致性'],
        en: ['Modelling and normal forms', 'Indexes and query plans', 'Migrations and consistency'],
      },
      '微服务': {
        zh: ['服务边界与契约', '治理与可观测性', '容错与一致性'],
        en: ['Service boundaries and contracts', 'Governance and observability', 'Resilience and consistency'],
      },
      'Python': {
        zh: ['语言核心与类型提示', '数据处理与脚本化', '测试与打包'],
        en: ['Language core and type hints', 'Data processing and scripting', 'Testing and packaging'],
      },
      'PyTorch': {
        zh: ['张量与自动求导', '训练与调参', '推理与部署'],
        en: ['Tensors and autograd', 'Training and tuning', 'Inference and deployment'],
      },
      '推荐算法': {
        zh: ['召回与排序', '特征与评估', '冷启动与多样性'],
        en: ['Recall and ranking', 'Features and evaluation', 'Cold start and diversity'],
      },
      '数据挖掘': {
        zh: ['特征工程', '聚类与分类', '因果与可解释性'],
        en: ['Feature engineering', 'Clustering and classification', 'Causality and explainability'],
      },
      'SQL': {
        zh: ['查询与窗口函数', '索引与执行计划', '数据质量校验'],
        en: ['Queries and window functions', 'Indexes and execution plans', 'Data quality checks'],
      },
      '数据建模': {
        zh: ['维度建模', '指标口径与血缘', '湖仓分层'],
        en: ['Dimensional modelling', 'Metric definitions and lineage', 'Lakehouse layers'],
      },
      'BI 报表': {
        zh: ['指标看板设计', '数据源与刷新', '自助分析与权限'],
        en: ['Dashboard design', 'Data sources and refresh', 'Self-service and permissions'],
      },
      '内容运营': {
        zh: ['内容策略与选题', '生产流程与分发', '数据复盘'],
        en: ['Content strategy and topics', 'Production and distribution', 'Performance review'],
      },
      '广告投放': {
        zh: ['渠道与预算', '素材与定向', 'ROI 与归因'],
        en: ['Channels and budgets', 'Creative and targeting', 'ROI and attribution'],
      },
      'A/B 实验': {
        zh: ['假设与指标', '分流与样本量', '显著性与决策'],
        en: ['Hypotheses and metrics', 'Assignment and sample size', 'Significance and decisions'],
      },
      '社群运营': {
        zh: ['社群分层与规则', '活动与内容节奏', '活跃与留存'],
        en: ['Segmentation and rules', 'Events and content cadence', 'Activity and retention'],
      },
      '客户沟通': {
        zh: ['需求澄清与期望管理', '汇报与谈判', '冲突与升级'],
        en: ['Clarifying needs and expectations', 'Reporting and negotiation', 'Conflict and escalation'],
      },
      '项目管理': {
        zh: ['范围与排期', '风险与依赖', '复盘与度量'],
        en: ['Scope and scheduling', 'Risks and dependencies', 'Retrospectives and metrics'],
      },
      '解决方案': {
        zh: ['业务诊断', '方案架构与报价', 'POC 与交付边界'],
        en: ['Business diagnosis', 'Solution architecture and pricing', 'POC and delivery boundaries'],
      },
      '培训交付': {
        zh: ['课程设计与材料', '授课与演练', '效果评估'],
        en: ['Course design and materials', 'Delivery and practice', 'Effectiveness evaluation'],
      },
      'backend-dev': {
        zh: ['API 设计与版本契约', '数据库建模与索引优化', '认证授权与异常处理'],
        en: ['API design and versioned contracts', 'Data modelling and index tuning', 'Auth and error handling'],
      },
      'frontend-dev': {
        zh: ['组件设计与状态管理', '响应式与可访问性', 'Core Web Vitals 性能优化'],
        en: ['Component design and state management', 'Responsive layout and accessibility', 'Core Web Vitals performance'],
      },
      'fullstack-engineer': {
        zh: ['前后端契约与类型安全', '端到端链路联调', '数据一致性与迁移'],
        en: ['Front/back contracts and type safety', 'End-to-end integration', 'Data consistency and migrations'],
      },
      'product-manager': {
        zh: ['需求分析与 RICE 优先级', 'PRD 与验收标准', '用户研究与竞品分析'],
        en: ['Requirement analysis and RICE', 'PRDs and acceptance criteria', 'User research and competitor analysis'],
      },
      'tech-leader': {
        zh: ['架构决策与 ADR', '代码评审分级', '技术规划与技术债'],
        en: ['Architecture decisions and ADRs', 'Tiered code review', 'Technical roadmap and tech debt'],
      },
      'devops-engineer': {
        zh: ['CI/CD 流水线与质量卡口', '容器化与 K8s 编排', 'IaC 与可观测性'],
        en: ['CI/CD pipelines and gates', 'Containers and K8s orchestration', 'IaC and observability'],
      },
      'qa-engineer': {
        zh: ['测试策略与测试金字塔', '用例设计与缺陷管理', '自动化、性能与安全测试'],
        en: ['Test strategy and the test pyramid', 'Case design and defect management', 'Automation, performance and security testing'],
      },
      'QA Engineer': {
        zh: ['测试策略与测试金字塔', '用例设计与缺陷管理', '自动化、性能与安全测试'],
        en: ['Test strategy and the test pyramid', 'Case design and defect management', 'Automation, performance and security testing'],
      },
      'wenchuang-designer': {
        zh: ['文化转译与文创术语', '五步开发流程与三类载体工艺', '爆款案例复盘与量产避坑'],
        en: ['Cultural translation and merch terminology', 'Five-step workflow and three carrier crafts', 'Hit-product case reviews and production pitfalls'],
      },
    }

    const LIBRARY_SKILLS = ['文创设计', '包装设计', '商品企划', '供应链对接', '工厂打样']
    const WORKFLOW_IDS = ['standard', 'fast']

    function employeeLevel(employee, name) {
      const found = employee.skills.find(skill => skill.name === name)
      return found ? found.level : 0
    }

    function isReserveEmployee(employee) {
      if (!employee) return false
      if (employee.solution === true) return false
      if (employee.reserve === true) return true
      if (employee.digital === true) return false
      if (/供应链|工厂|打样|生产管理|采购/.test(employee.role || '')) return true
      return (employee.skills || []).some(skill => /^(供应链对接|工厂打样)$/.test(skill.name))
    }

    function makeDigitalEmployee(skill, min, locale = 'zh') {
      const templates = {
        '文创设计': { role: '资深文创设计师', name: '数字员工·资深文创设计师', related: [['视觉设计', 4], ['包装设计', 3], ['商品企划', 3]] },
        '包装设计': { role: '包装设计师', name: '数字员工·包装设计师', related: [['视觉设计', 3], ['文创设计', 3]] },
        '商品企划': { role: '商品企划师', name: '数字员工·商品企划师', related: [['产品规划', 3], ['视觉设计', 3]] },
        '视觉设计': { role: '视觉设计师', name: '数字员工·视觉设计师', related: [['文创设计', 3]] },
        '供应链对接': { role: '供应链对接', name: '数字员工·供应链对接（储备）', reserve: true, related: [['工厂打样', 3]] },
        '工厂打样': { role: '工厂打样', name: '数字员工·工厂打样（储备）', reserve: true, related: [['供应链对接', 3]] },
      }
      const template = templates[skill] || { role: skill + (locale === 'en' ? ' specialist' : '专家'), name: (locale === 'en' ? 'Digital employee · ' : '数字员工·') + skill, related: [] }
      const skills = [{ name: skill, level: clamp(Number(min) || 3, 1, 5) }]
      for (const [name, level] of template.related || []) {
        if (!skills.some(item => item.name === name)) skills.push({ name, level: clamp(level, 1, 5) })
      }
      return {
        id: 'digital-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
        name: template.name,
        role: template.role,
        dept: '数字员工',
        team: 'AI 数字员工组',
        level: 'D5',
        available: 100,
        city: '云端',
        joined: currentMonth(),
        focus: locale === 'en' ? 'Digital employee / skill development' : '数字员工 / 技能培养',
        updated: currentMonth(),
        lead: false,
        digital: true,
        reserve: template.reserve === true,
        trainingSessionId: '',
        skills,
      }
    }

    function buildUpgradeKnowledge(skill, from, to, locale = 'zh') {
      const topics = skillTopics(skill, locale)
      const start = clamp(Number(from) + 1, 1, 5)
      const target = clamp(Math.max(start, Number(to) || 5), 1, 5)
      const steps = []
      if (Number(from) < target) {
        for (let level = start; level <= target; level += 1) {
          const topic = topics[(level - start) % Math.max(1, topics.length)]
          steps.push({ level, topic })
        }
      }
      return { skill, from: Number(from) || 0, to: target, topics, steps }
    }

    function strongestSkill(employee) {
      if (!employee || !employee.skills.length) return null
      return employee.skills
        .slice()
        .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name, 'zh'))[0]
    }

    function defaultTrainingSkill(employee) {
      if (!employee || !employee.skills.length) return ''
      const sorted = employee.skills
        .slice()
        .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name, 'zh'))
      const deepenable = sorted.find(skill => skill.level >= 3 && skill.level < 5)
      return (deepenable || sorted[0]).name
    }

    function skillTopics(skill, locale) {
      const entry = SKILL_TOPICS[skill]
      const zh = String(locale || '').startsWith('zh')
      if (entry) return zh ? entry.zh : entry.en
      return zh
        ? [skill + ' 基础概念与术语', skill + ' 常用方法与流程', skill + ' 真实案例复盘']
        : [skill + ' fundamentals', skill + ' methods and workflows', skill + ' case review']
    }

    async function fetchSkillCenterCatalog() {
      const response = await fetch('api/dsh-skill-explorer/list', { headers: { accept: 'application/json' } })
      let payload = null
      try {
        payload = await response.json()
      } catch (error) {
        payload = null
      }
      if (!response.ok) {
        const message = payload && typeof payload.error === 'string' ? payload.error : 'HTTP ' + response.status
        throw new Error(message)
      }
      const entries = []
      const seen = new Set()
      for (const group of Array.isArray(payload && payload.groups) ? payload.groups : []) {
        for (const skill of Array.isArray(group && group.skills) ? group.skills : []) {
          const name = String((skill && skill.name) || '').trim()
          if (!name || seen.has(name)) continue
          seen.add(name)
          entries.push({
            name,
            description: String((skill && skill.description) || '').trim(),
            group: String((group && group.title) || '').trim(),
          })
        }
      }
      return entries.sort((a, b) => a.name.localeCompare(b.name, 'zh'))
    }

    async function searchGitHubRepositories(query) {
      const text = String(query || '').trim()
      if (!text) return []
      const url = 'https://api.github.com/search/repositories?q=' + encodeURIComponent(text + ' in:name,description,topics') + '&sort=stars&order=desc&per_page=6'
      let response
      try {
        response = await fetch(url, { headers: { accept: 'application/vnd.github+json' } })
      } catch (error) {
        throw new Error('GitHub is unreachable')
      }
      let payload = null
      try {
        payload = await response.json()
      } catch (error) {
        payload = null
      }
      if (!response.ok) {
        const message = payload && typeof payload.message === 'string' ? payload.message : 'HTTP ' + response.status
        throw new Error(message)
      }
      return (Array.isArray(payload && payload.items) ? payload.items : []).slice(0, 6).map(item => ({
        name: String((item && item.name) || '').trim(),
        fullName: String((item && item.full_name) || '').trim(),
        description: String((item && item.description) || '').trim(),
        stars: Number(item && item.stargazers_count) || 0,
        language: String((item && item.language) || '').trim(),
        url: String((item && item.html_url) || '').trim(),
      })).filter(item => item.name && item.url)
    }

    function projectKeyFor(plan, team) {
      const text = String((plan && (plan.goal || plan.name)) || '') + '|' + (team || []).map(member => member.id).sort().join('|')
      let hash = 2166136261
      for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index)
        hash = Math.imul(hash, 16777619)
      }
      return 'prj-' + ((hash >>> 0).toString(36))
    }

    function pickLearner(team, skill, excludeId) {
      return team
        .filter(member => member.id !== excludeId)
        .slice()
        .sort((a, b) => employeeLevel(b, skill) - employeeLevel(a, skill) || b.available - a.available)[0] || null
    }

    function buildGapAdvice(team, employees, requirement, locale) {
      const skill = requirement.name
      const min = requirement.min
      const levels = team.map(member => employeeLevel(member, skill))
      const best = levels.length ? Math.max(...levels) : 0
      if (best >= min) return null
      const gap = min - best
      const learner = pickLearner(team, skill) || team[0] || null
      const action = learner ? 'upskill' : 'knowledge'
      const weeks = gap > 0 ? clamp(2 + gap * 2, 3, 12) : null
      return {
        kind: 'gap',
        skill,
        min,
        best,
        action,
        learner,
        mentor: null,
        target: min,
        weeks,
        topics: skillTopics(skill, locale),
        holder: null,
      }
    }

    function buildSoloAdvice(team, skill, min, locale) {
      const holders = team.filter(member => employeeLevel(member, skill) >= min)
      const holder = holders.slice().sort((a, b) => employeeLevel(b, skill) - employeeLevel(a, skill))[0] || null
      const backup = holder ? pickLearner(team, skill, holder.id) : null
      const gap = backup ? Math.max(1, min - employeeLevel(backup, skill)) : null
      const action = backup ? 'upskill' : 'knowledge'
      const weeks = action === 'knowledge' ? null : clamp(2 + gap * 2, 3, 12)
      return {
        kind: 'solo',
        skill,
        min,
        best: holder ? employeeLevel(holder, skill) : 0,
        action,
        learner: backup,
        mentor: null,
        target: min,
        weeks,
        topics: skillTopics(skill, locale),
        holder,
      }
    }

    function initials(name) {
      return String(name || '?').trim().slice(0, 1)
    }

    function formatTime(ts) {
      try {
        const date = new Date(ts)
        return String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0') + ' ' +
          String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0')
      } catch (error) {
        return ''
      }
    }

    /* --------------------------------------------------------------- matching */

    function requirementList(plan) {
      return (plan.skills || []).filter(skill => skill && skill.name)
    }

    const STAGE_IDS = ['auto', 'kickoff', 'delivery', 'review']
    const MATCH_DEPTH_TARGET = 0.75
    const MATCH_SYNERGY_TARGET = 0.6

    function taskKindAt(task, index, total) {
      if (task && ['kickoff', 'delivery', 'acceptance', 'review'].includes(task.kind)) return task.kind
      if (index === 0) return 'kickoff'
      if (index === total - 1) return 'review'
      if (task && /验收|accept/i.test(task.title || '')) return 'acceptance'
      return 'delivery'
    }

    function projectStageFor(project) {
      const tasks = Array.isArray(project && project.tasks) ? project.tasks : []
      if (!tasks.length) return 'kickoff'
      const rows = tasks.map((task, index) => ({ task, kind: taskKindAt(task, index, tasks.length) }))
      const kickoff = rows.find(row => row.kind === 'kickoff')
      if (!kickoff || kickoff.task.status !== 'done') return 'kickoff'
      const delivery = rows.filter(row => row.kind === 'delivery')
      if (delivery.some(row => row.task.status !== 'done')) return 'delivery'
      const review = rows.find(row => row.kind === 'review') || rows[rows.length - 1]
      if (review && review.task.status !== 'done') return 'review'
      return 'review'
    }

    function stageRequirements(requirements, stage) {
      return requirements.map(requirement => {
        const name = requirement.name
        let factor = 1
        if (stage === 'kickoff' && /需求|产品|项目|设计|用户|沟通/i.test(name)) factor = 1.8
        else if (stage === 'delivery' && /开发|接口|前端|后端|React|Vue|Java|Python|Go|算法|数据|测试|运维|设计|交付/i.test(name)) factor = 1.35
        else if (stage === 'review' && /验收|测试|质量|数据|分析|复盘|产品/i.test(name)) factor = 1.8
        return { ...requirement, weight: Math.max(1, Number(requirement.weight) || 1) * factor }
      })
    }

    function buildMatchImprovements(result, employees, locale) {
      if (!result || !Array.isArray(result.team) || !Array.isArray(result.requirements)) return null
      const team = result.team
      const requirements = result.requirements.filter(requirement => requirement && requirement.name)
      if (!team.length || !requirements.length) return null
      const teamIds = new Set(team.map(member => member.id))
      const pool = Array.isArray(employees) ? employees : []
      const depthCurrent = clamp(Number(result.depth) || 0, 0, 1)
      const synergyCurrent = clamp(Number(result.synergy) || 0, 0, 1)
      const depthMet = depthCurrent >= MATCH_DEPTH_TARGET - 0.0001
      const synergyMet = synergyCurrent >= MATCH_SYNERGY_TARGET - 0.0001

      const depthRows = requirements.map(requirement => {
        const min = clamp(Math.round(Number(requirement.min) || 1), 1, 5)
        const ranked = team
          .map(member => ({ member, level: employeeLevel(member, requirement.name) }))
          .sort((a, b) => b.level - a.level || a.member.name.localeCompare(b.member.name, 'zh'))
        const best = ranked.length ? ranked[0].level : 0
        const holder = ranked.find(row => row.level === best) || null
        const span = Math.max(1, 5 - min)
        const contribution = best >= min ? (best - min) / span : 0
        const targetLevel = Math.min(5, Math.max(min + 1, best + 1))
        const gain = min < 5 && targetLevel > best
          ? Math.max(0, (targetLevel - min) / span - contribution)
          : 0
        const learner = holder ? holder.member : (pickLearner(team, requirement.name) || null)
        const current = learner ? employeeLevel(learner, requirement.name) : 0
        const external = pool
          .filter(employee => !teamIds.has(employee.id) && !isReserveEmployee(employee) && employeeLevel(employee, requirement.name) > best)
          .map(employee => ({ employee, level: employeeLevel(employee, requirement.name), skill: requirement.name }))
          .sort((a, b) => b.level - a.level || a.employee.name.localeCompare(b.employee.name, 'zh'))
          .slice(0, 2)
        return {
          skill: requirement.name,
          min,
          best,
          contribution,
          gain,
          canImprove: Boolean(learner) && best >= min && gain > 0.0001,
          holder: holder ? holder.member : null,
          learner,
          current,
          target: targetLevel,
          weeks: clamp(2 + Math.max(1, targetLevel - current) * 2, 3, 12),
          topics: skillTopics(requirement.name, locale),
          external,
        }
      })

      let depthActions = []
      let depthAfter = depthCurrent
      if (!depthMet) {
        const need = Math.max(0, (MATCH_DEPTH_TARGET - depthCurrent) * requirements.length)
        let gained = 0
        const ordered = depthRows
          .filter(row => row.canImprove)
          .slice()
          .sort((a, b) => a.contribution - b.contribution || b.gain - a.gain || a.skill.localeCompare(b.skill, 'zh'))
        for (const row of ordered) {
          if (gained >= need - 0.0001) break
          depthActions.push(row)
          gained += row.gain
        }
        depthAfter = clamp(depthCurrent + gained / requirements.length, 0, 1)
      }

      const weighted = stageRequirements(requirements, result.stage || 'delivery')
      const totalWeight = weighted.reduce((sum, requirement) => sum + Math.max(1, Number(requirement.weight) || 1), 0) || 1
      let currentBus = 0
      const singleRows = []
      const uncovered = []
      weighted.forEach(requirement => {
        const holders = team.filter(member => employeeLevel(member, requirement.name) >= requirement.min)
        const weight = Math.max(1, Number(requirement.weight) || 1)
        if (holders.length >= 2) currentBus += weight
        else if (holders.length === 1) {
          const holder = holders[0]
          const backup = pickLearner(team, requirement.name, holder.id)
          const current = backup ? employeeLevel(backup, requirement.name) : 0
          const external = pool
            .filter(employee => !teamIds.has(employee.id) && !isReserveEmployee(employee) && employeeLevel(employee, requirement.name) >= requirement.min)
            .map(employee => ({ employee, level: employeeLevel(employee, requirement.name), skill: requirement.name }))
            .sort((a, b) => b.level - a.level || a.employee.name.localeCompare(b.employee.name, 'zh'))
            .slice(0, 2)
          singleRows.push({
            skill: requirement.name,
            min: requirement.min,
            weight,
            holder,
            learner: backup,
            current,
            target: requirement.min,
            weeks: clamp(2 + Math.max(1, requirement.min - current) * 2, 3, 12),
            topics: skillTopics(requirement.name, locale),
            canImprove: Boolean(backup),
            external,
          })
        } else {
          uncovered.push(requirement.name)
        }
      })

      let synergyActions = []
      let synergyAfter = synergyCurrent
      if (!synergyMet) {
        let gainedWeight = 0
        const targetWeight = MATCH_SYNERGY_TARGET * totalWeight
        const need = Math.max(0, targetWeight - currentBus)
        const ordered = singleRows
          .filter(row => row.canImprove)
          .slice()
          .sort((a, b) => b.weight - a.weight || a.skill.localeCompare(b.skill, 'zh'))
        for (const row of ordered) {
          if (gainedWeight >= need - 0.0001) break
          synergyActions.push(row)
          gainedWeight += row.weight
        }
        synergyAfter = clamp((currentBus + gainedWeight) / totalWeight, 0, 1)
      }

      const collectExternal = rows => {
        const seen = new Map()
        for (const row of rows) {
          for (const candidate of row.external || []) {
            const previous = seen.get(candidate.employee.id)
            if (!previous || candidate.level > previous.level) seen.set(candidate.employee.id, candidate)
          }
        }
        return [...seen.values()]
          .sort((a, b) => b.level - a.level || a.employee.name.localeCompare(b.employee.name, 'zh'))
          .slice(0, 3)
      }

      const depthExternal = depthMet ? [] : collectExternal(depthActions.length ? depthActions : depthRows)
      const synergyExternal = synergyMet ? [] : collectExternal(synergyActions.length ? synergyActions : singleRows)

      return {
        depth: {
          met: depthMet,
          current: depthCurrent,
          target: MATCH_DEPTH_TARGET,
          after: depthAfter,
          actions: depthActions,
          external: depthExternal,
          short: depthAfter < MATCH_DEPTH_TARGET - 0.0001,
        },
        synergy: {
          met: synergyMet,
          current: synergyCurrent,
          target: MATCH_SYNERGY_TARGET,
          after: synergyAfter,
          actions: synergyActions,
          external: synergyExternal,
          uncovered,
          short: synergyAfter < MATCH_SYNERGY_TARGET - 0.0001,
        },
      }
    }

    function buildMatchTrainingGoals(result, employees, locale) {
      if (!result || !Array.isArray(result.team) || !result.team.length) return {}
      const goals = new Map()
      const rank = { gap: 4, solo: 3, depth: 2, synergy: 1 }
      const consider = (advice, source) => {
        if (!advice || !advice.learner || !advice.skill) return
        const target = clamp(Number(advice.target) || 0, 1, 5)
        const current = employeeLevel(advice.learner, advice.skill)
        const next = {
          skill: advice.skill,
          target,
          weeks: clamp(Number(advice.weeks) || 4, 1, 12),
          source,
        }
        const previous = goals.get(advice.learner.id)
        const previousGap = previous ? Math.max(1, previous.target - employeeLevel(advice.learner, previous.skill)) : 0
        if (!previous
          || rank[source] > rank[previous.source]
          || (rank[source] === rank[previous.source] && Math.max(1, target - current) > previousGap)) {
          goals.set(advice.learner.id, next)
        }
      }

      for (const gap of result.gaps || []) {
        consider(buildGapAdvice(result.team, employees, { name: gap.name, min: gap.min }, locale), 'gap')
      }
      for (const requirement of result.requirements || []) {
        const holders = result.team.filter(member => employeeLevel(member, requirement.name) >= requirement.min)
        if (holders.length === 1) {
          consider(buildSoloAdvice(result.team, requirement.name, requirement.min, locale), 'solo')
        }
      }
      const improvements = buildMatchImprovements(result, employees, locale)
      for (const action of (improvements && improvements.depth.actions) || []) {
        consider({ learner: action.learner, skill: action.skill, target: action.target, weeks: action.weeks }, 'depth')
      }
      for (const action of (improvements && improvements.synergy.actions) || []) {
        consider({ learner: action.learner, skill: action.skill, target: action.target, weeks: action.weeks }, 'synergy')
      }
      return Object.fromEntries(goals)
    }

    function analyzeRequirement(text, projectName = '', locale = 'zh') {
      const brief = String(text || '').trim()
      const name = String(projectName || '').trim()
      const combined = `${name} ${brief}`
      const cultural = /文创|文化创意|文旅|非遗|IP衍生|周边|潮玩|手办|文具|礼品|商品设计|包装设计|设计商品|工厂|打样|量产|小批量/.test(combined)
      const software = /Agent|智能体|知识库|系统|平台|应用|SaaS|小程序|网站|后台|前端|后端|React|Python|数据分析|API/i.test(combined)
      const fast = cultural || /一句话|快速|快反|简单|轻量|直接对接|尽快|短期|小批量|打样|样品|快闪|活动物料|设计商品/.test(combined)
      const inferred = []
      const seen = new Set()
      const add = (skill, min, weight, zh, en) => {
        if (!skill || seen.has(skill)) return
        seen.add(skill)
        inferred.push({ name: skill, min, weight, reason: locale === 'en' ? en : zh })
      }
      const playbook = cultural
        ? (locale === 'en'
          ? [
            '1. Insight: theme/IP, audience, scenario, budget and channel',
            '2. Creative directions: at least 3 directions with cultural translation, visual, selling point, craft and cost tier',
            '3. Deepen: pick 1 direction with front/back/insert structure',
            '4. Manufacturability: bookmark ≥1mm bridge/0.3–0.8mm metal; magnet pull/edge radius; acrylic thickness/tolerance; print/copyright/compliance',
            '5. Extension: series, packaging, marketing and factory-ready product pack',
          ]
          : [
            '1. 需求洞察：确认主题/IP、目标人群、使用场景、预算量级与渠道',
            '2. 创意方向：至少 3 个方向，含文化转译逻辑、视觉、卖点文案、工艺与成本档位',
            '3. 推荐深化：选 1 个方向，补主视图、正背面/插口结构',
            '4. 量产可行性：书签镂空最小连接位≥1mm/金属厚度；冰箱贴磁力与倒角；亚克力厚度与公差；印刷、版权与合规',
            '5. 延展建议：系列化、包装、营销，并整理可对接工厂的商品资料包',
          ])
        : []
      if (cultural) {
        add('文创设计', 4, 3, '资深文创设计师：把文化主题转成可生产的商品形态', 'Senior cultural-creative designer: turn the theme into a producible product form')
        add('商品企划', 3, 2, 'SKU、卖点与商品结构', 'SKU, selling points and assortment structure')
        add('视觉设计', 3, 2, '视觉系统、包装与商品表达', 'Visual system, packaging and product expression')
        if (/书签|包装|礼盒|冰箱贴|立牌|挂件|周边/.test(combined)) add('包装设计', 3, 2, '包装结构、材料与印刷工艺', 'Pack structure, materials and print process')
        add('产品规划', 3, 2, '把一句话需求转成清晰的商品定义', 'Turn the one-line brief into a clear product definition')
        add('项目管理', 3, 1, '轻量节点与交付协同', 'Lightweight milestones and delivery coordination')
      } else if (software) {
        add('需求分析', 3, 3, '明确需求边界与验收标准', 'Clarify scope and acceptance criteria')
        add('产品规划', 3, 2, '规划范围、里程碑与优先级', 'Plan scope, milestones and priorities')
        add('项目管理', 3, 2, '推进交付与风险', 'Drive delivery and risks')
        if (/前端|React|Vue|界面|Web/i.test(combined)) add('React', 3, 2, '前端界面实现', 'Frontend implementation')
        if (/后端|Python|接口|服务|算法/i.test(combined)) add('Python', 3, 2, '服务与数据处理', 'Services and data processing')
        if (/数据|分析|报表|指标/i.test(combined)) add('数据分析', 3, 2, '数据分析与指标', 'Data analysis and metrics')
      } else if (combined) {
        add('需求分析', 3, 3, '明确需求与优先级', 'Clarify requirements and priorities')
        add('项目管理', 3, 2, '推进交付与协同', 'Drive delivery and collaboration')
        if (/设计|视觉|品牌|包装/.test(combined)) add('视觉设计', 3, 2, '视觉与设计表达', 'Visual and design expression')
        if (/开发|前端|后端|技术/.test(combined)) add('React', 3, 2, '技术实现', 'Technical implementation')
      }
      const domain = cultural ? 'cultural-creative' : software ? 'software' : (combined ? 'general' : '')
      return {
        active: Boolean(combined) && inferred.length > 0,
        text: brief,
        name,
        domain,
        inferred,
        fastRecommended: fast,
        workflow: fast ? 'fast' : 'standard',
        playbook,
      }
    }

    function requirementGapAnalysis(analysis, plan, employees) {
      const existing = new Map((plan && plan.skills ? plan.skills : []).map(skill => [skill.name, skill]))
      const missing = []
      const low = []
      const covered = []
      for (const item of (analysis && analysis.inferred) || []) {
        const current = existing.get(item.name)
        const talentCount = (employees || []).filter(employee => employeeLevel(employee, item.name) >= item.min).length
        const row = { ...item, talentCount, currentMin: current ? current.min : 0, currentWeight: current ? current.weight : 0 }
        if (!current) missing.push(row)
        else if (Number(current.min) < Number(item.min)) low.push(row)
        else covered.push(row)
      }
      return { missing, low, covered }
    }

    function analyzeCulturalReadiness(plan, team, employees) {
      const combined = `${(plan && plan.name) || ''} ${(plan && plan.goal) || ''}`
      if (!/文创|文化创意|文旅|非遗|IP衍生|周边|潮玩|手办|文具|礼品|商品设计|包装设计|设计商品|工厂|打样|量产|小批量/.test(combined)) return null
      const members = Array.isArray(team) ? team : []
      const pool = Array.isArray(employees) ? employees : []
      const bestOf = names => members.reduce((best, member) => Math.max(best, ...names.map(name => employeeLevel(member, name))), 0)
      const hasRole = (names, level) => bestOf(names) >= level
      const teamIds = new Set(members.map(member => member.id))
      const candidatesFor = (names, min) => pool
        .filter(employee => !teamIds.has(employee.id) && names.some(name => employeeLevel(employee, name) >= min))
        .sort((a, b) => Math.max(...names.map(name => employeeLevel(b, name))) - Math.max(...names.map(name => employeeLevel(a, name))) || a.name.localeCompare(b.name, 'zh'))
        .slice(0, 3)
      const creativeNames = ['文创设计', '文创商品设计', '文创产品设计']
      const roleCreative = members.some(member => /文创.*设计|文创设计师|文创产品设计|文创商品设计/.test(member.role || '')
        && Math.max(employeeLevel(member, '文创设计'), employeeLevel(member, '视觉设计'), employeeLevel(member, '设计系统')) >= 4)
      const seniorCreative = hasRole(creativeNames, 4) || roleCreative
      const anyCreative = hasRole(creativeNames, 3)
      const visualSenior = hasRole(['视觉设计', '设计系统', '原型'], 4)
      const roleFactory = members.some(member => /供应链|工厂|打样|生产管理|采购/.test(member.role || ''))
      const factory = hasRole(['供应链对接', '工厂打样'], 3) || roleFactory
      const product = hasRole(['商品企划', '产品规划'], 3) || hasRole(['需求分析'], 4)
      const visual = hasRole(['视觉设计', '设计系统', '原型'], 3)
      const management = hasRole(['项目管理'], 3)
      let score = 0
      if (seniorCreative) score += 35
      else if (anyCreative || visualSenior) score += 15
      if (product) score += 25
      else if (hasRole(['需求分析', '产品规划'], 2)) score += 10
      if (visual) score += 15
      if (management) score += 15
      const gaps = []
      if (!seniorCreative) {
        gaps.push({
          key: 'creative',
          skill: '文创设计',
          min: 4,
          weight: 3,
          visualSenior,
          candidates: candidatesFor(creativeNames, 4),
        })
      }
      if (!product) {
        gaps.push({
          key: 'product',
          skill: '商品企划',
          min: 3,
          weight: 2,
          candidates: candidatesFor(['商品企划', '产品规划'], 3),
        })
      }
      const level = score >= 80 ? 'ready' : score >= 60 ? 'watch' : 'risk'
      return { score, level, gaps, reserve: !factory, workflow: plan && plan.workflow === 'fast' ? 'fast' : 'standard' }
    }

    function utility(employee, requirements) {
      let total = 0
      for (const requirement of requirements) {
        const level = employeeLevel(employee, requirement.name)
        const weight = Math.max(1, requirement.weight)
        if (level >= requirement.min) total += weight * (1 + 0.25 * (level - requirement.min))
        else total += weight * (level / Math.max(1, requirement.min)) * 0.5
      }
      return total + (employee.available || 0) / 100
    }

    function evaluateTeam(team, requirements, size, levelMaps, stage = 'delivery') {
      const weighted = stageRequirements(requirements, stage)
      const totalWeight = weighted.reduce((sum, requirement) => sum + Math.max(1, requirement.weight), 0) || 1
      let covered = 0
      let depth = 0
      let bus = 0
      const gaps = []
      const providers = {}

      for (const requirement of weighted) {
        const weight = Math.max(1, requirement.weight)
        let best = 0
        const holders = []
        for (const employee of team) {
          const level = levelMaps.get(employee.id).get(requirement.name) || 0
          if (level > best) best = level
          if (level >= requirement.min) holders.push(employee)
        }
        if (best >= requirement.min) {
          covered += weight
          depth += (best - requirement.min) / Math.max(1, 5 - requirement.min)
          if (holders.length >= 2) bus += weight
        } else {
          covered += weight * (best / Math.max(1, requirement.min)) * 0.55
          gaps.push({ name: requirement.name, min: requirement.min, best })
        }
        providers[requirement.name] = best > 0
          ? team.filter(employee => (levelMaps.get(employee.id).get(requirement.name) || 0) === best).map(employee => employee.id)
          : []
      }

      const coverage = covered / totalWeight
      const depthScore = weighted.length ? depth / weighted.length : 0
      const availability = team.reduce((sum, employee) => sum + (employee.available || 0), 0) / team.length / 100
      const teamCounts = {}
      const deptCounts = {}
      for (const employee of team) {
        teamCounts[employee.team] = (teamCounts[employee.team] || 0) + 1
        deptCounts[employee.dept] = (deptCounts[employee.dept] || 0) + 1
      }
      const maxSame = Math.max(...Object.values(teamCounts))
      const sameScore = 1 - (maxSame - 1) / Math.max(1, team.length - 1)
      const diversity = Object.keys(deptCounts).length / Math.min(team.length, 4)
      const balance = sameScore * 0.6 + Math.min(1, diversity) * 0.4
      const synergy = bus / totalWeight
      const score = Math.round(100 * (
        0.55 * coverage + 0.13 * depthScore + 0.12 * availability + 0.12 * balance + 0.08 * synergy
      ))

      return {
        team,
        score: Math.min(99, score),
        coverage,
        depth: depthScore,
        availability,
        balance,
        synergy,
        gaps,
        providers,
        deptCounts,
        size,
        requirements,
        stage,
      }
    }

    function runMatching(employees, plan, baseTeamIds = [], stage = 'delivery') {
      employees = (employees || []).filter(employee => !isReserveEmployee(employee))
      const baseRequirements = requirementList(plan)
      const requirements = stageRequirements(baseRequirements, stage)
      if (!requirements.length || !employees.length) return null
      const started = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()
      const size = clamp(Math.round(plan.size) || 4, 2, 8)
      const maxPerTeam = clamp(Math.round(plan.maxPerTeam) || 2, 1, 4)
      const levelMaps = new Map(employees.map(employee => [
        employee.id,
        new Map(employee.skills.map(skill => [skill.name, skill.level])),
      ]))
      const baseIds = new Set(baseTeamIds || [])
      const baseTeam = employees.filter(employee => baseIds.has(employee.id)).slice(0, 8)
      const elapsed = () => {
        const ended = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()
        return Math.max(1, Math.round(ended - started))
      }

      if (baseTeam.length) {
        const baseSet = new Set(baseTeam.map(employee => employee.id))
        let team = baseTeam.slice()
        let current = evaluateTeam(team, baseRequirements, team.length, levelMaps, stage)
        let evaluated = 1
        while (team.length < size && current.gaps.length) {
          let bestCandidate = null
          let bestEvaluation = null
          for (const employee of employees) {
            if (baseSet.has(employee.id) || team.some(member => member.id === employee.id)) continue
            if (team.filter(member => member.team === employee.team).length >= maxPerTeam) continue
            const next = evaluateTeam([...team, employee], baseRequirements, size, levelMaps, stage)
            evaluated += 1
            if (!bestEvaluation || next.coverage > bestEvaluation.coverage || (next.coverage === bestEvaluation.coverage && next.score > bestEvaluation.score)) {
              bestCandidate = employee
              bestEvaluation = next
            }
          }
          if (!bestCandidate || !bestEvaluation || bestEvaluation.coverage <= current.coverage) break
          team = [...team, bestCandidate]
          current = bestEvaluation
        }
        const final = evaluateTeam(team, baseRequirements, team.length, levelMaps, stage)
        return {
          results: [{ ...final, baseCount: baseTeam.length, baseTeamSize: baseTeam.length }],
          evaluated,
          elapsed: elapsed(),
          size: team.length,
          poolSize: employees.length,
          requirements,
          signature: JSON.stringify({ size, maxPerTeam, skills: baseRequirements, baseTeam: [...baseIds], stage }),
        }
      }

      const ranked = employees
        .map(employee => ({ employee, value: utility(employee, requirements) }))
        .sort((a, b) => b.value - a.value)

      const combinationCount = (n, k) => {
        if (k > n) return 0
        let total = 1
        for (let index = 1; index <= k; index += 1) total = total * (n - k + index) / index
        return total
      }

      let pool
      if (combinationCount(employees.length, size) <= 120000) {
        pool = employees.slice()
      } else {
        const cap = Math.min(employees.length, Math.max(18, size + 4))
        const shortlist = []
        const chosen = new Set()
        const bestPerDept = new Map()
        for (const row of ranked) {
          if (!bestPerDept.has(row.employee.dept)) bestPerDept.set(row.employee.dept, row.employee)
        }
        for (const employee of bestPerDept.values()) {
          if (!chosen.has(employee.id)) { chosen.add(employee.id); shortlist.push(employee) }
        }
        for (const row of ranked) {
          if (shortlist.length >= cap) break
          if (!chosen.has(row.employee.id)) { chosen.add(row.employee.id); shortlist.push(row.employee) }
        }
        pool = shortlist.slice(0, Math.max(size, cap))
      }
      if (pool.length < size) return null

      const results = []
      const indexes = new Array(size)
      const walk = (start, depth) => {
        if (depth === size) {
          const team = indexes.map(index => pool[index])
          const counts = {}
          let allowed = true
          for (const employee of team) {
            counts[employee.team] = (counts[employee.team] || 0) + 1
            if (counts[employee.team] > maxPerTeam) { allowed = false; break }
          }
          if (!allowed) return
          results.push(evaluateTeam(team, baseRequirements, size, levelMaps, stage))
          return
        }
        for (let index = start; index <= pool.length - (size - depth); index += 1) {
          indexes[depth] = index
          walk(index + 1, depth + 1)
        }
      }
      walk(0, 0)
      if (!results.length) return null

      results.sort((a, b) => b.score - a.score || b.coverage - a.coverage || b.availability - a.availability)
      const best = results[0]

      return {
        results: [best],
        evaluated: results.length,
        elapsed: elapsed(),
        size,
        poolSize: pool.length,
        requirements,
        signature: JSON.stringify({ size, maxPerTeam, skills: baseRequirements, baseTeam: [...baseIds], stage }),
      }
    }

    function orgImpact(team, employees) {
      const teams = new Map()
      for (const employee of employees) {
        if (!teams.has(employee.team)) teams.set(employee.team, { team: employee.team, dept: employee.dept, total: 0, after: 0, drawn: 0 })
        const row = teams.get(employee.team)
        row.total += employee.available
        row.after += employee.available
      }
      for (const employee of team) {
        const row = teams.get(employee.team)
        if (!row) continue
        row.after -= employee.available
        row.drawn += 1
      }
      return [...teams.values()]
        .filter(row => row.drawn > 0)
        .map(row => ({
          ...row,
          drawnPct: row.total ? Math.round((row.total - row.after) / row.total * 100) : 0,
          afterPct: row.total ? Math.round(row.after / row.total * 100) : 0,
        }))
        .sort((a, b) => b.drawnPct - a.drawnPct)
    }

    function backupCandidates(result, employees) {
      const selected = new Set(result.team.map(employee => employee.id))
      const gapNames = result.gaps.map(gap => gap.name)
      const scored = employees
        .filter(employee => !selected.has(employee.id))
        .map(employee => {
          const coveredGaps = gapNames.filter(name => {
            const gap = result.gaps.find(item => item.name === name)
            return gap && employeeLevel(employee, name) >= gap.min
          }).length
          return { employee, coveredGaps }
        })
        .filter(row => gapNames.length === 0 || row.coveredGaps > 0)
        .sort((a, b) => b.coveredGaps - a.coveredGaps || b.employee.available - a.employee.available)
      return scored.slice(0, 3)
    }

    /* ------------------------------------------------------------------- csv */

    function splitDelimitedLine(line, delimiter) {
      const cells = []
      let current = ''
      let quoted = false
      const separator = delimiter || ','
      for (let index = 0; index < line.length; index += 1) {
        const char = line[index]
        if (char === '"') {
          if (quoted && line[index + 1] === '"') { current += '"'; index += 1 } else quoted = !quoted
        } else if (char === separator && !quoted) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }
      cells.push(current)
      return cells
    }

    const HEADER_ALIASES = {
      name: ['name', '姓名', '员工', '员工姓名', '名字'],
      role: ['role', '职位', '岗位', '职务'],
      dept: ['department', 'dept', '部门', '中心', '事业部'],
      team: ['team', '团队', '小组', '组'],
      level: ['level', '职级', '级别', '等级'],
      available: ['availability', 'available', '可投入', '产能', '可用产能'],
      skills: ['skills', 'skill', '技能', '技能项', '技能清单'],
    }

    function parseEmployeeRows(rows) {
      if (!Array.isArray(rows) || !rows.length) return []
      const first = rows[0].map(cell => String(cell == null ? '' : cell).trim())
      const indexMap = {}
      first.forEach((cell, index) => {
        const key = cell.toLowerCase()
        for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
          if (aliases.includes(key) && indexMap[field] === undefined) indexMap[field] = index
        }
      })
      const hasHeader = indexMap.name !== undefined
      const dataRows = hasHeader ? rows.slice(1) : rows
      const pick = (row, field, fallback) => {
        const index = indexMap[field]
        const value = index === undefined ? (hasHeader ? '' : row[fallback]) : row[index]
        return String(value == null ? '' : value).trim()
      }
      const employees = []
      for (const row of dataRows) {
        const cells = Array.isArray(row) ? row : []
        const name = pick(cells, 'name', 0)
        if (!name) continue
        const availability = pick(cells, 'available', 5)
        const skillsText = indexMap.skills === undefined
          ? (hasHeader ? '' : cells.slice(6).join(','))
          : String(cells[indexMap.skills] == null ? '' : cells[indexMap.skills])
        const employee = normalizeEmployee({
          name,
          role: pick(cells, 'role', 1),
          dept: pick(cells, 'dept', 2),
          team: pick(cells, 'team', 3),
          level: pick(cells, 'level', 4),
          available: 100,
          skills: parseSkillCell(skillsText),
        }, employees.length)
        if (employee) employees.push(employee)
      }
      return employees
    }

    function parseSkillCell(text) {
      if (!text) return []
      const skills = []
      const seen = new Set()
      for (const chunk of String(text).split(/[|;；、]/)) {
        const item = chunk.trim()
        if (!item) continue
        let name = item
        let level = 3
        const colon = item.split(/[:：]/)
        if (colon.length >= 2) {
          name = colon.slice(0, -1).join(':').trim()
          level = Number(colon[colon.length - 1]) || 3
        } else {
          const spaced = /^(.*?)\s+(\d)$/.exec(item)
          if (spaced) { name = spaced[1].trim(); level = Number(spaced[2]) }
        }
        if (!name || seen.has(name)) continue
        seen.add(name)
        skills.push({ name, level: clamp(level, 1, 5) })
      }
      return skills
    }

    function parseCsv(text) {
      return parseDelimited(text, ',')
    }

    function parseDelimited(text, delimiter) {
      const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/).map(line => line.trim()).filter(Boolean)
      if (!lines.length) return []
      return parseEmployeeRows(lines.map(line => splitDelimitedLine(line, delimiter)))
    }

    function parseTsv(text) {
      return parseDelimited(text, '\t')
    }

    function parseMarkdownTable(text) {
      const lines = String(text || '').split(/\r?\n/).map(line => line.trim()).filter(line => line.startsWith('|') && line.endsWith('|'))
      if (!lines.length) return []
      const rows = lines.map(line => line.slice(1, -1).split('|').map(cell => cell.trim()))
        .filter(row => !row.every(cell => /^:?-{3,}:?$/.test(cell)))
      return parseEmployeeRows(rows)
    }

    function parseJsonEmployees(text) {
      const data = JSON.parse(String(text || '').replace(/^\uFEFF/, ''))
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data && data.employees) ? data.employees
          : Array.isArray(data && data.people) ? data.people
            : Array.isArray(data && data.data) ? data.data
              : data && typeof data === 'object' ? [data] : []
      return list.map((raw, index) => normalizeEmployee(raw, index)).filter(Boolean)
    }

    function parseEmployeeFile(name, text) {
      const lower = String(name || '').toLowerCase()
      const trimmed = String(text || '').replace(/^\uFEFF/, '').trim()
      if (lower.endsWith('.json')) return parseJsonEmployees(trimmed)
      if (lower.endsWith('.tsv')) return parseTsv(trimmed)
      if (lower.endsWith('.md') || lower.endsWith('.markdown')) return parseMarkdownTable(trimmed)
      if (lower.endsWith('.csv')) return parseCsv(trimmed)
      if (lower.endsWith('.txt') || !lower.includes('.')) {
        const firstLine = trimmed.split(/\r?\n/)[0] || ''
        if (firstLine.includes('\t')) return parseTsv(trimmed)
        if (firstLine.trim().startsWith('|')) return parseMarkdownTable(trimmed)
      }
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        try {
          return parseJsonEmployees(trimmed)
        } catch (error) {
          /* Fall back to delimited text. */
        }
      }
      return parseCsv(trimmed)
    }

    function readZipU16(bytes, offset) {
      return bytes[offset] | (bytes[offset + 1] << 8)
    }

    function readZipU32(bytes, offset) {
      return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0
    }

    async function unzipXlsx(arrayBuffer) {
      const bytes = new Uint8Array(arrayBuffer)
      let eocd = -1
      const minimum = Math.max(0, bytes.length - 65557)
      for (let offset = bytes.length - 22; offset >= minimum; offset -= 1) {
        if (readZipU32(bytes, offset) === 0x06054b50) { eocd = offset; break }
      }
      if (eocd < 0) throw new Error('not a zip')
      const count = readZipU16(bytes, eocd + 10)
      let offset = readZipU32(bytes, eocd + 16)
      const entries = new Map()
      for (let index = 0; index < count; index += 1) {
        if (readZipU32(bytes, offset) !== 0x02014b50) break
        const method = readZipU16(bytes, offset + 10)
        const compressedSize = readZipU32(bytes, offset + 20)
        const nameLength = readZipU16(bytes, offset + 28)
        const extraLength = readZipU16(bytes, offset + 30)
        const commentLength = readZipU16(bytes, offset + 32)
        const localOffset = readZipU32(bytes, offset + 42)
        const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength))
        entries.set(name.replace(/\\/g, '/'), { method, compressedSize, localOffset })
        offset += 46 + nameLength + extraLength + commentLength
      }
      return { bytes, entries }
    }

    async function readZipEntry(zip, name) {
      const entry = zip.entries.get(name)
      if (!entry) return null
      const bytes = zip.bytes
      const local = entry.localOffset
      if (readZipU32(bytes, local) !== 0x04034b50) throw new Error('bad zip entry')
      const nameLength = readZipU16(bytes, local + 26)
      const extraLength = readZipU16(bytes, local + 28)
      const start = local + 30 + nameLength + extraLength
      const data = bytes.subarray(start, start + entry.compressedSize)
      if (entry.method === 0) return data
      if (entry.method !== 8) throw new Error('unsupported zip compression')
      if (typeof DecompressionStream !== 'function') throw new Error('xlsx decompression is unavailable')
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      return new Uint8Array(await new Response(stream).arrayBuffer())
    }

    function columnIndexFromRef(ref) {
      const letters = (String(ref || '').match(/[A-Z]+/i) || [''])[0].toUpperCase()
      if (!letters) return -1
      let index = 0
      for (const char of letters) index = index * 26 + (char.charCodeAt(0) - 64)
      return index - 1
    }

    async function parseXlsx(arrayBuffer) {
      if (typeof DOMParser !== 'function') throw new Error('xlsx XML parser is unavailable')
      const zip = await unzipXlsx(arrayBuffer)
      const decoder = new TextDecoder()
      const sharedBytes = await readZipEntry(zip, 'xl/sharedStrings.xml')
      const shared = []
      if (sharedBytes) {
        const document = new DOMParser().parseFromString(decoder.decode(sharedBytes), 'application/xml')
        for (const item of [...document.getElementsByTagName('si')]) shared.push(item.textContent || '')
      }
      let sheetName = 'xl/worksheets/sheet1.xml'
      if (!zip.entries.has(sheetName)) {
        sheetName = [...zip.entries.keys()].find(name => /^xl\/worksheets\/[^/]+\.xml$/.test(name)) || ''
      }
      if (!sheetName) throw new Error('no worksheet')
      const sheetBytes = await readZipEntry(zip, sheetName)
      const document = new DOMParser().parseFromString(decoder.decode(sheetBytes), 'application/xml')
      const rows = []
      for (const row of [...document.getElementsByTagName('row')]) {
        const rowIndex = Number(row.getAttribute('r')) || rows.length + 1
        const cells = []
        for (const cell of [...row.getElementsByTagName('c')]) {
          const column = columnIndexFromRef(cell.getAttribute('r'))
          if (column < 0) continue
          const type = cell.getAttribute('t')
          let value = ''
          if (type === 'inlineStr') {
            const inline = cell.getElementsByTagName('is')[0]
            value = inline ? inline.textContent || '' : ''
          } else {
            const node = cell.getElementsByTagName('v')[0]
            const raw = node ? node.textContent || '' : ''
            value = type === 's' ? (shared[Number(raw)] || '') : raw
          }
          cells[column] = value
        }
        rows[rowIndex - 1] = cells
      }
      const matrix = rows.filter(Boolean).map(row => Array.from(row, cell => cell == null ? '' : String(cell)))
      return parseEmployeeRows(matrix)
    }

    function toCsv(employees) {
      const quote = value => {
        const text = String(value == null ? '' : value)
        return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text
      }
      const lines = ['姓名,职位,部门,团队,职级,可投入,技能']
      for (const employee of employees) {
        lines.push([
          quote(employee.name),
          quote(employee.role),
          quote(employee.dept),
          quote(employee.team),
          quote(employee.level),
          employee.available,
          quote(employee.skills.map(skill => skill.name + ':' + skill.level).join('|')),
        ].join(','))
      }
      return lines.join('\n')
    }

    /* ------------------------------------------------------------------ icons */

    const ICON_PATHS = {
      search: [['circle', { cx: 11, cy: 11, r: 7 }], ['path', { d: 'M20 20l-3.5-3.5' }]],
      plus: [['path', { d: 'M12 5v14M5 12h14' }]],
      download: [['path', { d: 'M12 4v11m0 0 4-4m-4 4-4-4' }], ['path', { d: 'M5 19h14' }]],
      upload: [['path', { d: 'M12 16V5m0 0 4 4m-4-4-4 4' }], ['path', { d: 'M5 19h14' }]],
      close: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
      users: [['circle', { cx: 9, cy: 8, r: 3 }], ['path', { d: 'M3 20c0-3 2.5-5 6-5s6 2 6 5' }], ['path', { d: 'M16 5.5a3 3 0 0 1 0 5.8' }], ['path', { d: 'M17.5 20c0-2-1-3.6-3-4.4' }]],
      org: [['circle', { cx: 12, cy: 5, r: 2.2 }], ['circle', { cx: 6, cy: 18.5, r: 2.2 }], ['circle', { cx: 18, cy: 18.5, r: 2.2 }], ['path', { d: 'M12 7.2v4.2M6 16.3v-2.4h12v2.4' }]],
      target: [['circle', { cx: 12, cy: 12, r: 8 }], ['circle', { cx: 12, cy: 12, r: 4 }], ['circle', { cx: 12, cy: 12, r: 0.9, fill: 'currentColor', stroke: 'none' }]],
      sparkle: [['path', { d: 'M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z' }], ['path', { d: 'M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z' }]],
      chevron: [['path', { d: 'M9 6l6 6-6 6' }]],
      check: [['path', { d: 'M5 13l4 4L19 7' }]],
      alert: [['path', { d: 'M12 4l9 16H3z' }], ['path', { d: 'M12 10v4' }], ['circle', { cx: 12, cy: 17, r: 0.9, fill: 'currentColor', stroke: 'none' }]],
      arrow: [['path', { d: 'M5 12h14m-6-6 6 6-6 6' }]],
      reset: [['path', { d: 'M4.5 10a8 8 0 1 1 2.2 6.6' }], ['path', { d: 'M4 4v6h6' }]],
      chart: [['path', { d: 'M4 20V11M10 20V4M16 20v-6M2 20h20' }]],
      grid: [['rect', { x: 4, y: 4, width: 7, height: 7, rx: 1.4 }], ['rect', { x: 13, y: 4, width: 7, height: 7, rx: 1.4 }], ['rect', { x: 4, y: 13, width: 7, height: 7, rx: 1.4 }], ['rect', { x: 13, y: 13, width: 7, height: 7, rx: 1.4 }]],
      pin: [['path', { d: 'M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z' }], ['circle', { cx: 12, cy: 11, r: 2 }]],
      note: [['path', { d: 'M5 4h14v13l-3 3H5z' }], ['path', { d: 'M16 20v-3h3' }], ['path', { d: 'M8 8h8M8 12h6' }]],
      edit: [['path', { d: 'M4 20h4L19 9l-4-4L4 16z' }], ['path', { d: 'M13 5l4 4' }]],
    }

    function Icon({ name, size }) {
      const paths = ICON_PATHS[name] || []
      return h('svg', {
        width: size || 16,
        height: size || 16,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      }, paths.map((node, index) => h(node[0], { key: index, ...node[1] })))
    }

    function PanelIcon({ size }) {
      const edge = size || 18
      return h('svg', {
        width: edge, height: edge, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('circle', { key: 'a', cx: 12, cy: 5.4, r: 2.1 }),
        h('circle', { key: 'b', cx: 5.8, cy: 18.4, r: 2.1 }),
        h('circle', { key: 'c', cx: 18.2, cy: 18.4, r: 2.1 }),
        h('path', { key: 'd', d: 'M12 7.5v3.1M5.8 16.3v-2.6h12.4v2.6' }),
        h('circle', { key: 'e', cx: 12, cy: 12.4, r: 1.1, fill: 'currentColor', stroke: 'none' }),
      )
    }

    /* --------------------------------------------------------------- elements */

    function Btn({ children, onClick, tone, icon, small, block, title, disabled, type }) {
      const label = title || (typeof children === 'string' ? children : undefined)
      return h('button', {
        type: type || 'button',
        className: 'ot-btn' + (tone ? ' ot-btn-' + tone : '') + (small ? ' ot-btn-sm' : '') + (block ? ' ot-btn-block' : ''),
        onClick,
        title,
        disabled,
        'aria-label': label,
      }, icon ? h(Icon, { name: icon, size: small ? 13 : 15 }) : null, h('span', { className: 'ot-btn-label' }, children))
    }

    function normalizeFeatureName(value) {
      return String(value || '')
        .toLowerCase()
        .replace(/交付|验收|需求|功能|开发/g, '')
        .replace(/[\s\-_/\\（）()【】\[\]：:，,。.、|]+/g, '')
        .trim()
    }

    function parseFeedbackPaste(raw) {
      const empty = {
        outcome: '',
        blockers: '',
        difficulties: '',
        changes: '',
        counts: { outcome: 0, blockers: 0, difficulties: 0, changes: 0 },
        total: 0,
      }
      const text = String(raw || '').replace(/\r\n?/g, '\n').trim()
      if (!text) return empty
      const buckets = { outcome: [], blockers: [], difficulties: [], changes: [] }
      const labelKey = marker => {
        const value = marker.toLowerCase()
        if (/成果|结果|产出|进展|output|outcome|result/.test(value)) return 'outcome'
        if (/卡点|阻塞|依赖|风险|blocker|blocked|dependency|risk/.test(value)) return 'blockers'
        if (/难点|困难|挑战|difficulty|challenge/.test(value)) return 'difficulties'
        return 'changes'
      }
      const classify = line => {
        const value = line.toLowerCase()
        if (/卡点|阻塞|依赖|等待|未开通|缺少|资源|风险|blocker|blocked|dependency|waiting|risk/.test(value)) return 'blockers'
        if (/难点|困难|挑战|复杂|分歧|不一致|口径|技术|difficulty|challenge|complex/.test(value)) return 'difficulties'
        if (/变更|调整|范围|新增|改期|延期|替换|扩大|缩小|change|adjust|scope/.test(value)) return 'changes'
        return 'outcome'
      }
      const add = (key, value) => {
        const cleaned = String(value || '').replace(/^[；;，,\s]+|[；;，,\s]+$/g, '').trim()
        if (cleaned) buckets[key].push(cleaned)
      }
      const lines = text.split(/\n+/)
      for (let line of lines) {
        line = line
          .replace(/^\s*#{1,6}\s*/, '')
          .replace(/^\s*(?:[-*+•]|\d+[.)、])\s*/, '')
          .replace(/\*\*|__|`/g, '')
          .trim()
        if (!line) continue
        const labelPattern = /(成果|结果|产出|进展|卡点|阻塞|依赖|风险|难点|困难|挑战|变更点|变更|调整|output|outcome|result|blocker|blocked|dependency|risk|difficulty|challenge|change|adjust|scope)\s*[:：]\s*/gi
        const matches = [...line.matchAll(labelPattern)]
        if (matches.length) {
          const prefix = line.slice(0, matches[0].index).trim()
          if (prefix.length > 8) add(classify(prefix), prefix)
          matches.forEach((match, index) => {
            const start = match.index + match[0].length
            const end = index + 1 < matches.length ? matches[index + 1].index : line.length
            add(labelKey(match[1]), line.slice(start, end))
          })
        } else {
          add(classify(line), line)
        }
      }
      const join = list => [...new Set(list)].join('；').slice(0, 4000)
      const result = {
        outcome: join(buckets.outcome),
        blockers: join(buckets.blockers),
        difficulties: join(buckets.difficulties),
        changes: join(buckets.changes),
        counts: {
          outcome: buckets.outcome.length,
          blockers: buckets.blockers.length,
          difficulties: buckets.difficulties.length,
          changes: buckets.changes.length,
        },
        total: buckets.outcome.length + buckets.blockers.length + buckets.difficulties.length + buckets.changes.length,
      }
      if (!result.total) {
        result.outcome = text.slice(0, 4000)
        result.counts.outcome = 1
        result.total = 1
      }
      return result
    }

    function DonutChart({ segments, total, centerLabel, ariaLabel }) {
      const sum = segments.reduce((value, segment) => value + Math.max(0, segment.value || 0), 0)
      let offset = 0
      const visible = segments.filter(segment => segment.value > 0)
      return h('div', { className: 'ot-chart-visual' },
        h('div', { className: 'ot-donut' },
          h('svg', { viewBox: '0 0 100 100', role: 'img', 'aria-label': ariaLabel },
            h('circle', { cx: 50, cy: 50, r: 40, fill: 'none', stroke: 'var(--ot-line)', strokeWidth: 12 }),
            visible.map(segment => {
              const percent = sum ? segment.value / sum * 100 : 0
              const circle = h('circle', {
                key: segment.label,
                cx: 50,
                cy: 50,
                r: 40,
                fill: 'none',
                stroke: segment.color,
                strokeWidth: 12,
                pathLength: 100,
                strokeDasharray: percent + ' ' + (100 - percent),
                strokeDashoffset: -offset,
                transform: 'rotate(-90 50 50)',
              })
              offset += percent
              return circle
            })),
          h('div', { className: 'ot-donut-center' },
            h('b', null, total || sum),
            h('span', null, centerLabel || ''))),
        h('div', { className: 'ot-donut-legend' },
          segments.map(segment => h('div', { key: segment.label, className: 'ot-legend-item' },
            h('i', { className: 'ot-legend-dot', style: { background: segment.color } }),
            h('span', null, segment.label),
            h('b', null, segment.value)))))
    }

    function BarChart({ items, ariaLabel }) {
      const max = Math.max(1, ...items.map(item => item.value || 0))
      return h('div', { className: 'ot-bar-chart', role: 'img', 'aria-label': ariaLabel },
        items.map(item => h('div', { key: item.label, className: 'ot-bar-row' },
          h('span', { className: 'ot-bar-label' }, item.label),
          h('span', { className: 'ot-bar-track' },
            h('i', { style: { width: Math.max(0, item.value || 0) / max * 100 + '%', background: item.color || 'var(--ot-brand)' } })),
          h('b', { className: 'ot-bar-value' }, item.value || 0))))
    }

    function ProjectSearchSelect({ projects, value, onChange, placeholder, listId, fallback }) {
      const selected = projects.find(project => project.id === value) || null
      const [query, setQuery] = React.useState('')
      React.useEffect(() => {
        setQuery(selected ? (selected.name || fallback) : '')
      }, [value, projects.length, fallback])
      return h('label', { className: 'ot-pselect' },
        h(Icon, { name: 'search', size: 13 }),
        h('input', {
          className: 'ot-input',
          type: 'search',
          list: listId,
          value: query,
          placeholder: placeholder,
          'aria-label': placeholder,
          onChange: event => {
            const next = event.target.value
            setQuery(next)
            if (!next) {
              onChange('')
              return
            }
            const match = projects.find(project => (project.name || fallback) === next)
            if (match) onChange(match.id)
          },
        }),
        h('datalist', { id: listId }, projects.map(project =>
          h('option', { key: project.id, value: project.name || fallback }))))
    }

    function LevelBar({ level, compact }) {
      const values = [1, 2, 3, 4, 5]
      return h('span', { className: 'ot-level' + (compact ? ' ot-level-sm' : ''), 'aria-label': 'Lv.' + level },
        values.map(value => h('i', {
          key: value,
          className: value <= level ? 'on' : '',
          style: value <= level ? { opacity: 0.35 + level * 0.13 } : undefined,
        })))
    }

    function SkillChip({ skill, tone }) {
      const meter = Math.ceil(skill.level / 5 * 3)
      return h('span', {
        className: 'ot-chip' + (tone ? ' ot-chip-' + tone : ''),
        title: skill.name + ' · Lv.' + skill.level,
      },
        h('span', { className: 'ot-chip-name' }, skill.name),
        h('span', { className: 'ot-chip-meter', 'aria-hidden': true },
          [1, 2, 3].map(value => h('i', { key: value, className: value <= meter ? 'on' : '' }))),
        h('span', { className: 'ot-chip-level' }, skill.level))
    }

    function Avatar({ employee, size }) {
      const edge = size || 40
      return h('span', {
        className: 'ot-avatar',
        style: {
          width: edge,
          height: edge,
          fontSize: Math.round(edge * 0.4),
          '--ot-dept': deptColor(employee.dept),
        },
        'aria-hidden': true,
      }, initials(employee.name))
    }

    function Availability({ value, label }) {
      return h('span', { className: 'ot-avail', 'data-tone': availabilityTone(value), 'aria-label': (label || '') + ' ' + value + '%' },
        h('span', { className: 'ot-avail-track' }, h('i', { style: { width: clamp(value, 0, 100) + '%' } })),
        h('span', { className: 'ot-avail-dot', 'aria-hidden': true }),
        h('span', { className: 'ot-avail-num' }, value + '%'))
    }

    function AdviceCard({ advice, t, onPlan }) {
      const from = advice.learner ? employeeLevel(advice.learner, advice.skill) : null
      const diagnosis = advice.kind === 'gap'
        ? t('advice.gapDiagnosis', { min: advice.min, best: advice.best })
        : t('advice.soloDiagnosis', { min: advice.min, name: advice.holder ? advice.holder.name : '—' })
      return h('article', { className: 'ot-advice', 'data-action': advice.action },
        h('div', { className: 'ot-advice-head' },
          h('span', { className: 'ot-advice-skill' }, advice.skill),
          h('span', { className: 'ot-advice-badge' }, t('advice.action.' + advice.action))),
        h('p', { className: 'ot-advice-diagnosis' }, diagnosis),
        h('p', { className: 'ot-advice-reason' }, t('advice.reason.' + advice.action, { min: advice.min })),
        advice.learner ? h('div', { className: 'ot-advice-row' },
          h('span', { className: 'ot-advice-label' }, t('advice.learnerLabel')),
          h('span', { className: 'ot-advice-value' },
            advice.learner.name + ' · Lv.' + from + ' → Lv.' + advice.target)) : null,
        advice.weeks ? h('div', { className: 'ot-advice-row' },
          h('span', { className: 'ot-advice-label' }, t('advice.plan')),
          h('span', { className: 'ot-advice-value' }, t('advice.weeks', { n: advice.weeks }))) : null,
        h('div', { className: 'ot-advice-topics' },
          h('span', { className: 'ot-advice-label' }, t('advice.topics')),
          advice.topics.map(topic => h('span', { key: topic, className: 'ot-topic' }, topic))),
        advice.learner ? h('div', { className: 'ot-advice-actions' },
          h('button', {
            type: 'button',
            className: 'ot-link-btn ot-advice-open',
            onClick: () => { if (onPlan) onPlan(advice.learner, advice.skill) },
          }, t('train.openPlan'))) : null,
      )
    }

    function ImproveAction({ action, kind, t, onPlan }) {
      const isDepth = kind === 'depth'
      const learner = action.learner
      if (!learner) return null
      const from = employeeLevel(learner, action.skill)
      return h('div', { className: 'ot-improve-item' },
        h('div', { className: 'ot-improve-item-head' },
          h('span', { className: 'ot-improve-skill' }, action.skill),
          h('span', { className: 'ot-improve-badge' }, t(isDepth ? 'improve.action.depth' : 'improve.action.backup')),
          h('span', { className: 'ot-improve-weeks' }, t('improve.weeks', { n: action.weeks }))),
        h('div', { className: 'ot-improve-line' },
          isDepth
            ? t('improve.depthLine', { name: learner.name, from, to: action.target })
            : t('improve.backupLine', {
              holder: action.holder ? action.holder.name : '—',
              backup: learner.name,
              from,
              to: action.target,
            })),
        h('div', { className: 'ot-improve-actions' },
          h('button', {
            type: 'button', className: 'ot-link-btn',
            onClick: () => { if (onPlan) onPlan(learner, action.skill) },
          }, t('train.openPlan'))))
    }

    function ImprovementPlan({ improvements, t, onPlan, onTalent, onOneClick }) {
      if (!improvements || (improvements.depth.met && improvements.synergy.met)) return null
      const renderExternal = (block, kind) => {
        if (!block.external || !block.external.length) return null
        return h('div', { className: 'ot-improve-external' },
          h('span', { className: 'ot-improve-external-label' },
            t(kind === 'depth' ? 'improve.externalDepth' : 'improve.externalSynergy')),
          block.external.slice(0, 2).map(candidate => h('button', {
            key: candidate.employee.id + '-' + candidate.skill,
            type: 'button',
            className: 'ot-improve-candidate',
            title: 'Lv.' + candidate.level + (candidate.skill ? ' · ' + candidate.skill : ''),
            onClick: () => { if (onTalent) onTalent(candidate.employee) },
          }, candidate.employee.name)))
      }
      const renderBlock = (kind, block) => {
        if (block.met) return null
        const currentPct = Math.round(clamp(block.current, 0, 1) * 100)
        const targetPct = Math.round(block.target * 100)
        const afterPct = Math.round(clamp(block.after, 0, 1) * 100)
        const label = t(kind === 'depth' ? 'improve.depth' : 'improve.synergy')
        const hintKey = kind === 'depth' ? 'improve.depthHint' : 'improve.synergyHint'
        const noneKey = kind === 'depth' ? 'improve.depthNone' : 'improve.synergyNone'
        return h('div', { className: 'ot-improve-block', 'data-kind': kind },
          h('div', { className: 'ot-improve-top' },
            h('div', { className: 'ot-improve-top-main' },
              h('span', { className: 'ot-improve-name' }, label),
              h('b', { className: 'ot-improve-current' }, currentPct + '%'),
              h('span', { className: 'ot-improve-target' }, t('improve.target', { n: targetPct })),
              h('span', { className: 'ot-improve-delta' }, t('improve.delta', { n: Math.max(0, targetPct - currentPct) }))),
            h('span', { className: 'ot-improve-after' }, t('improve.after', { n: afterPct }))),
          h('p', { className: 'ot-improve-measure' }, t(hintKey, { after: afterPct })),
          block.actions.length
            ? h('div', { className: 'ot-improve-list' },
              block.actions.map(action => h(ImproveAction, {
                key: kind + '-' + action.skill,
                action, kind, t, onPlan,
              })))
            : h('p', { className: 'ot-improve-none' }, t(noneKey)),
          kind === 'synergy' && block.short
            ? h('p', { className: 'ot-improve-note' }, t('improve.synergyShort'))
            : null,
          kind === 'depth' && block.short
            ? h('p', { className: 'ot-improve-note' }, t('improve.depthShort'))
            : null,
          renderExternal(block, kind))
      }
      return h('section', { className: 'ot-improve' },
        h('div', { className: 'ot-improve-head' },
          h('div', null,
            h('div', { className: 'ot-h3' }, t('improve.title')),
            h('p', { className: 'ot-hint' }, t('improve.hint'))),
          onOneClick
            ? h(Btn, {
              small: true, tone: 'primary', icon: 'sparkle',
              title: t('improve.oneClickHint'), onClick: onOneClick,
            }, t('improve.oneClick'))
            : null),
        renderBlock('depth', improvements.depth),
        renderBlock('synergy', improvements.synergy))
    }

    function RequirementIntel({ analysis, gaps, plan, t, onApplyGaps, onApplyFast, onAutoCreate }) {
      if (!analysis || !analysis.active) return null
      const issues = [...(gaps.missing || []), ...(gaps.low || [])]
      const workflow = plan.workflow || 'standard'
      return h('div', { className: 'ot-intel' },
        h('div', { className: 'ot-intel-head' },
          h('div', null,
            h('div', { className: 'ot-intel-title' },
              h(Icon, { name: 'sparkle', size: 13 }), t('intel.title')),
            h('p', { className: 'ot-hint' }, t('intel.shortHint'))),
          h('span', { className: 'ot-intel-domain' }, t('intel.domain.' + (analysis.domain || 'general')))),
        h('div', { className: 'ot-intel-skills' },
          analysis.inferred.map(item => {
            const isMissing = (gaps.missing || []).some(row => row.name === item.name)
            const isLow = (gaps.low || []).some(row => row.name === item.name)
            const state = isMissing ? 'missing' : isLow ? 'low' : 'covered'
            return h('span', {
              key: item.name, className: 'ot-intel-skill', 'data-state': state, title: item.reason,
            }, item.name + ' · Lv.' + item.min + ' · ' + t('intel.tag.' + state))
          })),
        analysis.playbook && analysis.playbook.length
          ? h('details', { className: 'ot-intel-playbook' },
            h('summary', { className: 'ot-intel-playbook-title' }, t('intel.playbook')),
            h('ol', null, analysis.playbook.map((step, index) => h('li', { key: index }, step))))
          : null,
        issues.length
          ? h('div', { className: 'ot-intel-warning' },
            h('div', { className: 'ot-intel-warning-head' },
              h('p', { className: 'ot-intel-warning-title' }, t('intel.warningShort', { n: issues.length })),
              h('div', { className: 'ot-intel-missing ot-intel-missing-inline' },
                issues.map(row => h('span', { key: row.name, className: 'ot-intel-missing-pill', title: row.reason },
                  row.name + ' Lv.' + row.min + ' · ' + (row.talentCount ? t('intel.talentCount', { n: row.talentCount }) : t('intel.noTalent')))))),
            h('div', { className: 'ot-intel-actions' },
              h(Btn, { small: true, tone: 'primary', onClick: onApplyGaps }, t('intel.apply')),
              h(Btn, { small: true, icon: 'sparkle', onClick: onAutoCreate }, t('intel.autoCreate'))))
          : h('p', { className: 'ot-good ot-intel-good' }, t('intel.allCovered')),
        analysis.fastRecommended && workflow !== 'fast'
          ? h('div', { className: 'ot-intel-fast' },
            h('b', null, t('workflow.suggest')),
            h('button', { type: 'button', className: 'ot-link-btn', onClick: onApplyFast, title: t('workflow.fastOmitted') }, t('workflow.apply')))
          : null)
    }

    function CulturalReadiness({ readiness, t, onApply, onAutoCreate, onTalent }) {
      if (!readiness) return null
      const gapRoles = (readiness.gaps || []).map(gap => t('culture.gap.' + gap.key)).join(' · ')
      return h('section', {
        className: 'ot-readiness', 'data-level': readiness.level,
        title: readiness.reserve ? t('culture.reserveNote') : undefined,
      },
        h('div', { className: 'ot-readiness-head' },
          h('div', { className: 'ot-h3' }, t('culture.title')),
          h('div', { className: 'ot-readiness-score' },
            h('b', null, readiness.score),
            h('small', null, t('culture.scoreUnit')),
            h('span', { className: 'ot-readiness-level' }, t('culture.level.' + readiness.level)))),
        readiness.gaps.length
          ? h('p', { className: 'ot-readiness-note' },
            h('span', { className: 'ot-readiness-summary-label' }, t('culture.missingLabel')),
            h('b', null, gapRoles))
          : h('p', { className: 'ot-good' }, t('culture.allSet')),
        readiness.gaps.length
          ? h('div', { className: 'ot-readiness-gaps' },
            readiness.gaps.map(gap => h('div', { key: gap.key, className: 'ot-readiness-gap' },
              h('div', { className: 'ot-readiness-gap-head' },
                h('span', { className: 'ot-readiness-role' }, t('culture.gap.' + gap.key)),
                h('span', { className: 'ot-readiness-target' }, t('culture.target', { skill: gap.skill, level: gap.min }))),
              h('p', { className: 'ot-readiness-reason' },
                t('culture.reason.' + gap.key + (gap.key === 'creative' && gap.visualSenior ? 'Visual' : ''))),
              gap.candidates.length
                ? h('div', { className: 'ot-readiness-candidates' },
                  h('span', { className: 'ot-hint' }, t('culture.candidates')),
                  gap.candidates.slice(0, 2).map(employee => h('button', {
                    key: employee.id,
                    type: 'button',
                    className: 'ot-improve-candidate',
                    title: employee.team,
                    onClick: () => { if (onTalent) onTalent(employee) },
                  }, employee.name)))
                : h('p', { className: 'ot-readiness-nocandidate' }, t('culture.noCandidateShort')))))
          : null,
        readiness.gaps.length
          ? h('div', { className: 'ot-readiness-foot' },
            h(Btn, { small: true, tone: 'primary', onClick: onApply }, t('culture.apply')),
            h(Btn, { small: true, icon: 'sparkle', onClick: onAutoCreate }, t('culture.autoCreate')))
          : null)
    }

    /* ------------------------------------------------------------------- page */

    function Page({ ctx }) {
      const localeSnapshot = React.useSyncExternalStore(
        useCallback(listener => ctx.locale.subscribe(listener), [ctx]),
        useCallback(() => ctx.locale.getSnapshot(), [ctx]),
        useCallback(() => ctx.locale.getSnapshot(), [ctx]),
      )
      const locale = (localeSnapshot && (localeSnapshot.locale || localeSnapshot.id)) || 'zh'
      const t = makeT(locale)

      const [data, setData] = useState(loadStored)
      const [tab, setTab] = useState('project')
      const [query, setQuery] = useState('')
      const [deptFilter, setDeptFilter] = useState('all')
      const [sortBy, setSortBy] = useState('name')
      const [selectedId, setSelectedId] = useState(null)
      const [employeeModalOpen, setEmployeeModalOpen] = useState(false)
      const [employeeEditId, setEmployeeEditId] = useState('')
      const [newEmployeeName, setNewEmployeeName] = useState('')
      const [newEmployeeRole, setNewEmployeeRole] = useState('')
      const [newEmployeeDept, setNewEmployeeDept] = useState('')
      const [newEmployeeTeam, setNewEmployeeTeam] = useState('')
      const [newEmployeeLevel, setNewEmployeeLevel] = useState('P5')
      const [newEmployeeAvailable, setNewEmployeeAvailable] = useState('80')
      const [newEmployeeCity, setNewEmployeeCity] = useState('')
      const [newEmployeeFocus, setNewEmployeeFocus] = useState('')
      const [newEmployeeSkills, setNewEmployeeSkills] = useState('')
      const [employeeModalError, setEmployeeModalError] = useState(null)
      const [deleteConfirmId, setDeleteConfirmId] = useState(null)
      const [compact, setCompact] = useState(false)
      const detailRef = useRef(null)
      const skipResultResetRef = useRef(false)
      const [detailBox, setDetailBox] = useState({ w: 720, h: 660 })
      const resizeDetail = step => {
        const viewportW = (typeof window !== 'undefined' && window.innerWidth) || 1200
        const viewportH = (typeof window !== 'undefined' && window.innerHeight) || 900
        const maxW = Math.max(340, Math.min(viewportW - 24, 1160))
        const maxH = Math.max(340, Math.min(viewportH - 24, 980))
        if (step === 0) {
          setDetailBox({ w: Math.min(720, maxW), h: Math.min(660, maxH) })
          return
        }
        setDetailBox(previous => ({
          w: clamp(previous.w + step * 80, Math.min(360, maxW), maxW),
          h: clamp(previous.h + step * 64, Math.min(360, maxH), maxH),
        }))
      }
      const openerRef = useRef(null)
      const ambientRef = useRef(null)
      const [importOpen, setImportOpen] = useState(false)
      const [importText, setImportText] = useState('')
      const [importNote, setImportNote] = useState(null)
      const [importFileName, setImportFileName] = useState('')
      const [importBusy, setImportBusy] = useState(false)
      const fileInputRef = useRef(null)
      const [resetAsk, setResetAsk] = useState(false)
      const [note, setNote] = useState(null)
      const [orgTeamName, setOrgTeamName] = useState(null)
      const [draggingEmployeeId, setDraggingEmployeeId] = useState('')
      const [dragOverTeam, setDragOverTeam] = useState('')
      const [plan, setPlan] = useState(() => data.plan)
      const [directForm, setDirectForm] = useState(() => directInitialForm(plan))
      const [directErrors, setDirectErrors] = useState({})
      const [directPreviewId, setDirectPreviewId] = useState('')
      const [directProfileOpen, setDirectProfileOpen] = useState(false)
      const [directProfileDraft, setDirectProfileDraft] = useState(null)
      const [directDeleteId, setDirectDeleteId] = useState('')
      const [directExpandedId, setDirectExpandedId] = useState('')
      const [handoffProjectId, setHandoffProjectId] = useState('')
      const [handoffEmail, setHandoffEmail] = useState('')
      const [handoffError, setHandoffError] = useState('')
      const [preflightProjectId, setPreflightProjectId] = useState('')
      const [demandModalOpen, setDemandModalOpen] = useState(false)
      const [demandName, setDemandName] = useState('')
      const [demandGoal, setDemandGoal] = useState('')
      const [demandSize, setDemandSize] = useState('4')
      const [demandSkills, setDemandSkills] = useState([])
      const [demandError, setDemandError] = useState(null)
      const [result, setResult] = useState(null)
      const [expanded, setExpanded] = useState(0)
      const [skillCatalog, setSkillCatalog] = useState(null)
      const [skillCatalogStatus, setSkillCatalogStatus] = useState('idle')
      const [skillCatalogError, setSkillCatalogError] = useState('')
      const [skillCenterOpen, setSkillCenterOpen] = useState(false)
      const [skillQuery, setSkillQuery] = useState('')
      const [skillPicked, setSkillPicked] = useState([])
      const [manualSkill, setManualSkill] = useState('')
      const [trainingNote, setTrainingNote] = useState(null)
      const [digitalKnowledgeOpen, setDigitalKnowledgeOpen] = useState(false)
      const [statDetail, setStatDetail] = useState(null)
      const skillCenterRef = useRef(null)
      const skillSearchInputRef = useRef(null)
      const skillSearchSeq = useRef(0)
      const [skillSearchOpen, setSkillSearchOpen] = useState(false)
      const [skillSearchTargetId, setSkillSearchTargetId] = useState(null)
      const [skillSearchQuery, setSkillSearchQuery] = useState('')
      const [skillSearchStatus, setSkillSearchStatus] = useState('idle')
      const [skillSearchCenter, setSkillSearchCenter] = useState([])
      const [skillSearchGithub, setSkillSearchGithub] = useState([])
      const [skillSearchError, setSkillSearchError] = useState('')
      const [skillSearchNote, setSkillSearchNote] = useState(null)
      const [projectFormOpen, setProjectFormOpen] = useState(false)
      const [projectName, setProjectName] = useState('')
      const [projectPaste, setProjectPaste] = useState('')
      const [memoOpen, setMemoOpen] = useState(false)
      const [memoProjectId, setMemoProjectId] = useState('')
      const [memoText, setMemoText] = useState('')
      const [memoStatus, setMemoStatus] = useState(null)
      const [feedbackTargetId, setFeedbackTargetId] = useState('')
      const [feedbackPaste, setFeedbackPaste] = useState('')
      const [feedbackModalError, setFeedbackModalError] = useState(null)
      const [projectNote, setProjectNote] = useState(null)
      const [showAllRequirements, setShowAllRequirements] = useState(false)
      const [projectProgressId, setProjectProgressId] = useState(null)
      const [poolName, setPoolName] = useState('')
      const [poolMin, setPoolMin] = useState('3')
      const [poolWeight, setPoolWeight] = useState('2')
      const [poolNote, setPoolNote] = useState('')
      const [poolProjectId, setPoolProjectId] = useState('')
      const [poolExpandedProject, setPoolExpandedProject] = useState('')
      const [poolStatus, setPoolStatus] = useState(null)
      const [poolStatusTone, setPoolStatusTone] = useState('good')
      const [alertProjectFilter, setAlertProjectFilter] = useState('')
      const [alertDetail, setAlertDetail] = useState(null)
      const [progressProjectFilter, setProgressProjectFilter] = useState('')

      const employees = data.employees
      const history = data.history
      const training = data.training || {}
      const trainingGoals = data.trainingGoals || {}
      const org = useMemo(() => buildOrg(employees), [employees])
      const skillNames = useMemo(() => allSkillNames(employees).sort((a, b) => a.localeCompare(b, 'zh')), [employees])
      const planSkillNames = useMemo(() => [...new Set([...skillNames, ...LIBRARY_SKILLS])].sort((a, b) => a.localeCompare(b, 'zh')), [skillNames])
      const teams = useMemo(() => org.flatMap(dept => dept.teams), [org])

      const moveEmployeeToTeam = (employeeId, teamName) => {
        const targetTeam = teams.find(team => team.name === teamName)
        const employee = employees.find(item => item.id === employeeId)
        if (!targetTeam || !employee || employee.team === targetTeam.name) {
          setDragOverTeam('')
          setDraggingEmployeeId('')
          return
        }
        setData(previous => ({
          ...previous,
          employees: previous.employees.map(item => item.id === employeeId
            ? { ...item, dept: targetTeam.dept, team: targetTeam.name, updated: currentMonth() }
            : item),
        }))
        setOrgTeamName(targetTeam.name)
        setDragOverTeam('')
        setDraggingEmployeeId('')
        setNote(t('org.moved', { name: employee.name, team: targetTeam.name }))
      }

      useEffect(() => {
        saveStored({ employees, plan, history, training, trainingGoals, projects: data.projects || [], requirementPool: data.requirementPool || [], memos: data.memos || {}, baseTeamIds: data.baseTeamIds || [], creatorProfile: data.creatorProfile || DEFAULT_CREATOR_PROFILE, directDemands: data.directDemands || [] })
      }, [employees, plan, history, training, trainingGoals, data.projects, data.requirementPool, data.memos, data.baseTeamIds, data.creatorProfile, data.directDemands])

      useEffect(() => {
        if (!note) return undefined
        const timer = window.setTimeout(() => setNote(null), 4200)
        return () => window.clearTimeout(timer)
      }, [note])

      useEffect(() => {
        setDeleteConfirmId(null)
      }, [selectedId])

      useEffect(() => {
        if (selectedId === null) return undefined
        const onKey = event => {
          if (event.key === 'Escape') setSelectedId(null)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [selectedId])

      useEffect(() => {
        if (typeof window.matchMedia !== 'function') return undefined
        const media = window.matchMedia('(max-width: 1279px)')
        const update = () => setCompact(media.matches)
        update()
        if (media.addEventListener) {
          media.addEventListener('change', update)
          return () => media.removeEventListener('change', update)
        }
        media.addListener(update)
        return () => media.removeListener(update)
      }, [])

      useEffect(() => {
        if (selectedId !== null) {
          const card = document.querySelector('.ot-card[aria-controls="ot-employee-detail"]')
          if (card) openerRef.current = card
          const node = detailRef.current
          if (node) node.focus()
          return
        }
        const opener = openerRef.current
        openerRef.current = null
        if (opener && opener.isConnected) opener.focus()
      }, [selectedId])

      const onDetailKeyDown = event => {
        if (!compact || event.key !== 'Tab' || !detailRef.current) return
        const nodes = [...detailRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (event.shiftKey && (document.activeElement === first || document.activeElement === detailRef.current)) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }

      useEffect(() => {
        if (skipResultResetRef.current) {
          skipResultResetRef.current = false
          return
        }
        setResult(null)
      }, [employees])

      useEffect(() => {
        setSkillCenterOpen(false)
        setSkillQuery('')
        setSkillPicked([])
        setManualSkill('')
        setTrainingNote(null)
      }, [selectedId])

      useEffect(() => {
        setStatDetail(null)
      }, [tab])

      const stats = useMemo(() => {
        const teamSet = new Set(employees.map(employee => employee.team))
        return {
          people: employees.length,
          teams: teamSet.size,
          skills: skillNames.length,
          capacity: Math.round(employees.reduce((sum, employee) => sum + employee.available, 0) / 100 * 10) / 10,
        }
      }, [employees, skillNames])

      const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase()
        const rows = employees.filter(employee => {
          if (deptFilter !== 'all' && employee.dept !== deptFilter) return false
            if (!needle) return true
          const haystack = [
            employee.name, employee.role, employee.dept, employee.team, employee.focus,
            ...employee.skills.map(skill => skill.name),
          ].join(' ').toLowerCase()
          return haystack.includes(needle)
        })
        if (sortBy === 'available') rows.sort((a, b) => b.available - a.available)
        else if (sortBy === 'skills') rows.sort((a, b) => b.skills.length - a.skills.length || a.name.localeCompare(b.name, 'zh'))
        else rows.sort((a, b) => a.name.localeCompare(b.name, 'zh'))
        return rows
      }, [employees, deptFilter, query, sortBy])

      const selected = selectedId === null ? null : employees.find(employee => employee.id === selectedId) || null
      const projects = Array.isArray(data.projects) ? data.projects : []
      const requirementPool = Array.isArray(data.requirementPool) ? data.requirementPool : []
      const selectedPoolProject = projects.find(project => project.id === poolProjectId) || projects[0] || null
      const baseTeam = (data.baseTeamIds || [])
        .map(id => employees.find(employee => employee.id === id))
        .filter(Boolean)
      useEffect(() => {
        if (!projects.length || !employees.length) return
        setData(previous => {
          let changed = false
          const now = new Date().toISOString()
          const nextProjects = (previous.projects || []).map(project => {
            let acceptorId = project.acceptorId
            const currentAcceptor = acceptorId && previous.employees.some(employee => employee.id === acceptorId)
            if (!currentAcceptor && project.workflow !== 'fast') {
              const acceptor = chooseAcceptor(project.memberIds || [])
              if (acceptor) {
                acceptorId = acceptor.id
                changed = true
              }
            }
            let tasks = Array.isArray(project.tasks) ? project.tasks : []
            const hasAcceptance = tasks.some(task => task.id === 'task-accept-' + project.id || task.title === t('workspace.task.acceptance'))
            let taskAdded = false
            if (project.startedAt && tasks.length && !hasAcceptance && acceptorId && project.workflow !== 'fast') {
              const acceptor = previous.employees.find(employee => employee.id === acceptorId)
              tasks = [...tasks, {
                id: 'task-accept-' + project.id,
                title: t('workspace.task.acceptance'),
                assigneeId: acceptorId,
                assigneeName: acceptor ? acceptor.name : '',
                status: 'todo',
                createdAt: now,
              }]
              taskAdded = true
              changed = true
            }
            if (acceptorId === project.acceptorId && !taskAdded) return project
            return {
              ...project,
              acceptorId,
              ...(taskAdded ? { tasks, updatedAt: now } : {}),
            }
          })
          return changed ? { ...previous, projects: nextProjects } : previous
        })
      }, [projects, employees, locale])

      const memoProject = projects.find(project => project.id === memoProjectId) || null
      const feedbackTargetProject = projects.find(project => project.id === feedbackTargetId) || null
      const projectPasteParsed = parseFeedbackPaste(projectPaste)
      const feedbackPasteParsed = parseFeedbackPaste(feedbackPaste)

      const activeTeam = useMemo(() => {
        if (!teams.length) return null
        return teams.find(team => team.name === orgTeamName) || teams[0]
      }, [teams, orgTeamName])

      const allDepts = org.map(dept => dept.name)

      const activeStageProject = projects.find(project => project.id === projectProgressId)
        || projects.find(project => project.startedAt && Array.isArray(project.tasks) && project.tasks.length)
        || null
      const detectedStage = activeStageProject ? projectStageFor(activeStageProject) : 'kickoff'
      const resolvedStage = STAGE_IDS.includes(plan.stage) && plan.stage !== 'auto' ? plan.stage : detectedStage
      const stageLabel = value => t('match.stage.' + value)
      const stageOptions = ['auto', 'kickoff', 'delivery', 'review']
      const projectTaskSignature = useMemo(
        () => JSON.stringify(projects.map(project => [project.id, (project.tasks || []).map(task => task.status)])),
        [projects],
      )

      const planSignature = useMemo(() => JSON.stringify({
        size: plan.size, maxPerTeam: plan.maxPerTeam, skills: requirementList(plan), baseTeam: data.baseTeamIds || [], stage: resolvedStage,
      }), [plan, data.baseTeamIds, resolvedStage])
      const dirty = result !== null && result.signature !== planSignature
      const remainingSkills = planSkillNames.filter(name => !plan.skills.some(skill => skill.name === name))
      const planIntelligence = useMemo(() => analyzeRequirement(plan.goal || '', plan.name || '', locale), [plan.goal, plan.name, locale])
      const planRequirementGaps = useMemo(() => requirementGapAnalysis(planIntelligence, plan, employees), [planIntelligence, plan, employees])

      const applySkillRequirements = (items, options = {}) => {
        const list = (items || []).filter(item => item && item.name)
        if (!list.length) return
        const byName = new Map(plan.skills.map(skill => [skill.name, { ...skill }]))
        for (const item of list) {
          const previous = byName.get(item.name)
          if (previous) {
            byName.set(item.name, {
              ...previous,
              min: Math.max(Number(previous.min) || 1, Number(item.min) || 1),
              weight: Math.max(Number(previous.weight) || 1, Number(item.weight) || 1),
            })
          } else {
            byName.set(item.name, { name: item.name, min: clamp(Number(item.min) || 3, 1, 5), weight: clamp(Number(item.weight) || 2, 1, 3) })
          }
        }
        const nextPlan = {
          ...plan,
          skills: [...byName.values()].slice(0, 12),
          ...(options.workflow ? { workflow: options.workflow } : {}),
        }
        setPlan(nextPlan)
        const computed = runMatching(employees, nextPlan, data.baseTeamIds || [], resolvedStage)
        if (computed) {
          setResult(computed)
          setExpanded(0)
          applyTrainingGoals(computed)
          setNote(t('intel.applied', { n: list.length }))
        }
      }

      const applyRequirementGaps = () => {
        const missing = planRequirementGaps.missing || []
        const low = planRequirementGaps.low || []
        applySkillRequirements([...missing, ...low], {
          workflow: planIntelligence.fastRecommended ? 'fast' : undefined,
        })
        if (planIntelligence.fastRecommended && plan.workflow !== 'fast') setNote(t('workflow.applied'))
      }

      const applyFastWorkflow = () => {
        setPlan(previous => ({ ...previous, workflow: 'fast' }))
        setNote(t('workflow.applied'))
      }

      const applyCulturalGaps = readiness => {
        if (!readiness || !readiness.gaps || !readiness.gaps.length) return
        applySkillRequirements(readiness.gaps.map(gap => ({ name: gap.skill, min: gap.min, weight: gap.weight })))
      }

      const createDigitalForRequirements = (requirements, options = {}) => {
        const items = (requirements || []).filter(item => item && (item.name || item.skill))
        const created = []
        for (const item of items) {
          const skill = item.name || item.skill
          const min = clamp(Number(item.min) || 3, 1, 5)
          if (employees.some(employee => !isReserveEmployee(employee) && employeeLevel(employee, skill) >= min)) continue
          if (employees.some(employee => employee.digital && employee.skills.some(row => row.name === skill))) continue
          const digital = makeDigitalEmployee(skill, min, locale)
          if (item.reserve === true) digital.reserve = true
          created.push(digital)
        }
        if (options.includeReserve && !employees.some(employee => isReserveEmployee(employee))) {
          if (!created.some(employee => employee.reserve)) created.push(makeDigitalEmployee('供应链对接', 3, locale))
        }
        if (!created.length) {
          setNote(t('digital.noneToCreate'))
          return
        }
        const nextEmployees = [...employees, ...created]
        const byName = new Map(plan.skills.map(skill => [skill.name, { ...skill }]))
        for (const item of items) {
          if (!item.name || item.reserve === true) continue
          const previous = byName.get(item.name)
          byName.set(item.name, {
            name: item.name,
            min: Math.max(Number(previous && previous.min) || 1, clamp(Number(item.min) || 3, 1, 5)),
            weight: Math.max(Number(previous && previous.weight) || 1, clamp(Number(item.weight) || 2, 1, 3)),
          })
        }
        const nextPlan = {
          ...plan,
          skills: [...byName.values()].slice(0, 12),
          ...(options.workflow ? { workflow: options.workflow } : {}),
        }
        const nextTraining = { ...(data.training || {}) }
        const nextGoals = { ...(data.trainingGoals || {}) }
        for (const employee of created) {
          const skill = employee.skills[0] ? employee.skills[0].name : ''
          if (!skill) continue
          nextTraining[employee.id] = [skill]
          nextGoals[employee.id] = { skill, target: 5, weeks: 8, source: 'digital' }
        }
        setPlan(nextPlan)
        skipResultResetRef.current = true
        setData(previous => ({
          ...previous,
          employees: nextEmployees,
          training: { ...(previous.training || {}), ...nextTraining },
          trainingGoals: { ...(previous.trainingGoals || {}), ...nextGoals },
        }))
        const computed = runMatching(nextEmployees, nextPlan, data.baseTeamIds || [], resolvedStage)
        if (computed) {
          setResult(computed)
          setExpanded(0)
          applyTrainingGoals(computed)
        }
        setData(previous => ({
          ...previous,
          training: { ...(previous.training || {}), ...nextTraining },
          trainingGoals: { ...(previous.trainingGoals || {}), ...nextGoals },
        }))
        setNote(t('digital.created', { n: created.length, reserve: created.filter(employee => employee.reserve).length }))
      }

      const autoCreateFromIntel = () => {
        const issues = [...(planRequirementGaps.missing || []), ...(planRequirementGaps.low || [])]
        if (!issues.length && planIntelligence.domain !== 'cultural-creative') {
          setNote(t('digital.noneToCreate'))
          return
        }
        createDigitalForRequirements(issues, {
          workflow: planIntelligence.fastRecommended ? 'fast' : undefined,
          includeReserve: planIntelligence.domain === 'cultural-creative',
        })
      }

      const autoCreateFromReadiness = readiness => {
        if (!readiness) return
        createDigitalForRequirements(
          (readiness.gaps || []).map(gap => ({ name: gap.skill, min: gap.min, weight: gap.weight })),
          { includeReserve: true },
        )
      }

      const resolveMatchImprovements = () => {
        if (!result) return
        const requirementSkills = [...new Set((plan.skills || []).map(skill => skill && skill.name).filter(Boolean))]
        if (!requirementSkills.length) return
        let existing = employees.find(employee => employee.solution === true)
        let nextEmployees
        let solution
        if (existing) {
          nextEmployees = employees.map(employee => {
            if (employee.id !== existing.id) return employee
            const skills = requirementSkills.map(name => ({ name, level: 5 }))
            return { ...employee, digital: true, reserve: false, solution: true, skills, updated: currentMonth() }
          })
          solution = nextEmployees.find(employee => employee.id === existing.id)
        } else {
          const base = makeDigitalEmployee(requirementSkills[0], 5, locale)
          solution = {
            ...base,
            name: t('improve.solutionName'),
            role: t('improve.solutionRole'),
            focus: t('improve.solutionFocus'),
            digital: true,
            reserve: false,
            solution: true,
            skills: requirementSkills.map(name => ({ name, level: 5 })),
          }
          nextEmployees = [...employees, solution]
        }
        const currentBase = Array.isArray(data.baseTeamIds) ? data.baseTeamIds : []
        let nextBase = [...new Set(currentBase.filter(id => id !== solution.id && nextEmployees.some(employee => employee.id === id)))]
        if (nextBase.length >= 8) nextBase = nextBase.slice(0, 7)
        nextBase.push(solution.id)
        const nextSize = clamp(Math.max(Number(plan.size) || 4, nextBase.length, (result.team || []).length + 1), 2, 8)
        const nextPlan = { ...plan, size: nextSize }
        const nextTraining = { ...(data.training || {}), [solution.id]: requirementSkills }
        const nextGoal = {
          ...(data.trainingGoals || {}),
          [solution.id]: { skill: requirementSkills[0], target: 5, weeks: 4, source: 'digital' },
        }
        setPlan(nextPlan)
        skipResultResetRef.current = true
        setData(previous => ({
          ...previous,
          employees: nextEmployees,
          baseTeamIds: nextBase,
          training: { ...(previous.training || {}), ...nextTraining },
          trainingGoals: { ...(previous.trainingGoals || {}), ...nextGoal },
        }))
        const computed = runMatching(nextEmployees, nextPlan, nextBase, resolvedStage)
        if (computed) {
          setResult(computed)
          setExpanded(0)
          applyTrainingGoals(computed)
          setData(previous => ({
            ...previous,
            training: { ...(previous.training || {}), ...nextTraining },
            trainingGoals: { ...(previous.trainingGoals || {}), ...nextGoal },
          }))
          setNote(t('improve.solved', { name: solution.name }))
        }
      }

      const applyTrainingGoals = computed => {
        const top = computed && computed.results && computed.results[0]
        if (!top) return
        const goals = buildMatchTrainingGoals(top, employees, locale)
        setData(previous => {
          const training = { ...(previous.training || {}) }
          for (const [id, goal] of Object.entries(goals)) {
            if (!Array.isArray(training[id]) || !training[id].length) training[id] = [goal.skill]
          }
          return { ...previous, training, trainingGoals: goals }
        })
      }

      const run = (record) => {
        const requirements = requirementList(plan)
        if (!requirements.length) {
          setNote(t('match.reqEmpty'))
          return
        }
        const computed = runMatching(employees, plan, data.baseTeamIds || [], resolvedStage)
        if (!computed) {
          setNote(t('match.noCombo'))
          return
        }
        setResult(computed)
        setExpanded(0)
        applyTrainingGoals(computed)
        if (record) {
          const top = computed.results[0]
          const entry = {
            ts: Date.now(),
            name: plan.name || t('match.untitled'),
            size: computed.size,
            score: top ? top.score : 0,
            memberNames: top ? top.team.map(employee => employee.name) : [],
            plan: { ...plan, stage: resolvedStage, skills: plan.skills.map(skill => ({ ...skill })) },
          }
          setData(previous => ({ ...previous, history: [entry, ...previous.history].slice(0, 5) }))
        }
      }

      const stageSyncRef = useRef('')
      useEffect(() => {
        if (stageSyncRef.current === projectTaskSignature) return
        stageSyncRef.current = projectTaskSignature
        if (!result || plan.stage !== 'auto' || !plan.skills.length) return
        const computed = runMatching(employees, plan, data.baseTeamIds || [], resolvedStage)
        if (!computed) return
        setResult(computed)
        setExpanded(0)
        applyTrainingGoals(computed)
        setNote(t('match.stageSynced', { stage: stageLabel(resolvedStage) }))
      }, [projectTaskSignature])

      useEffect(() => {
        const layer = ambientRef.current
        if (!layer) return
        const root = layer.parentElement
        const grid = layer.querySelector('.ot-ambient-grid')
        const cursor = layer.querySelector('.ot-ambient-cursor')
        if (!root || !grid || !cursor) return
        const finePointer = typeof window.matchMedia === 'function'
          ? window.matchMedia('(hover:hover) and (pointer:fine)').matches
          : false
        const reduced = typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-reduced-motion:reduce)').matches
          : false
        if (!finePointer || reduced) {
          layer.style.display = 'none'
          return
        }
        const STEP = 24
        const RADIUS = 84
        let points = []
        let timers = new Map()
        let lastLight = 0
        let lastX = 0
        let lastY = 0
        const build = () => {
          const width = root.clientWidth
          const height = root.clientHeight
          grid.replaceChildren()
          points = []
          const fragment = document.createDocumentFragment()
          const cols = Math.ceil(width / STEP) + 1
          const rows = Math.ceil(height / STEP) + 1
          for (let row = 0; row < rows; row += 1) {
            for (let col = 0; col < cols; col += 1) {
              const x = col * STEP + (Math.random() - 0.5) * STEP * 0.92
              const y = row * STEP + (Math.random() - 0.5) * STEP * 0.92
              if (x < 0 || y < 0 || x > width || y > height) continue
              if (Math.random() < 0.14) continue
              const point = document.createElement('i')
              point.className = 'ot-ambient-point'
              point.style.left = x.toFixed(1) + 'px'
              point.style.top = y.toFixed(1) + 'px'
              fragment.appendChild(point)
              points.push({ x, y, el: point })
            }
          }
          grid.appendChild(fragment)
        }
        const clearAll = () => {
          for (const timer of timers.values()) window.clearTimeout(timer)
          timers.clear()
          for (const point of points) point.el.classList.remove('on', 'soft')
        }
        const activate = (point, soft, delay) => {
          const element = point.el
          window.clearTimeout(timers.get(point))
          const show = () => {
            element.classList.remove('on', 'soft')
            void element.offsetWidth
            element.classList.add(soft ? 'soft' : 'on')
            window.clearTimeout(timers.get(point))
            timers.set(point, window.setTimeout(() => {
              element.classList.remove('on', 'soft')
              timers.delete(point)
            }, 620))
          }
          if (delay > 0) {
            timers.set(point, window.setTimeout(show, delay))
          } else {
            show()
          }
        }
        const light = () => {
          const rect = root.getBoundingClientRect()
          const x = lastX - rect.left
          const y = lastY - rect.top
          if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
            layer.classList.remove('is-on')
            return
          }
          layer.classList.add('is-on')
          cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`
          const hits = []
          for (const point of points) {
            const dx = point.x - x
            const dy = point.y - y
            const distance = Math.sqrt(dx * dx + dy * dy)
            if (distance < RADIUS) hits.push({ point, distance })
          }
          hits.sort((a, b) => a.distance - b.distance)
          const total = Math.min(hits.length, 30)
          for (let index = 0; index < total; index += 1) {
            const hit = hits[index]
            activate(hit.point, index > 6, Math.min(170, hit.distance * 1.05))
          }
        }
        const onMove = event => {
          lastX = event.clientX
          lastY = event.clientY
          layer.classList.add('is-on')
          const rect = root.getBoundingClientRect()
          cursor.style.transform = `translate3d(${event.clientX - rect.left}px, ${event.clientY - rect.top}px, 0)`
          const now = performance.now()
          if (now - lastLight < 18) return
          lastLight = now
          light()
        }
        const onLeave = () => {
          layer.classList.remove('is-on')
          clearAll()
        }
        const onDown = event => {
          const rect = root.getBoundingClientRect()
          const node = document.createElement('span')
          node.className = 'ot-ambient-ripple'
          node.style.left = `${event.clientX - rect.left}px`
          node.style.top = `${event.clientY - rect.top}px`
          layer.appendChild(node)
          window.setTimeout(() => node.remove(), 760)
        }
        build()
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { clearAll(); build() }) : null
        if (observer) observer.observe(root)
        root.addEventListener('pointermove', onMove, { passive: true })
        root.addEventListener('pointerdown', onDown, { passive: true })
        root.addEventListener('pointerleave', onLeave)
        return () => {
          root.removeEventListener('pointermove', onMove)
          root.removeEventListener('pointerdown', onDown)
          root.removeEventListener('pointerleave', onLeave)
          if (observer) observer.disconnect()
          clearAll()
        }
      }, [])

      const updatePlan = patch => setPlan(previous => ({ ...previous, ...patch }))

      const openDemandEditor = () => {
        setDemandModalOpen(true)
        setDemandName(plan.name || '')
        setDemandGoal(plan.goal || '')
        setDemandSize(String(plan.size || 4))
        setDemandSkills((plan.skills || []).map(skill => ({ name: skill.name, min: skill.min, weight: skill.weight })))
        setDemandError(null)
      }

      const updateDemandSkill = (index, patch) => {
        setDemandSkills(previous => previous.map((skill, position) => position === index ? { ...skill, ...patch } : skill))
      }

      const addDemandSkill = () => {
        setDemandSkills(previous => [...previous, { name: '', min: 3, weight: 2 }])
      }

      const removeDemandSkill = index => {
        setDemandSkills(previous => previous.filter((skill, position) => position !== index))
      }

      const saveDemand = sync => {
        const skills = demandSkills
          .map(skill => ({ name: String(skill.name || '').trim(), min: clamp(Number(skill.min) || 3, 1, 5), weight: clamp(Number(skill.weight) || 2, 1, 3) }))
          .filter(skill => skill.name)
        if (!skills.length) {
          setDemandError(t('demand.empty'))
          return
        }
        const normalized = skills.map(skill => normalizeFeatureName(skill.name))
        if (new Set(normalized).size !== normalized.length) {
          setDemandError(t('demand.duplicate'))
          return
        }
        setPlan(previous => ({
          ...previous,
          name: demandName.trim(),
          goal: demandGoal.trim(),
          size: clamp(Number(demandSize) || previous.size || 4, 2, 8),
          skills,
        }))
        if (sync) {
          setData(previous => {
            const pool = [...(previous.requirementPool || [])]
            for (const skill of skills) {
              const key = normalizeFeatureName(skill.name)
              const index = pool.findIndex(item => normalizeFeatureName(item.name) === key)
              if (index === -1) {
                pool.push({
                  id: 'req-' + Date.now().toString(36) + '-' + pool.length,
                  name: skill.name,
                  min: skill.min,
                  weight: skill.weight,
                  note: '',
                  createdAt: new Date().toISOString(),
                })
              } else {
                pool[index] = { ...pool[index], name: skill.name, min: skill.min, weight: skill.weight }
              }
            }
            return { ...previous, requirementPool: pool.slice(0, 100) }
          })
        }
        setDemandModalOpen(false)
        setNote(t(sync ? 'demand.synced' : 'demand.saved'))
      }

      const updateSkill = (index, patch) => setPlan(previous => ({
        ...previous,
        skills: previous.skills.map((skill, position) => position === index ? { ...skill, ...patch } : skill),
      }))

      const addSkill = () => {
        const used = new Set(plan.skills.map(skill => skill.name))
        const next = planSkillNames.find(name => !used.has(name))
        if (!next) return
        setPlan(previous => ({ ...previous, skills: [...previous.skills, { name: next, min: 3, weight: 2 }] }))
      }

      const removeSkill = index => setPlan(previous => ({
        ...previous,
        skills: previous.skills.filter((skill, position) => position !== index),
      }))

      const openImport = () => {
        setImportOpen(true)
        setImportNote(null)
        setImportFileName('')
        setTab('talent')
      }

      const loadImportFile = async file => {
        if (!file) return
        setImportBusy(true)
        setImportNote(null)
        setImportFileName(file.name)
        try {
          const lower = String(file.name || '').toLowerCase()
          const parsed = lower.endsWith('.xlsx')
            ? await parseXlsx(await file.arrayBuffer())
            : parseEmployeeFile(file.name, await file.text())
          if (!parsed.length) throw new Error(t('import.bad'))
          setImportText(toCsv(parsed))
          setImportNote({ tone: 'good', text: t('import.fileLoaded', { name: file.name, n: parsed.length }) })
        } catch (error) {
          setImportNote({
            tone: 'bad',
            text: t('import.fileFailed', { error: error && error.message ? error.message : 'unknown' }),
          })
        } finally {
          setImportBusy(false)
        }
      }

      const handleFilePick = event => {
        const file = event.target.files && event.target.files[0]
        if (file) void loadImportFile(file)
        event.target.value = ''
      }

      const handleImportDrop = event => {
        event.preventDefault()
        const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]
        if (file) void loadImportFile(file)
      }

      const openCreateEmployee = () => {
        setEmployeeModalOpen(true)
        setEmployeeEditId('')
        setNewEmployeeName('')
        setNewEmployeeRole('')
        setNewEmployeeDept('')
        setNewEmployeeTeam('')
        setNewEmployeeLevel('P5')
        setNewEmployeeAvailable('80')
        setNewEmployeeCity('')
        setNewEmployeeFocus('')
        setNewEmployeeSkills('')
        setEmployeeModalError(null)
      }

      const openEditEmployee = employee => {
        if (!employee) return
        setEmployeeModalOpen(true)
        setEmployeeEditId(employee.id)
        setNewEmployeeName(employee.name || '')
        setNewEmployeeRole(employee.role || '')
        setNewEmployeeDept(employee.dept || '')
        setNewEmployeeTeam(employee.team || '')
        setNewEmployeeLevel(employee.level || 'P5')
        setNewEmployeeAvailable(String(employee.available ?? 80))
        setNewEmployeeCity(employee.city || '')
        setNewEmployeeFocus(employee.focus || '')
        setNewEmployeeSkills((employee.skills || []).map(skill => skill.name + ':' + skill.level).join('|'))
        setEmployeeModalError(null)
      }

      const createEmployee = () => {
        const name = newEmployeeName.trim()
        if (!name) {
          setEmployeeModalError(t('employee.nameRequired'))
          return
        }
        const existing = employeeEditId ? employees.find(employee => employee.id === employeeEditId) : null
        if (employees.some(employee => employee.id !== (existing ? existing.id : '') && employee.name.trim().toLowerCase() === name.toLowerCase())) {
          setEmployeeModalError(t('employee.duplicate'))
          return
        }
        let id = existing ? existing.id : 'e' + Date.now().toString(36)
        if (!existing) while (employees.some(employee => employee.id === id)) id += 'x'
        const employee = {
          id,
          name,
          role: newEmployeeRole.trim() || t('employee.defaultRole'),
          dept: newEmployeeDept.trim() || t('employee.defaultDept'),
          team: newEmployeeTeam.trim() || t('employee.defaultTeam'),
          level: newEmployeeLevel,
          available: 100,
          city: newEmployeeCity.trim(),
          joined: existing ? existing.joined : new Date().toISOString().slice(0, 10),
          focus: newEmployeeFocus.trim(),
          updated: currentMonth(),
          lead: existing ? existing.lead : false,
          skills: parseSkillCell(newEmployeeSkills),
        }
        setData(previous => ({
          ...previous,
          employees: existing
            ? previous.employees.map(item => item.id === existing.id ? employee : item)
            : [...previous.employees, employee],
        }))
        setEmployeeModalOpen(false)
        setSelectedId(id)
        setNote(t(existing ? 'employee.updated' : 'employee.created', { name }))
      }

      const deleteEmployee = id => {
        const employee = employees.find(item => item.id === id)
        if (!employee) return
        setData(previous => ({
          ...previous,
          employees: previous.employees.filter(item => item.id !== id),
          training: Object.fromEntries(Object.entries(previous.training || {}).filter(([key]) => key !== id)),
          trainingGoals: Object.fromEntries(Object.entries(previous.trainingGoals || {}).filter(([key]) => key !== id)),
          projects: (previous.projects || []).map(project => ({
            ...project,
            memberIds: (project.memberIds || []).filter(memberId => memberId !== id),
            tasks: (project.tasks || []).map(task => task.assigneeId === id ? { ...task, assigneeId: '' } : task),
          })),
        }))
        setDeleteConfirmId(null)
        setSelectedId(null)
        setNote(t('employee.deleted', { name: employee.name }))
      }

      const doImport = () => {
        if (importBusy) return
        const parsed = parseCsv(importText)
        if (!parsed.length) {
          setImportNote({ tone: 'bad', text: t('import.bad') })
          return
        }
        const merged = employees.slice()
        for (const employee of parsed) {
          const index = merged.findIndex(existing => existing.name === employee.name)
          if (index === -1) merged.push({ ...employee, id: 'e' + Date.now().toString(36) + merged.length })
          else merged[index] = { ...employee, id: merged[index].id }
        }
        setData(previous => ({ ...previous, employees: merged }))
        setImportText('')
        setImportFileName('')
        setImportNote({ tone: 'good', text: t('import.done', { n: parsed.length }) })
        setNote(t('import.done', { n: parsed.length }))
      }

      const doExport = () => {
        try {
          const csv = toCsv(employees)
          const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = 'org-talent-' + new Date().toISOString().slice(0, 10) + '.csv'
          document.body.appendChild(link)
          link.click()
          link.remove()
          window.setTimeout(() => URL.revokeObjectURL(url), 2000)
          setNote(t('import.exported'))
        } catch (error) {
          setNote(t('import.exportFailed'))
        }
      }

      const doReset = () => {
        setData(previous => ({ ...previous, employees: seedEmployees(), history: [], training: {}, trainingGoals: {}, projects: [], requirementPool: seedRequirementPool(), memos: {}, baseTeamIds: [] }))
        setResetAsk(false)
        setImportNote(null)
        setImportFileName('')
        setImportOpen(false)
        setSelectedId(null)
        setNote(t('import.resetDone'))
      }

      const loadHistory = entry => {
        const next = normalizePlan(entry.plan)
        setPlan(next)
        const nextStage = next.stage === 'auto' ? detectedStage : next.stage
        const computed = runMatching(employees, next, data.baseTeamIds || [], nextStage)
        setResult(computed)
        setExpanded(0)
        applyTrainingGoals(computed)
      }

      const trainingFor = employee => {
        if (!employee) return []
        const defaultSkill = defaultTrainingSkill(employee)
        return Array.isArray(training[employee.id])
          ? training[employee.id]
          : (defaultSkill ? [defaultSkill] : [])
      }
      const defaultTraining = selected ? defaultTrainingSkill(selected) : ''
      const trainingSkills = trainingFor(selected)
      const trainingGoal = selected ? trainingGoals[selected.id] || null : null

      const setTrainingSkills = next => {
        if (!selected) return
        setData(previous => ({
          ...previous,
          training: { ...(previous.training || {}), [selected.id]: next },
        }))
      }

      const addTrainingSkills = names => {
        const merged = [...trainingSkills]
        for (const rawName of names) {
          const name = String(rawName || '').trim()
          if (name && !merged.includes(name)) merged.push(name)
        }
        setTrainingSkills(merged)
      }

      const removeTrainingSkill = name => {
        setTrainingSkills(trainingSkills.filter(item => item !== name))
      }

      const useVertical = () => {
        const strongest = selected
          ? selected.skills.find(skill => skill.name === defaultTrainingSkill(selected)) || strongestSkill(selected)
          : null
        if (!strongest) {
          setTrainingNote(t('train.noBase'))
          return
        }
        setTrainingSkills([strongest.name])
        setTrainingNote(null)
      }

      const openPlan = (member, skill) => {
        if (!member) return
        if (skill) {
          setData(previous => ({
            ...previous,
            training: { ...(previous.training || {}), [member.id]: [skill] },
          }))
        }
        setSelectedId(member.id)
        setTab('talent')
      }

      const loadSkillCatalog = async () => {
        if (skillCatalog) return skillCatalog
        setSkillCatalogStatus('loading')
        setSkillCatalogError('')
        try {
          const entries = await fetchSkillCenterCatalog()
          setSkillCatalog(entries)
          setSkillCatalogStatus('ready')
          return entries
        } catch (error) {
          setSkillCatalogStatus('error')
          setSkillCatalogError(error && error.message ? error.message : 'unavailable')
          return []
        }
      }

      const openSkillCenter = () => {
        setSkillCenterOpen(true)
        setSkillPicked(trainingSkills.slice())
        if (!skillCatalog) void loadSkillCatalog()
        window.setTimeout(() => {
          if (skillCenterRef.current && typeof skillCenterRef.current.scrollIntoView === 'function') {
            skillCenterRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
          }
        }, 40)
      }

      const toggleSkillPick = name => {
        setSkillPicked(previous => previous.includes(name)
          ? previous.filter(item => item !== name)
          : [...previous, name])
      }

      const addPickedSkills = () => {
        addTrainingSkills(skillPicked)
        setSkillPicked([])
        setSkillCenterOpen(false)
      }

      const addManualSkill = () => {
        const name = manualSkill.trim()
        if (!name) return
        addTrainingSkills([name])
        setManualSkill('')
      }

      const randomTraining = async () => {
        let entries = skillCatalog
        if (!entries || !entries.length) entries = await loadSkillCatalog()
        const source = entries.length ? entries.map(entry => entry.name) : trainingSkills
        if (!source.length) {
          setTrainingNote(t('train.randomEmpty'))
          return
        }
        const shuffled = source.slice()
        for (let index = shuffled.length - 1; index > 0; index -= 1) {
          const target = Math.floor(Math.random() * (index + 1))
          const swap = shuffled[index]
          shuffled[index] = shuffled[target]
          shuffled[target] = swap
        }
        const count = Math.min(shuffled.length, 1 + Math.floor(Math.random() * 3))
        setTrainingSkills(shuffled.slice(0, count))
        setTrainingNote(t('train.randomDone', { n: count }))
      }

      const runSkillSearch = async rawQuery => {
        const needle = String(rawQuery || '').trim()
        if (!needle) {
          setSkillSearchStatus('idle')
          setSkillSearchCenter([])
          setSkillSearchGithub([])
          setSkillSearchError('')
          return
        }
        const seq = ++skillSearchSeq.current
        setSkillSearchStatus('loading')
        setSkillSearchError('')
        setSkillSearchNote(null)
        setSkillSearchCenter([])
        setSkillSearchGithub([])
        const lower = needle.toLowerCase()
        let center = []
        try {
          let entries = skillCatalog
          if (!entries || !entries.length) entries = await loadSkillCatalog()
          center = entries.filter(entry => [entry.name, entry.description, entry.group].join(' ').toLowerCase().includes(lower))
        } catch (error) {
          center = []
        }
        if (seq !== skillSearchSeq.current) return
        setSkillSearchCenter(center)
        let github = []
        let githubError = ''
        try {
          github = await searchGitHubRepositories(needle)
        } catch (error) {
          githubError = error && error.message ? error.message : 'GitHub'
        }
        if (seq !== skillSearchSeq.current) return
        setSkillSearchGithub(github)
        setSkillSearchError(githubError)
        setSkillSearchStatus('ready')
      }

      const openSkillSearch = (employee, skill) => {
        const target = typeof employee === 'string'
          ? employees.find(item => item.id === employee)
          : employee
        if (!target) return
        const query = String(skill || '').trim()
        setSkillSearchTargetId(target.id)
        setSkillSearchOpen(true)
        setSkillSearchQuery(query)
        setSkillSearchNote(null)
        setSkillSearchError('')
        if (query) void runSkillSearch(query)
        else {
          setSkillSearchStatus('idle')
          setSkillSearchCenter([])
          setSkillSearchGithub([])
        }
      }

      const closeSkillSearch = () => {
        skillSearchSeq.current += 1
        setSkillSearchOpen(false)
        setSkillSearchStatus('idle')
        setSkillSearchCenter([])
        setSkillSearchGithub([])
        setSkillSearchError('')
        setSkillSearchNote(null)
      }

      useEffect(() => {
        setDigitalKnowledgeOpen(false)
      }, [selectedId])

      useEffect(() => {
        if (!skillSearchOpen) return undefined
        const timer = window.setTimeout(() => {
          if (skillSearchInputRef.current) skillSearchInputRef.current.focus()
        }, 30)
        const onKeyDown = event => {
          if (event.key === 'Escape') setSkillSearchOpen(false)
        }
        window.addEventListener('keydown', onKeyDown)
        return () => {
          window.clearTimeout(timer)
          window.removeEventListener('keydown', onKeyDown)
        }
      }, [skillSearchOpen])

      const addSearchToTraining = name => {
        const target = employees.find(employee => employee.id === skillSearchTargetId)
        if (!target) return
        const clean = String(name || '').trim()
        if (!clean) return
        const current = trainingFor(target)
        if (current.includes(clean)) {
          setSkillSearchNote(t('search.alreadyTraining', { skill: clean }))
          return
        }
        setData(previous => ({
          ...previous,
          training: { ...(previous.training || {}), [target.id]: [...current, clean] },
        }))
        setSkillSearchNote(t('search.trainingAdded', { skill: clean, name: target.name }))
      }

      const addSearchToEmployee = name => {
        const target = employees.find(employee => employee.id === skillSearchTargetId)
        if (!target) return
        const clean = String(name || '').trim().slice(0, 80)
        if (!clean) return
        if (employeeLevel(target, clean) > 0) {
          setSkillSearchNote(t('search.alreadySkill', { skill: clean }))
          return
        }
        setData(previous => ({
          ...previous,
          employees: previous.employees.map(employee => employee.id === target.id
            ? {
              ...employee,
              updated: new Date().toISOString().slice(0, 7),
              skills: [...employee.skills, { name: clean, level: 1 }],
            }
            : employee),
        }))
        setSkillSearchNote(t('search.skillAdded', { skill: clean, name: target.name }))
      }

      const trainingStatus = (() => {
        if (!selected) return null
        const strongest = selected.skills.find(skill => skill.name === defaultTrainingSkill(selected)) || strongestSkill(selected)
        if (!trainingSkills.length) {
          return { tone: 'empty', key: 'empty', title: t('train.empty'), hint: t('train.emptyHint'), strongest }
        }
        if (trainingSkills.length > 1) {
          return { tone: 'warn', key: 'multi', title: t('train.warnMulti'), hint: t('train.warnMultiHint', { n: trainingSkills.length }), strongest }
        }
        if (trainingGoal && trainingSkills[0] === trainingGoal.skill && employeeLevel(selected, trainingSkills[0]) >= 5) {
          return {
            tone: 'ok', key: 'max', title: t('digital.maxTitle'), hint: t('digital.maxHint'),
            strongest, skill: trainingSkills[0], level: 5, target: 5, weeks: 0,
            topics: skillTopics(trainingSkills[0], locale), mentor: null,
          }
        }
        if (trainingGoal && trainingSkills[0] === trainingGoal.skill) {
          const skill = trainingSkills[0]
          const level = employeeLevel(selected, skill)
          const target = Math.min(5, Math.max(level + 1, Number(trainingGoal.target) || level + 1))
          const weeks = clamp(Number(trainingGoal.weeks) || (level >= 4 ? 5 : 4), 1, 12)
          return {
            tone: 'ok',
            key: 'goal',
            title: t('train.goal.planTitle'),
            hint: t('train.goal.planHint', { skill, from: level, to: target, n: weeks }),
            strongest,
            skill,
            level,
            target,
            weeks,
            topics: skillTopics(skill, locale),
            mentor: null,
          }
        }
        const skill = trainingSkills[0]
        const level = employeeLevel(selected, skill)
        if (level === 0) {
          return { tone: 'warn', key: 'new', title: t('train.warnNew'), hint: t('train.warnNewHint', { skill }), strongest, skill, level }
        }
        if (level < 2) {
          return { tone: 'warn', key: 'foundation', title: t('train.warnFoundation'), hint: t('train.warnFoundationHint', { skill, level }), strongest, skill, level }
        }
        if (level >= 5) {
          return { tone: 'ok', key: 'max', title: t('train.max'), hint: t('train.maxHint', { skill }), strongest, skill, level, target: 5, weeks: 0, topics: skillTopics(skill, locale), mentor: null }
        }
        const target = Math.min(5, level + 1)
        const weeks = level >= 4 ? 5 : 4
        return {
          tone: 'ok',
          key: 'vertical',
          title: t('train.vertical'),
          hint: t('train.verticalHint', { skill, from: level, to: target, n: weeks }),
          strongest,
          skill,
          level,
          target,
          weeks,
          topics: skillTopics(skill, locale),
          mentor: null,
        }
      })()

      const skillSearchTarget = skillSearchTargetId
        ? employees.find(employee => employee.id === skillSearchTargetId) || null
        : null
      const skillSearchTargetTraining = skillSearchTarget ? trainingFor(skillSearchTarget) : []
      const topResult = result && result.results && result.results.length ? result.results[0] : null
      const activeProjectPlan = result && result.plan ? result.plan : plan
      const projectKey = topResult ? projectKeyFor(activeProjectPlan, topResult.team) : ''
      const savedProject = projectKey ? projects.find(project => project.id === projectKey) || null : null
      const defaultProjectName = t('project.defaultName', {
        goal: (activeProjectPlan.name || activeProjectPlan.goal || t('project.untitled')).slice(0, 32),
      })
      const projectNameValue = projectName.trim() || (savedProject && savedProject.name) || defaultProjectName
      const projectMembers = topResult
        ? topResult.team.map(member => {
          const covers = requirementList(activeProjectPlan)
            .filter(requirement => employeeLevel(member, requirement.name) >= requirement.min)
            .map(requirement => requirement.name)
          return { member, covers }
        })
        : []
      const projectStatus = savedProject
        ? (!savedProject.startedAt ? 'notStarted' : savedProject.feedback.length ? 'reviewed' : 'active')
        : 'pending'

      const saveProject = withFeedback => {
        if (!topResult) return
        const name = projectName.trim() || (savedProject && savedProject.name) || defaultProjectName
        let feedback = null
        if (withFeedback) {
          const parsed = parseFeedbackPaste(projectPaste)
          if (!projectPaste.trim() || !parsed.total) {
            setProjectNote(t('project.emptyFeedback'))
            return
          }
          feedback = {
            id: 'fb-' + Date.now().toString(36),
            at: new Date().toISOString(),
            outcome: parsed.outcome,
            blockers: parsed.blockers,
            difficulties: parsed.difficulties,
            changes: parsed.changes,
            issues: parsed.blockers,
            adjustment: parsed.changes,
          }
        }
        const now = new Date().toISOString()
        const snapshotRequirements = (activeProjectPlan.skills || []).map(skill => ({ name: skill.name, min: skill.min }))
        const defaultAcceptor = (activeProjectPlan.workflow || 'standard') === 'fast' ? null : chooseAcceptor(topResult.team.map(member => member.id))
        setData(previous => {
          const currentProjects = Array.isArray(previous.projects) ? previous.projects : []
          const existing = currentProjects.find(project => project.id === projectKey)
          const next = existing
            ? {
              ...existing,
              name,
              goal: activeProjectPlan.goal || activeProjectPlan.name || existing.goal,
              workflow: existing.startedAt ? (existing.workflow || 'standard') : (activeProjectPlan.workflow || existing.workflow || 'standard'),
              memberIds: topResult.team.map(member => member.id),
              acceptorId: existing.acceptorId && employees.some(employee => employee.id === existing.acceptorId)
                ? existing.acceptorId
                : (defaultAcceptor ? defaultAcceptor.id : ''),
              updatedAt: now,
              requirements: Array.isArray(existing.requirements) && existing.requirements.length ? existing.requirements : snapshotRequirements,
              feedback: feedback ? [...existing.feedback, feedback] : existing.feedback,
            }
            : {
              id: projectKey,
              name,
              goal: activeProjectPlan.goal || activeProjectPlan.name || '',
              workflow: activeProjectPlan.workflow || 'standard',
              memberIds: topResult.team.map(member => member.id),
              acceptorId: defaultAcceptor ? defaultAcceptor.id : '',
              createdAt: now,
              updatedAt: now,
              startedAt: '',
              dueAt: '',
              requirements: snapshotRequirements,
              tasks: [],
              feedback: feedback ? [feedback] : [],
            }
          return { ...previous, projects: [next, ...currentProjects.filter(project => project.id !== projectKey)].slice(0, 20) }
        })
        setProjectNote(withFeedback ? t('project.feedbackSaved') : t('project.created'))
        if (withFeedback) {
          setProjectPaste('')
          setProjectFormOpen(false)
        }
      }

      useEffect(() => {
        setProjectFormOpen(false)
        setProjectName('')
        setProjectPaste('')
        setProjectNote(null)
      }, [projectKey])

      const chooseAcceptor = memberIds => {
        const excluded = new Set(memberIds || [])
        const candidates = employees.filter(employee => !excluded.has(employee.id))
        const product = candidates.find(employee => /产品|验收|QA|质量|测试/i.test(employee.role + ' ' + employee.dept + ' ' + employee.team))
        return product || candidates[0] || employees[0] || null
      }

      const projectRequirements = project => {
        const seen = new Set()
        return (Array.isArray(project.requirements) && project.requirements.length
          ? project.requirements
          : (plan.skills || []).map(skill => ({ name: skill.name, min: skill.min }))
        ).filter(requirement => {
          const key = normalizeFeatureName(requirement && requirement.name)
          if (!key || seen.has(key)) return false
          seen.add(key)
          return true
        }).slice(0, 5)
      }

      const buildWorkspaceTasks = project => {
        const members = (project.memberIds || [])
          .map(id => employees.find(employee => employee.id === id))
          .filter(Boolean)
        const requirements = projectRequirements(project)
        const lead = members.slice().sort((a, b) =>
          employeeLevel(b, '项目管理') - employeeLevel(a, '项目管理')
          || employeeLevel(b, '需求分析') - employeeLevel(a, '需求分析')
          || b.available - a.available)[0] || members[0] || null
        const bestFor = skill => members.slice().sort((a, b) =>
          employeeLevel(b, skill) - employeeLevel(a, skill)
          || b.available - a.available)[0] || lead
        const now = new Date().toISOString()
        const stamp = Date.now().toString(36)
        const tasks = []
        if ((project.workflow || 'standard') === 'fast') {
          const designSkills = ['文创设计', '视觉设计', '设计系统', '原型']
          const supplySkills = ['供应链对接', '工厂打样', '商品企划']
          const bestOf = skills => members.slice().sort((a, b) =>
            Math.max(...skills.map(name => employeeLevel(b, name))) - Math.max(...skills.map(name => employeeLevel(a, name)))
            || b.available - a.available)[0] || lead
          const designLead = bestOf(designSkills)
          const supplyLead = bestOf(supplySkills)
          tasks.push({
            id: 'task-' + stamp + '-fast-0',
            title: t('workspace.task.fastBrief'),
            kind: 'kickoff',
            assigneeId: lead ? lead.id : '',
            assigneeName: lead ? lead.name : '',
            status: 'doing',
            createdAt: now,
          })
          tasks.push({
            id: 'task-' + stamp + '-fast-1',
            title: t('workspace.task.fastDesign'),
            kind: 'delivery',
            assigneeId: designLead ? designLead.id : '',
            assigneeName: designLead ? designLead.name : '',
            status: 'todo',
            createdAt: now,
          })
          tasks.push({
            id: 'task-' + stamp + '-fast-2',
            title: t('workspace.task.fastFactory'),
            kind: 'delivery',
            assigneeId: supplyLead ? supplyLead.id : '',
            assigneeName: supplyLead ? supplyLead.name : '',
            status: 'todo',
            createdAt: now,
          })
          tasks.push({
            id: 'task-' + stamp + '-fast-3',
            title: t('workspace.task.fastDeliver'),
            kind: 'acceptance',
            assigneeId: lead ? lead.id : (supplyLead ? supplyLead.id : ''),
            assigneeName: lead ? lead.name : (supplyLead ? supplyLead.name : ''),
            status: 'todo',
            createdAt: now,
          })
          return tasks
        }
        tasks.push({
          id: 'task-' + stamp + '-0',
          title: t('workspace.task.kickoff'),
          kind: 'kickoff',
          assigneeId: lead ? lead.id : '',
          assigneeName: lead ? lead.name : '',
          status: 'doing',
          createdAt: now,
        })
        requirements.forEach((requirement, index) => {
          const assignee = bestFor(requirement.name)
          tasks.push({
            id: 'task-' + stamp + '-' + (index + 1),
            title: t('workspace.task.deliver', { skill: requirement.name, min: requirement.min }),
            kind: 'delivery',
            assigneeId: assignee ? assignee.id : '',
            assigneeName: assignee ? assignee.name : '',
            status: 'todo',
            createdAt: now,
          })
        })
        const acceptor = employees.find(employee => employee.id === project.acceptorId) || chooseAcceptor(project.memberIds)
        if (acceptor) {
          tasks.push({
            id: 'task-' + stamp + '-acceptance',
            title: t('workspace.task.acceptance'),
            kind: 'acceptance',
            assigneeId: acceptor.id,
            assigneeName: acceptor.name,
            status: 'todo',
            createdAt: now,
          })
        }
        tasks.push({
          id: 'task-' + stamp + '-' + (requirements.length + 1),
          title: t('workspace.task.review'),
          kind: 'review',
          assigneeId: lead ? lead.id : '',
          assigneeName: lead ? lead.name : '',
          status: 'todo',
          createdAt: now,
        })
        return tasks
      }

      const startProject = project => {
        if (!project) return
        if (project.startedAt && Array.isArray(project.tasks) && project.tasks.length) {
          setTab('workspace')
          setNote(t('workspace.already'))
          return
        }
        const tasks = buildWorkspaceTasks(project)
        const acceptor = (project.workflow || 'standard') === 'fast'
          ? null
          : (employees.find(employee => employee.id === project.acceptorId) || chooseAcceptor(project.memberIds))
        const now = new Date().toISOString()
        const requirementCount = projectRequirements(project).length
        const durationDays = (project.workflow || 'standard') === 'fast'
          ? Math.max(5, 3 + requirementCount)
          : Math.max(7, 7 + requirementCount * 4)
        const dueAt = new Date(Date.now() + durationDays * 86400000).toISOString()
        setData(previous => ({
          ...previous,
          projects: (Array.isArray(previous.projects) ? previous.projects : []).map(item =>
            item.id === project.id
              ? { ...item, startedAt: now, dueAt, updatedAt: now, tasks, acceptorId: acceptor ? acceptor.id : '' }
              : item),
        }))
        setTab('workspace')
        setNote(t('workspace.started', { name: project.name || t('project.untitled') }))
      }

      const openMemo = projectId => {
        const fallbackId = projectId || projectProgressId || (projects[0] && projects[0].id) || 'general'
        const memo = data.memos && data.memos[fallbackId]
        setMemoProjectId(fallbackId)
        setMemoText(memo ? memo.text : '')
        setMemoStatus(null)
        setMemoOpen(true)
      }

      const selectMemoProject = id => {
        const memo = data.memos && data.memos[id]
        setMemoProjectId(id)
        setMemoText(memo ? memo.text : '')
        setMemoStatus(null)
      }

      const saveMemo = () => {
        const key = memoProjectId || 'general'
        setData(previous => ({
          ...previous,
          memos: {
            ...(previous.memos || {}),
            [key]: { text: memoText.slice(0, 8000), updatedAt: new Date().toISOString() },
          },
        }))
        setMemoStatus(t('memo.saved'))
      }

      const openFeedbackForProject = (projectId, initialOutcome) => {
        const project = projects.find(item => item.id === projectId)
        if (!project) return
        setFeedbackTargetId(project.id)
        setFeedbackPaste(String(initialOutcome || '').slice(0, 8000))
        setFeedbackModalError(null)
        setMemoOpen(false)
      }

      const openFeedbackFromMemo = () => {
        if (!memoProject) {
          setMemoStatus(t('memo.selectProject'))
          return
        }
        setData(previous => ({
          ...previous,
          memos: {
            ...(previous.memos || {}),
            [memoProject.id]: { text: memoText.slice(0, 8000), updatedAt: new Date().toISOString() },
          },
        }))
        openFeedbackForProject(memoProject.id, memoText)
      }

      const saveDirectFeedback = () => {
        const project = feedbackTargetProject
        if (!project) return
        const parsed = parseFeedbackPaste(feedbackPaste)
        if (!feedbackPaste.trim() || !parsed.total) {
          setFeedbackModalError(t('project.emptyFeedback'))
          return
        }
        const now = new Date().toISOString()
        const entry = {
          id: 'fb-' + Date.now().toString(36),
          at: now,
          outcome: parsed.outcome,
          blockers: parsed.blockers,
          difficulties: parsed.difficulties,
          changes: parsed.changes,
          issues: parsed.blockers,
          adjustment: parsed.changes,
        }
        setData(previous => ({
          ...previous,
          projects: (previous.projects || []).map(item =>
            item.id === project.id
              ? { ...item, updatedAt: now, feedback: [...(item.feedback || []), entry] }
              : item),
        }))
        setFeedbackTargetId('')
        setFeedbackPaste('')
        setFeedbackModalError(null)
        setProjectProgressId(project.id)
        setTab('project')
        setNote(t('project.feedbackParsed', {
          outcomes: parsed.counts.outcome,
          alerts: parsed.counts.blockers + parsed.counts.difficulties + parsed.counts.changes,
        }))
      }


      const toggleTask = (projectId, taskId) => {
        const nextStatus = { todo: 'doing', doing: 'done', done: 'todo' }
        setData(previous => ({
          ...previous,
          projects: (Array.isArray(previous.projects) ? previous.projects : []).map(project =>
            project.id === projectId
              ? {
                ...project,
                updatedAt: new Date().toISOString(),
                tasks: (project.tasks || []).map(task =>
                  task.id === taskId ? { ...task, status: nextStatus[task.status] || 'todo' } : task),
              }
              : project),
        }))
      }

      const setPoolNotice = (text, tone) => {
        setPoolStatus(text)
        setPoolStatusTone(tone || 'good')
      }

      const addPoolRequirement = () => {
        const name = poolName.trim().slice(0, 80)
        if (!name) {
          setPoolNotice(t('pool.needName'), 'bad')
          return
        }
        if (requirementPool.some(item => item.name === name)) {
          setPoolNotice(t('pool.duplicate'), 'bad')
          return
        }
        const item = {
          id: 'req-' + Date.now().toString(36),
          name,
          min: clamp(Number(poolMin) || 3, 1, 5),
          weight: clamp(Number(poolWeight) || 2, 1, 3),
          note: poolNote.trim().slice(0, 800),
          createdAt: new Date().toISOString(),
        }
        setData(previous => ({
          ...previous,
          requirementPool: [...(previous.requirementPool || []), item],
        }))
        setPoolName('')
        setPoolNote('')
        setPoolNotice(t('pool.added', { name }))
      }

      const removePoolRequirement = id => {
        const item = requirementPool.find(requirement => requirement.id === id)
        setData(previous => ({
          ...previous,
          requirementPool: (previous.requirementPool || []).filter(requirement => requirement.id !== id),
        }))
        if (item) setPoolNotice(t('pool.removed', { name: item.name }))
      }

      const referencePoolToPlan = item => {
        const key = normalizeFeatureName(item.name)
        if (plan.skills.some(skill => normalizeFeatureName(skill.name) === key)) {
          setPoolNotice(t('pool.alreadyPlan', { name: item.name }), 'bad')
          return
        }
        setPlan(previous => ({
          ...previous,
          skills: [...previous.skills, { name: item.name, min: item.min, weight: item.weight }],
        }))
        setPoolNotice(t('pool.addedPlan', { name: item.name }))
      }

      const referencePoolToProject = (item, targetProject) => {
        const target = targetProject || selectedPoolProject
        if (!target) {
          setPoolNotice(t('pool.noProjects'), 'bad')
          return
        }
        const key = normalizeFeatureName(item.name)
        const existing = (target.requirements || []).some(requirement => normalizeFeatureName(requirement.name) === key) ||
          (target.tasks || []).some(task => normalizeFeatureName(task.title).includes(key))
        if (existing) {
          setPoolNotice(t('pool.duplicateDevelopment', { name: item.name, project: target.name }), 'bad')
          return
        }
        const now = new Date().toISOString()
        setData(previous => ({
          ...previous,
          projects: (previous.projects || []).map(project =>
            project.id === target.id
              ? {
                ...project,
                updatedAt: now,
                requirements: [...(project.requirements || []), { name: item.name, min: item.min, weight: item.weight }],
              }
              : project),
        }))
        setPoolNotice(t('pool.addedProject', { name: item.name, project: target.name }))
      }

      const catalogEntries = (skillCatalog || []).slice()
      for (const name of trainingSkills) {
        if (!catalogEntries.some(entry => entry.name === name)) {
          catalogEntries.push({ name, description: t('train.currentHint'), group: t('train.currentGroup') })
        }
      }
      const filteredCatalog = catalogEntries.filter(entry => {
        const needle = skillQuery.trim().toLowerCase()
        if (!needle) return true
        return [entry.name, entry.description, entry.group].join(' ').toLowerCase().includes(needle)
      })
      const catalogGroups = []
      for (const entry of filteredCatalog) {
        const title = entry.group || t('train.otherGroup')
        let group = catalogGroups.find(item => item.title === title)
        if (!group) {
          group = { title, skills: [] }
          catalogGroups.push(group)
        }
        group.skills.push(entry)
      }

      /* ---------------------------------------------------------- workbench */

      const renderCard = employee => h('button', {
        key: employee.id,
        type: 'button',
        className: 'ot-card',
        style: { '--ot-dept': deptColor(employee.dept) },
        'data-on': employee.id === selectedId ? '' : undefined,
        'aria-expanded': employee.id === selectedId,
        'aria-controls': employee.id === selectedId ? 'ot-employee-detail' : undefined,
        onClick: () => setSelectedId(employee.id),
      },
        h('div', { className: 'ot-card-head' },
          h(Avatar, { employee }),
          h('div', { className: 'ot-card-id' },
            h('div', { className: 'ot-name' },
              h('span', { className: 'ot-name-text' }, employee.name),
              employee.digital
                ? h('span', { className: 'ot-digital-badge' }, t('digital.badge'))
                : (isReserveEmployee(employee) ? h('span', { className: 'ot-digital-badge ot-digital-reserve' }, t('digital.reserve')) : null),
              h('span', { className: 'ot-level-pill' }, employee.level)),
            h('div', { className: 'ot-role' }, employee.role)),
        ),
        h('div', { className: 'ot-meta' },
          h('span', { className: 'ot-dept-dot', 'aria-hidden': true }),
          h('span', null, employee.dept + ' · ' + employee.team)),
        h('div', { className: 'ot-avail-row' },
          h(Availability, { value: employee.available, label: t('org.capacity') })),
        h('div', { className: 'ot-card-skills' },
          employee.skills.slice(0, 3).map(skill => h(SkillChip, { key: skill.name, skill })),
          employee.skills.length > 3 ? h('span', { className: 'ot-more' }, '+' + (employee.skills.length - 3)) : null),
        employee.focus ? h('div', { className: 'ot-focus' }, h('span', null, t('employee.focus') + ' · '), employee.focus) : null,
      )

      const skillCenterPanel = skillCenterOpen ? h('div', { className: 'ot-skill-center', ref: skillCenterRef },
        h('div', { className: 'ot-skill-center-head' },
          h('input', {
            className: 'ot-input',
            type: 'search',
            value: skillQuery,
            placeholder: t('train.search'),
            'aria-label': t('train.search'),
            onChange: event => setSkillQuery(event.target.value),
          }),
          h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('common.close'), onClick: () => setSkillCenterOpen(false) },
            h(Icon, { name: 'close' }))),
        skillCatalogStatus === 'loading' ? h('p', { className: 'ot-hint' }, t('train.centerLoading')) : null,
        skillCatalogStatus === 'error' ? h('p', { className: 'ot-hint ot-bad', role: 'status' }, t('train.centerError', { error: skillCatalogError })) : null,
        skillCatalogStatus === 'ready' && !filteredCatalog.length ? h('p', { className: 'ot-hint' }, t('train.centerEmpty')) : null,
        catalogGroups.length ? h('div', { className: 'ot-skill-groups' },
          catalogGroups.map(group => h('div', { key: group.title, className: 'ot-skill-group' },
            h('div', { className: 'ot-skill-group-title' }, group.title),
            group.skills.map(entry => h('label', { key: entry.name, className: 'ot-skill-option' },
              h('input', {
                type: 'checkbox',
                checked: skillPicked.includes(entry.name),
                onChange: () => toggleSkillPick(entry.name),
              }),
              h('span', { className: 'ot-skill-option-text' },
                h('b', null, entry.name),
                entry.description ? h('small', null, entry.description) : null)))))) : null,
        h('div', { className: 'ot-skill-center-foot' },
          h('span', { className: 'ot-hint' }, t('train.picked', { n: skillPicked.length })),
          h(Btn, { small: true, disabled: !skillPicked.length, onClick: addPickedSkills }, t('train.add'))),
        h('div', { className: 'ot-manual' },
          h('input', {
            className: 'ot-input',
            value: manualSkill,
            list: 'ot-manual-skill-options',
            placeholder: t('train.manualPlaceholder'),
            onChange: event => setManualSkill(event.target.value),
            onKeyDown: event => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addManualSkill()
              }
            },
          }),
          h(Btn, { small: true, onClick: addManualSkill }, t('train.addManual')),
          h('datalist', { id: 'ot-manual-skill-options' },
            [...new Set([
              ...(selected ? selected.skills.map(skill => skill.name) : []),
              ...(skillCatalog || []).map(entry => entry.name),
              ...skillNames,
            ])].slice(0, 80).map(name => h('option', { key: name, value: name })))),
      ) : null

      const trainingGoalApplied = Boolean(trainingGoal && trainingSkills.length === 1 && trainingSkills[0] === trainingGoal.skill)
      const trainingGoalReached = Boolean(trainingGoal && selected && employeeLevel(selected, trainingGoal.skill) >= trainingGoal.target)
      const digitalSkill = selected ? (trainingSkills[0] || (trainingGoal && trainingGoal.skill) || (selected.skills[0] && selected.skills[0].name) || '') : ''
      const digitalKnowledge = selected && digitalSkill
        ? buildUpgradeKnowledge(digitalSkill, employeeLevel(selected, digitalSkill), trainingGoal ? Math.max(5, trainingGoal.target) : 5, locale)
        : null
      const trainingPanel = selected && trainingStatus ? h('section', { className: 'ot-train' },
        h('div', { className: 'ot-train-head' },
          h('div', null,
            h('div', { className: 'ot-train-title-row' },
              h('div', { className: 'ot-h3' }, t('train.title')),
              selected.digital ? h('span', { className: 'ot-digital-badge' }, t('digital.badge')) : null),
            h('p', { className: 'ot-hint' }, t('train.hint'))),
          h('div', { className: 'ot-train-actions' },
            h(Btn, { small: true, icon: 'sparkle', onClick: () => setDigitalKnowledgeOpen(previous => !previous) }, t('digital.skillUpgrade')),
            h(Btn, { small: true, tone: 'primary', icon: 'target', onClick: () => void openDigitalTraining(selected, digitalSkill) }, t('digital.oneClick')),
            h(Btn, { small: true, icon: 'upload', onClick: openSkillCenter }, t('train.importShort')),
            h(Btn, { small: true, icon: 'sparkle', onClick: randomTraining }, t('train.random')))),
        digitalKnowledgeOpen && digitalKnowledge
          ? h('div', { className: 'ot-digital-knowledge' },
            h('div', { className: 'ot-digital-knowledge-head' },
              h('b', null, t('digital.knowledgeTitle')),
              h('span', null, digitalKnowledge.skill + ' · Lv.' + digitalKnowledge.from + ' → Lv.' + digitalKnowledge.to)),
            h('p', { className: 'ot-hint' }, t('digital.knowledgeHint', { skill: digitalKnowledge.skill })),
            digitalKnowledge.steps.length
              ? h('div', { className: 'ot-digital-steps' },
                digitalKnowledge.steps.map(step => h('div', { key: step.level, className: 'ot-digital-step' },
                  h('span', { className: 'ot-digital-level' }, 'Lv.' + step.level),
                  h('span', null, step.topic))))
              : h('p', { className: 'ot-hint' }, t('digital.maxReached')),
            h('p', { className: 'ot-digital-source' }, t('digital.sourceNote')))
          : null,
        trainingGoal ? h('div', { className: 'ot-train-goal', 'data-on': trainingGoalApplied ? '' : undefined },
          h('div', { className: 'ot-train-goal-head' },
            h('span', { className: 'ot-train-goal-tag' }, t('train.goal.title')),
            h('span', { className: 'ot-train-goal-source' }, t('train.goal.source.' + trainingGoal.source))),
          h('div', { className: 'ot-train-goal-body' },
            h('b', null, trainingGoal.skill),
            trainingGoalReached
              ? h('span', null, t('train.goal.reached', { n: trainingGoal.target }))
              : h('span', null, t('train.goal.path', {
                from: employeeLevel(selected, trainingGoal.skill),
                to: trainingGoal.target,
              })),
            trainingGoalReached ? null : h('span', null, t('train.goal.weeks', { n: trainingGoal.weeks }))),
          trainingGoalApplied
            ? h('span', { className: 'ot-train-goal-applied' }, t('train.goal.applied'))
            : h('button', {
              type: 'button',
              className: 'ot-link-btn ot-train-goal-apply',
              onClick: () => { setTrainingSkills([trainingGoal.skill]); setTrainingNote(null) },
            }, t('train.goal.apply'))) : null,
        h('div', { className: 'ot-train-pool' },
          trainingSkills.length
            ? trainingSkills.map(name => h('span', { key: name, className: 'ot-train-chip' },
              h('span', null, name),
              h('button', {
                type: 'button',
                className: 'ot-train-remove',
                'aria-label': t('train.remove') + ' ' + name,
                onClick: () => removeTrainingSkill(name),
              }, h(Icon, { name: 'close', size: 11 }))))
            : h('span', { className: 'ot-train-empty' }, t('train.empty')),
          trainingSkills.length ? h('button', { type: 'button', className: 'ot-link-btn', onClick: () => setTrainingSkills([]) }, t('train.clear')) : null),
        selected && selected.skills.filter(skill => !trainingSkills.includes(skill.name)).length
          ? h('div', { className: 'ot-train-suggest' },
            h('span', { className: 'ot-train-label' }, t('train.suggest')),
            h('div', { className: 'ot-chip-wrap' },
              selected.skills
                .filter(skill => !trainingSkills.includes(skill.name))
                .slice(0, 8)
                .map(skill => h('button', {
                  key: skill.name,
                  type: 'button',
                  className: 'ot-suggest-chip',
                  onClick: () => addTrainingSkills([skill.name]),
                }, skill.name, h('small', null, 'Lv.' + skill.level)))))
          : null,
        h('div', { className: 'ot-train-status', 'data-tone': trainingStatus.tone },
          h('div', { className: 'ot-train-status-title' },
            h(Icon, { name: trainingStatus.tone === 'ok' ? 'check' : 'alert', size: 13 }),
            trainingStatus.title),
          h('p', { className: 'ot-train-status-hint' }, trainingStatus.hint)),
        trainingStatus.tone === 'ok' && (trainingStatus.key === 'vertical' || trainingStatus.key === 'goal') ? h('div', { className: 'ot-train-plan' },
          h('div', { className: 'ot-train-row' },
            h('span', { className: 'ot-train-label' }, t('train.target')),
            h('span', null, 'Lv.' + trainingStatus.target)),
          h('div', { className: 'ot-train-row' },
            h('span', { className: 'ot-train-label' }, t('train.weeks')),
            h('span', null, t('advice.weeks', { n: trainingStatus.weeks }))),
          h('div', { className: 'ot-train-topics' },
            h('span', { className: 'ot-train-label' }, t('train.topics')),
            trainingStatus.topics.map(topic => h('span', { key: topic, className: 'ot-topic' }, topic)))) : null,
        trainingStatus.tone === 'warn' && trainingStatus.skill ? h('div', { className: 'ot-train-topics' },
          h('span', { className: 'ot-train-label' }, t('train.topics')),
          skillTopics(trainingStatus.skill, locale).map(topic => h('span', { key: topic, className: 'ot-topic' }, topic))) : null,
        (trainingStatus.tone === 'warn' || trainingStatus.tone === 'empty') && trainingStatus.strongest
          && (trainingSkills.length !== 1 || trainingSkills[0] !== trainingStatus.strongest.name)
          ? h('button', { type: 'button', className: 'ot-link-btn ot-train-fix', onClick: useVertical },
            t('train.fix', { skill: trainingStatus.strongest.name })) : null,
        trainingNote ? h('p', { className: 'ot-hint ot-note', role: 'status' }, trainingNote) : null,
        skillCenterPanel,
      ) : null

      const detail = selected ? h(React.Fragment, null,
        h('div', { className: 'ot-scrim', onClick: () => setSelectedId(null), 'aria-hidden': true }),
        h('aside', {
          className: 'ot-detail',
          id: 'ot-employee-detail',
          ref: detailRef,
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'ot-detail-title',
          tabIndex: -1,
          onKeyDown: onDetailKeyDown,
          style: { '--ot-dept': deptColor(selected.dept), width: detailBox.w + 'px', height: detailBox.h + 'px' },
        },
          h('div', { className: 'ot-detail-head' },
            h(Avatar, { employee: selected, size: 52 }),
            h('div', { className: 'ot-detail-id' },
              h('div', { className: 'ot-detail-name', id: 'ot-detail-title' }, selected.name,
            selected.digital
              ? h('span', { className: 'ot-digital-badge' }, t('digital.badge'))
              : (isReserveEmployee(selected) ? h('span', { className: 'ot-digital-badge ot-digital-reserve' }, t('digital.reserve')) : null)),
              h('div', { className: 'ot-role' }, selected.role)),
            h('div', { className: 'ot-detail-tools' },
              h('button', { type: 'button', className: 'ot-detail-size-btn', 'aria-label': t('detail.shrink'), title: t('detail.shrink'), onClick: () => resizeDetail(-1) }, '−'),
              h('button', { type: 'button', className: 'ot-detail-size-btn', 'aria-label': t('detail.enlarge'), title: t('detail.enlarge'), onClick: () => resizeDetail(1) }, '+'),
              h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('detail.reset'), title: t('detail.reset'), onClick: () => resizeDetail(0) }, h(Icon, { name: 'reset', size: 15 })),
              h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('common.close'), onClick: () => setSelectedId(null) },
                h(Icon, { name: 'close' })))),
          h('div', { className: 'ot-detail-meta' },
            [
              [t('employee.dept'), selected.dept],
              [t('employee.team'), selected.team],
              [t('employee.level'), selected.level],
              [t('employee.city'), selected.city || '—'],
              [t('employee.joined'), selected.joined || '—'],
              [t('org.capacity'), selected.available + '%'],
              [t('employee.updated'), selected.updated],
            ].map(row => h('div', { key: row[0], className: 'ot-meta-cell' },
              h('span', null, row[0]), h('b', null, row[1])))),
          selected.focus ? h('div', { className: 'ot-focus-box' },
            h('span', { className: 'ot-block-label' }, t('employee.focus')),
            h('p', null, selected.focus)) : null,
          h('div', { className: 'ot-detail-section' },
            h('div', { className: 'ot-h3' }, t('employee.skills')),
            selected.skills.length
              ? h('div', { className: 'ot-skill-list' },
                selected.skills
                  .slice()
                  .sort((a, b) => b.level - a.level)
                  .map(skill => h('div', { key: skill.name, className: 'ot-skill-row' },
                    h('span', { className: 'ot-skill-name' }, skill.name),
                    h(LevelBar, { level: skill.level }),
                    h('span', { className: 'ot-skill-lv' }, 'Lv.' + skill.level))))
              : h('p', { className: 'ot-muted' }, t('employee.none'))),
          selected.skills.some(skill => skill.level >= 4) ? h('div', { className: 'ot-detail-section' },
            h('div', { className: 'ot-h3' }, t('employee.strengths')),
            h('div', { className: 'ot-chip-wrap' },
              selected.skills.filter(skill => skill.level >= 4).map(skill => h(SkillChip, { key: skill.name, skill })))) : null,
          selected.skills.some(skill => skill.level <= 2) ? h('div', { className: 'ot-detail-section' },
            h('div', { className: 'ot-h3' }, t('employee.growth')),
            h('div', { className: 'ot-chip-wrap' },
              selected.skills.filter(skill => skill.level <= 2).map(skill => h(SkillChip, { key: skill.name, skill })))) : null,
          trainingPanel,
          h('p', { className: 'ot-detail-resize-hint' }, t('detail.resizeHint')),
          h('div', { className: 'ot-detail-foot' },
            h(Btn, {
              icon: 'org',
              onClick: () => {
                setOrgTeamName(selected.team)
                setTab('org')
                setSelectedId(null)
              },
            }, t('employee.viewTeam')),
            h(Btn, { small: true, icon: 'edit', onClick: () => openEditEmployee(selected) }, t('employee.edit')),
            h('div', { className: 'ot-detail-delete' },
              deleteConfirmId === selected.id
                ? h('div', { className: 'ot-delete-confirm' },
                  h('span', null, t('employee.deleteConfirm', { name: selected.name })),
                  h(Btn, { small: true, tone: 'danger', onClick: () => deleteEmployee(selected.id) }, t('employee.deleteYes')),
                  h(Btn, { small: true, onClick: () => setDeleteConfirmId(null) }, t('employee.deleteNo')))
                : h(Btn, {
                  small: true,
                  tone: 'danger',
                  icon: 'close',
                  onClick: () => setDeleteConfirmId(selected.id),
                }, t('employee.delete')))),
        )) : null

      const statPanel = (() => {
        if (!statDetail) return null
        const closeButton = h('button', {
          type: 'button',
          className: 'ot-icon-btn',
          'aria-label': t('stat.detail.close'),
          onClick: () => setStatDetail(null),
        }, h(Icon, { name: 'close' }))
        let body = null
        if (statDetail === 'people') {
          body = org.map(dept => {
            const members = dept.teams.flatMap(team => team.members)
            const avg = members.length ? Math.round(members.reduce((sum, member) => sum + member.available, 0) / members.length) : 0
            return h('div', { key: dept.name, className: 'ot-stat-line' },
              h('span', { className: 'ot-dept-dot', style: { '--ot-dept': deptColor(dept.name) } }),
              h('b', null, dept.name),
              h('span', { className: 'ot-stat-meta' }, t('stat.detail.deptMeta', { teams: dept.teams.length, people: members.length, avg })))
          })
        } else if (statDetail === 'teams') {
          body = teams.map(team => {
            const members = team.members
            const avg = members.length ? Math.round(members.reduce((sum, member) => sum + member.available, 0) / members.length) : 0
            const names = new Set(members.flatMap(member => member.skills.map(skill => skill.name)))
            let singles = 0
            for (const name of names) {
              if (members.filter(member => employeeLevel(member, name) >= 3).length === 1) singles += 1
            }
            return h('button', {
              key: team.name,
              type: 'button',
              className: 'ot-stat-line',
              'aria-label': t('stat.detail.teamOpen') + ' ' + team.name,
              onClick: () => {
                setOrgTeamName(team.name)
                setTab('org')
                setStatDetail(null)
              },
            },
              h('b', null, team.name),
              h('span', { className: 'ot-stat-meta' }, t('stat.detail.teamMeta', { people: members.length, avg, singles })),
              h(Icon, { name: 'chevron', size: 14 }))
          })
        } else if (statDetail === 'skills') {
          const rows = skillNames.map(name => {
            const levels = employees.map(employee => employeeLevel(employee, name)).filter(level => level > 0)
            const holders = employees.filter(employee => employeeLevel(employee, name) >= 3)
            const top = employees.slice().sort((a, b) => employeeLevel(b, name) - employeeLevel(a, name) || a.name.localeCompare(b.name, 'zh'))[0]
            const avg = levels.length ? (levels.reduce((sum, level) => sum + level, 0) / levels.length).toFixed(1) : '0.0'
            return { name, holders: holders.length, avg, top }
          }).sort((a, b) => b.holders - a.holders || a.name.localeCompare(b.name, 'zh'))
          body = rows.map(row => h('button', {
            key: row.name,
            type: 'button',
            className: 'ot-stat-line',
            'aria-label': t('stat.detail.skillFilter') + ' ' + row.name,
            onClick: () => {
              setQuery(row.name)
              setTab('talent')
              setStatDetail(null)
            },
          },
            h('b', null, row.name),
            h('span', { className: 'ot-stat-meta' }, t('stat.detail.skillMeta', { holders: row.holders, avg: row.avg, name: row.top ? row.top.name : '—' })),
            h(Icon, { name: 'search', size: 13 })))
        } else if (statDetail === 'capacity') {
          const low = employees.filter(employee => employee.available < 50).sort((a, b) => a.available - b.available)
          body = [
            ...org.map(dept => {
              const members = dept.teams.flatMap(team => team.members)
              const fte = Math.round(members.reduce((sum, member) => sum + member.available, 0) / 100 * 10) / 10
              const avg = members.length ? Math.round(members.reduce((sum, member) => sum + member.available, 0) / members.length) : 0
              return h('div', { key: dept.name, className: 'ot-stat-line' },
                h('span', { className: 'ot-dept-dot', style: { '--ot-dept': deptColor(dept.name) } }),
                h('b', null, dept.name),
                h('span', { className: 'ot-stat-meta' }, t('stat.detail.capacityMeta', { fte, avg })))
            }),
            h('div', { key: 'low-title', className: 'ot-stat-subhead' },
              h('b', null, t('stat.detail.lowTitle')),
              h('span', { className: 'ot-hint' }, t('stat.detail.lowHint'))),
            low.length
              ? low.map(employee => h('button', {
                key: employee.id,
                type: 'button',
                className: 'ot-stat-line',
                onClick: () => {
                  setSelectedId(employee.id)
                  setTab('talent')
                  setStatDetail(null)
                },
              },
                h(Avatar, { employee, size: 22 }),
                h('b', null, employee.name),
                h('span', { className: 'ot-stat-meta' }, employee.team + ' · ' + employee.available + '%')))
              : h('p', { key: 'low-none', className: 'ot-hint' }, t('stat.detail.lowNone')),
          ]
        }
        return h('section', { className: 'ot-stat-panel', id: 'ot-stat-panel' },
          h('div', { className: 'ot-stat-panel-head' },
            h('div', null,
              h('div', { className: 'ot-h3' }, t('stat.' + statDetail)),
              h('p', { className: 'ot-hint' }, t('stat.detail.' + statDetail + 'Hint'))),
            closeButton),
          h('div', { className: 'ot-stat-panel-body' }, body))
      })()

      const skillSearchErrorText = skillSearchError && skillSearchError.includes('GitHub is unreachable')
        ? t('search.githubUnreachable')
        : t('search.error', { error: skillSearchError })

      const skillSearchDialog = skillSearchOpen ? h(React.Fragment, null,
        h('div', { className: 'ot-scrim ot-scrim-top', onClick: closeSkillSearch, 'aria-hidden': true }),
        h('section', {
          className: 'ot-skill-search',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'ot-skill-search-title',
        },
          h('div', { className: 'ot-skill-search-head' },
            h('div', { className: 'ot-skill-search-title' },
              h('span', { className: 'ot-skill-search-mark' }, h(Icon, { name: 'sparkle', size: 16 })),
              h('div', null,
                h('h2', { className: 'ot-skill-search-title-text', id: 'ot-skill-search-title' }, t('search.title')),
                h('p', { className: 'ot-hint' }, t('search.hint')))),
            h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('common.close'), onClick: closeSkillSearch },
              h(Icon, { name: 'close' }))),
          h('div', { className: 'ot-skill-search-target' },
            skillSearchTarget ? h(Avatar, { employee: skillSearchTarget, size: 30 }) : null,
            h('div', { className: 'ot-skill-search-target-id' },
              h('span', { className: 'ot-skill-search-target-label' }, t('search.targetLabel')),
              h('b', null, skillSearchTarget ? skillSearchTarget.name : '—')),
            skillSearchTarget ? h('span', { className: 'ot-skill-search-target-meta' },
              t('search.targetMeta', {
                role: skillSearchTarget.role,
                team: skillSearchTarget.team,
                available: skillSearchTarget.available,
              })) : null),
          h('form', {
            className: 'ot-search-form',
            onSubmit: event => {
              event.preventDefault()
              void runSkillSearch(skillSearchQuery)
            },
          },
            h('label', { className: 'ot-search-field' },
              h(Icon, { name: 'search', size: 16 }),
              h('input', {
                ref: skillSearchInputRef,
                className: 'ot-search-input',
                type: 'search',
                value: skillSearchQuery,
                placeholder: t('search.placeholder'),
                'aria-label': t('search.placeholder'),
                onChange: event => setSkillSearchQuery(event.target.value),
              })),
            h('div', { className: 'ot-search-submit' },
              h(Btn, { type: 'submit', icon: 'search', tone: 'primary' }, t('search.run')))),
          h('div', { className: 'ot-search-footline' },
            h('span', { className: 'ot-hint' }, t('search.sourcesHint')),
            skillSearchQuery.trim()
              ? h('a', {
                className: 'ot-search-open-github',
                href: 'https://github.com/search?q=' + encodeURIComponent(skillSearchQuery.trim()) + '&type=repositories',
                target: '_blank',
                rel: 'noreferrer',
              }, t('search.githubSearch'))
              : null),
          skillSearchStatus === 'loading'
            ? h('div', { className: 'ot-search-state', 'data-tone': 'loading', role: 'status' },
              h(Icon, { name: 'search', size: 16 }),
              h('p', null, t('search.loading')))
            : null,
          skillSearchError
            ? h('div', { className: 'ot-search-state', 'data-tone': 'warn', role: 'status' },
              h(Icon, { name: 'alert', size: 16 }),
              h('div', null,
                h('b', null, t('search.errorTitle')),
                h('p', null, skillSearchErrorText)))
            : null,
          skillSearchStatus === 'ready' && !skillSearchError && !skillSearchCenter.length && !skillSearchGithub.length
            ? h('div', { className: 'ot-search-state', 'data-tone': 'empty' },
              h(Icon, { name: 'search', size: 16 }),
              h('div', null,
                h('b', null, t('search.empty')),
                h('p', null, t('search.emptyHint'))))
            : null,
          skillSearchCenter.length ? h('div', { className: 'ot-search-section' },
            h('div', { className: 'ot-search-source' },
              h(Icon, { name: 'sparkle', size: 12 }),
              h('span', null, t('search.centerSource')),
              h('span', { className: 'ot-search-source-count' }, skillSearchCenter.length)),
            skillSearchCenter.slice(0, 10).map(entry => {
              const clean = entry.name
              const inTraining = skillSearchTargetTraining.includes(clean)
              const inProfile = skillSearchTarget ? employeeLevel(skillSearchTarget, clean) > 0 : false
              return h('article', { key: 'center-' + clean, className: 'ot-search-result' },
                h('div', { className: 'ot-search-result-head' },
                  h('b', null, clean),
                  h('span', { className: 'ot-search-badge' }, t('search.centerBadge'))),
                entry.description ? h('p', { className: 'ot-search-desc' }, entry.description) : null,
                h('div', { className: 'ot-search-actions' },
                  h(Btn, { small: true, disabled: inTraining, onClick: () => addSearchToTraining(clean) },
                    inTraining ? t('search.inTraining') : t('search.addTraining')),
                  h(Btn, { small: true, disabled: inProfile, onClick: () => addSearchToEmployee(clean) },
                    inProfile ? t('search.inProfile') : t('search.addProfile'))))
            })) : null,
          skillSearchGithub.length ? h('div', { className: 'ot-search-section' },
            h('div', { className: 'ot-search-source' },
              h(Icon, { name: 'link', size: 12 }),
              h('span', null, t('search.githubSource')),
              h('span', { className: 'ot-search-source-count' }, skillSearchGithub.length)),
            skillSearchGithub.map(item => {
              const clean = item.name
              const inTraining = skillSearchTargetTraining.includes(clean)
              const inProfile = skillSearchTarget ? employeeLevel(skillSearchTarget, clean) > 0 : false
              return h('article', { key: 'github-' + item.fullName, className: 'ot-search-result' },
                h('div', { className: 'ot-search-result-head' },
                  h('b', null, item.name),
                  h('span', { className: 'ot-search-badge ot-search-badge-github' }, 'GitHub')),
                h('div', { className: 'ot-search-result-meta' },
                  h('span', null, '★ ' + item.stars),
                  item.language ? h('span', null, item.language) : null),
                item.description ? h('p', { className: 'ot-search-desc' }, item.description) : null,
                h('div', { className: 'ot-search-actions' },
                  h(Btn, { small: true, disabled: inTraining, onClick: () => addSearchToTraining(clean) },
                    inTraining ? t('search.inTraining') : t('search.addTraining')),
                  h(Btn, { small: true, disabled: inProfile, onClick: () => addSearchToEmployee(clean) },
                    inProfile ? t('search.inProfile') : t('search.addProfile')),
                  h('a', { className: 'ot-link-btn ot-search-link', href: item.url, target: '_blank', rel: 'noreferrer' }, t('search.openGithub'))))
            })) : null,
          h('p', { className: 'ot-hint ot-search-footer-hint' }, t('search.githubHint')),
          skillSearchNote ? h('p', { className: 'ot-hint ot-good', role: 'status' }, skillSearchNote) : null,
        )) : null

      const statTiles = h('div', { className: 'ot-stats' },
        [
          { key: 'people', value: stats.people, label: t('stat.people'), icon: 'users', color: '#8b5cf6' },
          { key: 'teams', value: stats.teams, label: t('stat.teams'), icon: 'org', color: '#4c7df0' },
          { key: 'skills', value: stats.skills, label: t('stat.skills'), icon: 'sparkle', color: '#17a398' },
          { key: 'capacity', value: stats.capacity, label: t('stat.capacity'), suffix: t('stat.capacityUnit'), icon: 'chart', color: '#e0932f' },
        ].map(item => h('button', {
          key: item.key,
          type: 'button',
          className: 'ot-stat',
          'data-on': statDetail === item.key ? '' : undefined,
          'aria-expanded': statDetail === item.key,
          'aria-controls': 'ot-stat-panel',
          title: t('stat.detail.open'),
          style: { '--ot-accent': item.color },
          onClick: () => setStatDetail(previous => previous === item.key ? null : item.key),
        },
          h('span', { className: 'ot-stat-icon' }, h(Icon, { name: item.icon, size: 16 })),
          h('div', { className: 'ot-stat-body' },
            h('b', null, item.value, item.suffix ? h('small', null, item.suffix) : null),
            h('span', null, item.label)))))

      const talentDeptChart = employees.length ? h('section', { className: 'ot-chart-card ot-talent-chart', style: { '--ot-section': '#17a398' } },
        h('div', { className: 'ot-chart-head' },
          h('div', { className: 'ot-h3' }, t('chart.departmentDistribution')),
          h('span', { className: 'ot-chart-meta' }, t('chart.peopleCount', { n: employees.length }))),
        h(BarChart, {
          ariaLabel: t('chart.departmentDistribution'),
          items: org.map(dept => ({
            label: dept.name,
            value: dept.teams.reduce((sum, team) => sum + team.members.length, 0),
            color: deptColor(dept.name),
          })).sort((a, b) => b.value - a.value),
        })) : null

      const talentView = h('div', { className: 'ot-pane ot-wb' },
        h('div', { className: 'ot-page-head' },
          h('div', null,
            h('div', { className: 'ot-page-kicker' }, 'TALENT POOL'),
            h('h2', { className: 'ot-page-title' }, t('talent.title')),
            h('p', { className: 'ot-page-sub' }, t('talent.hint'))),
          h('div', { className: 'ot-page-actions' },
            h('span', { className: 'ot-page-count' }, t('talent.count', { n: employees.length })),
            h(Btn, { icon: 'upload', small: true, onClick: openImport, title: t('workbench.import') }, t('workbench.import')),
            h(Btn, { icon: 'download', small: true, onClick: doExport, title: t('workbench.export') }, t('workbench.export')),
            h(Btn, { icon: 'plus', small: true, tone: 'primary', onClick: openCreateEmployee }, t('employee.create')))),
        h('div', { className: 'ot-toolbar' },
          h('label', { className: 'ot-search' },
            h(Icon, { name: 'search', size: 15 }),
            h('input', {
              className: 'ot-input',
              type: 'search',
              value: query,
              placeholder: t('workbench.search'),
              onChange: event => setQuery(event.target.value),
              'aria-label': t('workbench.search'),
            })),
          h('div', { className: 'ot-chips' },
            h('button', {
              type: 'button', className: 'ot-chip-btn', 'data-on': deptFilter === 'all' ? '' : undefined,
              onClick: () => setDeptFilter('all'),
            }, t('workbench.allDepts')),
            allDepts.map(name => h('button', {
              key: name, type: 'button', className: 'ot-chip-btn',
              'data-on': deptFilter === name ? '' : undefined,
              onClick: () => setDeptFilter(name),
            }, name))),
          h('div', { className: 'ot-toolbar-right' },
            h('label', { className: 'ot-sort' },
              h('span', null, t('workbench.sort')),
              h('select', {
                className: 'ot-select', value: sortBy,
                onChange: event => setSortBy(event.target.value),
                'aria-label': t('workbench.sort'),
              },
                h('option', { value: 'name' }, t('sort.name')),
                h('option', { value: 'skills' }, t('sort.skills')))),
          )),
        talentDeptChart,
        importOpen ? h('section', {
          className: 'ot-import ot-block',
          onDragOver: event => event.preventDefault(),
          onDrop: handleImportDrop,
        },
          h('div', { className: 'ot-import-head' },
            h('div', { className: 'ot-h3' }, t('import.title')),
            h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('common.close'), onClick: () => setImportOpen(false) },
              h(Icon, { name: 'close' }))),
          h('p', { className: 'ot-hint' }, t('import.hint')),
          h('p', { className: 'ot-hint' }, t('import.formats')),
          h('div', { className: 'ot-import-file' },
            h('input', {
              ref: fileInputRef,
              type: 'file',
              accept: '.csv,.tsv,.json,.md,.markdown,.txt,.xlsx',
              style: { display: 'none' },
              onChange: handleFilePick,
            }),
            h(Btn, {
              small: true,
              icon: 'upload',
              disabled: importBusy,
              onClick: () => { if (fileInputRef.current) fileInputRef.current.click() },
            }, t('import.chooseFile')),
            h('span', { className: 'ot-hint' }, importBusy ? t('import.reading') : (importFileName || t('import.dropHint')))),
          h('textarea', {
            className: 'ot-textarea',
            value: importText,
            placeholder: t('import.placeholder') + '\n' + t('import.example'),
            onChange: event => { setImportText(event.target.value); setImportNote(null) },
            rows: 4,
          }),
          h('div', { className: 'ot-import-actions' },
            h(Btn, { tone: 'primary', icon: 'check', small: true, onClick: doImport, disabled: importBusy || !importText.trim() }, t('import.confirm')),
            h(Btn, { small: true, onClick: () => setImportOpen(false) }, t('import.cancel')),
            h('span', { className: 'ot-spacer' }),
            resetAsk ? h('span', { className: 'ot-reset-ask' },
              h('span', null, t('import.resetConfirm', { n: employees.length })),
              h(Btn, { small: true, tone: 'danger', onClick: doReset }, t('import.resetYes')),
              h(Btn, { small: true, onClick: () => setResetAsk(false) }, t('import.resetNo')))
              : h(Btn, { small: true, icon: 'reset', onClick: () => setResetAsk(true) }, t('import.reset'))),
          importNote ? h('p', { className: 'ot-hint ' + (importNote.tone === 'bad' ? 'ot-bad' : 'ot-good'), role: 'status' }, importNote.text) : null,
        ) : null,
        h('div', { className: 'ot-status', role: 'status' },
          h('span', { className: 'ot-status-dot' }),
          h('span', null, t('workbench.status', { n: employees.length })),
          note ? h('span', { className: 'ot-note' }, note) : null),
        h('div', { className: 'ot-wb-body' },
          filtered.length
            ? h('div', { className: 'ot-grid' }, filtered.map(renderCard))
            : h('div', { className: 'ot-empty' },
              h(Icon, { name: 'users', size: 28 }),
              h('p', null, t('empty.employees')),
              h('p', { className: 'ot-muted' }, t('empty.employeesHint'))),
          detail,
        ),
        h('p', { className: 'ot-footnote' }, t('footer.note')),
      )

      const guideTop = result && result.results && result.results.length ? result.results[0] : null
      const guideProjects = projects.slice(0, 3)
      const guideHistory = history.slice(0, 3)
      const workspaceProjects = projects
        .filter(project => project.startedAt && Array.isArray(project.tasks) && project.tasks.length)
        .slice()
        .sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)))
      const sortedRequirements = plan.skills
        .slice()
        .sort((a, b) => b.weight - a.weight || b.min - a.min || a.name.localeCompare(b.name, 'zh'))
      const topRequirement = sortedRequirements[0] || null
      const dayMs = 86400000
      const formatProjectDate = value => value
        ? new Date(value).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        : '—'
      const projectProgressFor = project => {
        const tasks = Array.isArray(project.tasks) ? project.tasks : []
        const done = tasks.filter(task => task.status === 'done').length
        const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0
        const started = Boolean(project.startedAt && tasks.length)
        const requirements = projectRequirements(project)
        const plannedDays = Math.max(7, 7 + requirements.length * 4)
        const startAt = started ? project.startedAt : ''
        const endAt = started
          ? (project.dueAt || new Date(new Date(project.startedAt).getTime() + plannedDays * dayMs).toISOString())
          : ''
        const cycleDays = startAt && endAt
          ? Math.max(1, Math.ceil((new Date(endAt).getTime() - new Date(startAt).getTime()) / dayMs))
          : 0
        const status = !started ? 'notStarted' : (project.feedback || []).length ? 'reviewed' : 'active'
        return { tasks, done, percent, started, startAt, endAt, cycleDays, status }
      }
      const planRequirementsSignature = JSON.stringify(plan.skills.map(skill => ({ name: skill.name, min: skill.min })).sort((a, b) => a.name.localeCompare(b.name, 'zh')))
      const projectWarnings = (() => {
        const resultWarnings = { blockers: [], difficulties: [], changes: [] }
        for (const project of projects) {
          const progress = projectProgressFor(project)
          const tasks = progress.tasks
          const members = (project.memberIds || [])
            .map(id => employees.find(employee => employee.id === id))
            .filter(Boolean)
          const projectName = project.name || t('project.untitled')
          if (progress.started && progress.endAt && new Date(progress.endAt).getTime() < Date.now() && progress.percent < 100) {
            const days = Math.max(1, Math.ceil((Date.now() - new Date(progress.endAt).getTime()) / dayMs))
            resultWarnings.blockers.push({ project, projectName, text: t('guide.warn.overdue', { n: days }) })
          }
          if (progress.started && tasks.some(task => !task.assigneeId)) {
            resultWarnings.blockers.push({ project, projectName, text: t('guide.warn.unassigned') })
          }
          if (progress.started && !members.length) {
            resultWarnings.difficulties.push({ project, projectName, text: t('guide.warn.noMembers') })
          }
          for (const requirement of projectRequirements(project)) {
            const best = members.length ? Math.max(...members.map(member => employeeLevel(member, requirement.name))) : 0
            if (best < requirement.min) {
              resultWarnings.difficulties.push({
                project,
                projectName,
                text: t('guide.warn.skillGap', { skill: requirement.name, min: requirement.min, best }),
              })
            }
          }
          for (const member of members.filter(item => item.available < 50)) {
            resultWarnings.difficulties.push({ project, projectName, text: t('guide.warn.lowCapacity', { name: member.name, n: member.available }) })
          }
          const projectSignature = JSON.stringify((project.requirements || []).map(skill => ({ name: skill.name, min: skill.min })).sort((a, b) => a.name.localeCompare(b.name, 'zh')))
          if ((project.requirements || []).length && projectSignature !== planRequirementsSignature) {
            resultWarnings.changes.push({ project, projectName, text: t('guide.warn.requirementChanged') })
          }
          for (const entry of project.feedback || []) {
            const blockers = entry.blockers || entry.issues
            const difficulties = entry.difficulties
            const changes = entry.changes || entry.adjustment
            if (blockers) resultWarnings.blockers.push({ project, projectName, stage: true, text: blockers.slice(0, 120) })
            if (difficulties) resultWarnings.difficulties.push({ project, projectName, stage: true, text: difficulties.slice(0, 120) })
            if (changes) resultWarnings.changes.push({ project, projectName, stage: true, text: changes.slice(0, 120) })
          }
        }
        return resultWarnings
      })()
      const warningMatches = item => !alertProjectFilter || item.project.id === alertProjectFilter
      const filteredWarnings = {
        blockers: projectWarnings.blockers.filter(warningMatches),
        difficulties: projectWarnings.difficulties.filter(warningMatches),
        changes: projectWarnings.changes.filter(warningMatches),
      }
      const projectWarningCount = filteredWarnings.blockers.length + filteredWarnings.difficulties.length + filteredWarnings.changes.length
      const warningGroups = [
        { key: 'blockers', title: t('guide.warnBlockers'), tone: 'rose', items: filteredWarnings.blockers },
        { key: 'difficulties', title: t('guide.warnDifficulties'), tone: 'amber', items: filteredWarnings.difficulties },
        { key: 'changes', title: t('guide.warnChanges'), tone: 'blue', items: filteredWarnings.changes },
      ]
      const alertRows = projects.map(project => {
        const blockers = filteredWarnings.blockers.filter(item => item.project.id === project.id)
        const difficulties = filteredWarnings.difficulties.filter(item => item.project.id === project.id)
        const changes = filteredWarnings.changes.filter(item => item.project.id === project.id)
        return {
          project,
          blockers,
          difficulties,
          changes,
          total: blockers.length + difficulties.length + changes.length,
        }
      }).filter(row => row.total > 0)
        .sort((a, b) => b.total - a.total || String(b.project.updatedAt || '').localeCompare(String(a.project.updatedAt || '')))
      const alertDetailRow = alertDetail ? alertRows.find(row => row.project.id === alertDetail.projectId) : null
      const activeAlertCategory = alertDetail ? alertDetail.category : 'all'
      const activeAlertItems = alertDetailRow
        ? activeAlertCategory === 'all'
          ? warningGroups.flatMap(group => alertDetailRow[group.key].map(item => ({ group, item })))
          : warningGroups
            .filter(group => group.key === activeAlertCategory)
            .flatMap(group => alertDetailRow[group.key].map(item => ({ group, item })))
        : []

      const alertMatrix = h('div', { className: 'ot-alert-matrix' },
        h('div', { className: 'ot-alert-matrix-head' },
          h('span', { className: 'ot-alert-project' }, t('guide.warningProject')),
          warningGroups.map(group => h('span', { key: group.key, className: 'ot-alert-col-label', 'data-tone': group.tone }, group.title)),
          h('span', { className: 'ot-alert-updated' }, t('guide.warningUpdated'))),
        h('div', { className: 'ot-alert-rows' },
          alertRows.map(row => h('div', { key: row.project.id, className: 'ot-alert-row' },
            h('button', {
              type: 'button',
              className: 'ot-alert-project',
              onClick: () => setAlertDetail({ projectId: row.project.id, category: 'all' }),
            }, row.project.name || t('project.untitled')),
            warningGroups.map(group => {
              const items = row[group.key]
              return h('button', {
                key: group.key,
                type: 'button',
                className: 'ot-alert-cell',
                'data-tone': group.tone,
                'data-on': alertDetailRow && alertDetailRow.project.id === row.project.id && activeAlertCategory === group.key ? '' : undefined,
                disabled: !items.length,
                'aria-label': group.title + ' ' + items.length,
                onClick: () => setAlertDetail({ projectId: row.project.id, category: group.key }),
              }, items.length || '—')
            }),
            h('span', { className: 'ot-alert-updated' }, formatProjectDate(row.project.updatedAt || row.project.createdAt))))))

      const alertSummary = h('div', { className: 'ot-alert-summary' },
        warningGroups.map(group => {
          const item = group.items[0]
          return h('button', {
            key: group.key,
            type: 'button',
            className: 'ot-alert-summary-row',
            'data-tone': group.tone,
            disabled: !item,
            onClick: () => item && setAlertDetail({ projectId: item.project.id, category: group.key }),
          },
            h('div', { className: 'ot-alert-summary-top' },
              h('b', null, group.title),
              h('span', null, group.items.length)),
            item
              ? h('span', { className: 'ot-alert-summary-text', title: item.text }, item.projectName + ' · ' + item.text)
              : h('span', { className: 'ot-alert-summary-text' }, t('guide.none')))
        }))

      const alertSide = alertDetailRow
        ? h('aside', { className: 'ot-alert-side' },
          h('div', { className: 'ot-alert-side-head' },
            h('div', null,
              h('div', { className: 'ot-h3' }, alertDetailRow.project.name || t('project.untitled')),
              h('p', { className: 'ot-hint' }, t('guide.warningDetailHint'))),
            h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('guide.warningBack'), onClick: () => setAlertDetail(null) },
              h(Icon, { name: 'close', size: 12 }))),
          h('div', { className: 'ot-alert-tabs' },
            h('button', {
              type: 'button',
              className: 'ot-alert-tab',
              'data-on': activeAlertCategory === 'all' ? '' : undefined,
              onClick: () => setAlertDetail({ projectId: alertDetailRow.project.id, category: 'all' }),
            }, t('guide.warningAll')),
            warningGroups.map(group => h('button', {
              key: group.key,
              type: 'button',
              className: 'ot-alert-tab',
              'data-tone': group.tone,
              'data-on': activeAlertCategory === group.key ? '' : undefined,
              onClick: () => setAlertDetail({ projectId: alertDetailRow.project.id, category: group.key }),
            }, group.title, h('b', null, alertDetailRow[group.key].length)))),
          h('div', { className: 'ot-alert-detail-list' },
            activeAlertItems.length
              ? activeAlertItems.map((entry, index) => h('button', {
                key: entry.group.key + '-' + index,
                type: 'button',
                className: 'ot-alert-detail-item',
                'data-tone': entry.group.tone,
                onClick: () => openProjectProgress(entry.item.project.id),
              },
                h('div', { className: 'ot-alert-detail-meta' },
                  h('span', null, entry.group.title),
                  h('small', null, entry.item.projectName)),
                h('p', null, entry.item.text)))
              : h('p', { className: 'ot-hint' }, t('guide.none'))))
        : h('aside', { className: 'ot-alert-side' },
          h('div', { className: 'ot-alert-side-head' },
            h('div', null,
              h('div', { className: 'ot-h3' }, t('guide.warningSummary')),
              h('p', { className: 'ot-hint' }, t('guide.warningSummaryHint')))),
          alertSummary)

      const alertPanel = alertRows.length
        ? h('div', { className: 'ot-warning-layout' }, alertMatrix, alertSide)
        : h('div', { className: 'ot-guide-empty' },
          h(Icon, { name: 'alert', size: 20 }),
          h('p', null, t('guide.noWarnings')),
          h('p', { className: 'ot-hint' }, t('guide.noWarningsHint')))

      const projectStatusSegments = [
        { label: t('project.status.notStarted'), value: projects.filter(project => projectProgressFor(project).status === 'notStarted').length, color: '#94a3b8' },
        { label: t('project.status.active'), value: projects.filter(project => projectProgressFor(project).status === 'active').length, color: '#17a398' },
        { label: t('project.status.reviewed'), value: projects.filter(project => projectProgressFor(project).status === 'reviewed').length, color: '#8b5cf6' },
      ]
      const progressBuckets = (() => {
        const values = projects.map(project => projectProgressFor(project).percent)
        return [
          { label: t('chart.zero'), value: values.filter(value => value === 0).length, color: '#94a3b8' },
          { label: t('chart.low'), value: values.filter(value => value > 0 && value < 50).length, color: '#4c7df0' },
          { label: t('chart.mid'), value: values.filter(value => value >= 50 && value < 100).length, color: '#e0932f' },
          { label: t('chart.done'), value: values.filter(value => value >= 100).length, color: '#17a398' },
        ]
      })()
      const projectCharts = projects.length ? h('div', { className: 'ot-guide-charts' },
        h('section', { className: 'ot-chart-card', style: { '--ot-section': '#8b5cf6' } },
          h('div', { className: 'ot-chart-head' },
            h('div', { className: 'ot-h3' }, t('chart.projectStatus')),
            h('span', { className: 'ot-chart-meta' }, t('chart.projectCount', { n: projects.length }))),
          h(DonutChart, {
            segments: projectStatusSegments,
            total: projects.length,
            centerLabel: t('chart.projects'),
            ariaLabel: t('chart.projectStatus'),
          })),
        h('section', { className: 'ot-chart-card', style: { '--ot-section': '#4c7df0' } },
          h('div', { className: 'ot-chart-head' },
            h('div', { className: 'ot-h3' }, t('chart.progressDistribution')),
            h('span', { className: 'ot-chart-meta' }, t('chart.projectCount', { n: projects.length }))),
          h(BarChart, { items: progressBuckets, ariaLabel: t('chart.progressDistribution') }))) : null
      const progressProjects = projects
        .filter(project => !progressProjectFilter || project.id === progressProjectFilter)
        .slice()
        .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')))
      const roleForGap = gap => {
        const teamHolders = (guideTop && Array.isArray(guideTop.team) ? guideTop.team : [])
          .filter(employee => employee.skills.some(skill => skill.name === gap.name))
          .sort((a, b) => employeeLevel(b, gap.name) - employeeLevel(a, gap.name))
        if (teamHolders[0] && teamHolders[0].role) return teamHolders[0].role
        const text = String(gap.name || '').toLowerCase()
        if (/供应链|工厂|打样|采购|量产/.test(text)) return t('guide.gapRole.supply')
        if (/文创设计/.test(text)) return t('guide.gapRole.cultural')
        if (/商品企划/.test(text)) return t('guide.gapRole.merchandise')
        if (/包装设计/.test(text)) return t('guide.gapRole.packaging')
        if (/算法|模型|机器学习|深度学习|数据挖掘|ai|ml|pytorch|tensorflow/.test(text)) return t('role.algorithmEngineer')
        if (/前端|react|vue|typescript|javascript|css|html/.test(text)) return t('role.frontendEngineer')
        if (/后端|java|go|node|python|spring|sql/.test(text)) return t('role.backendEngineer')
        if (/数据|数仓|etl|bi|分析/.test(text)) return t('role.dataEngineer')
        if (/产品|需求|prd|用户研究/.test(text)) return t('role.productManager')
        if (/设计|figma|交互|视觉|ux|ui/.test(text)) return t('role.designer')
        if (/测试|qa|质量|自动化/.test(text)) return t('role.qaEngineer')
        if (/运维|devops|k8s|docker|云|部署/.test(text)) return t('role.devopsEngineer')
        return t('guide.relatedRole')
      }

      const projectOutcomes = project => (Array.isArray(project.feedback) ? project.feedback : [])
        .filter(entry => entry && entry.outcome)
        .slice()
        .sort((a, b) => String(b.at).localeCompare(String(a.at)))
      const openProjectProgress = id => {
        setProjectProgressId(previous => previous === id ? null : id)
        window.setTimeout(() => {
          const node = document.getElementById('ot-project-' + id)
          if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' })
        }, 40)
      }
      const activeProjects = progressProjects.filter(project => projectProgressFor(project).status === 'active').length
      const averageProgress = progressProjects.length
        ? Math.round(progressProjects.reduce((sum, project) => sum + projectProgressFor(project).percent, 0) / progressProjects.length)
        : 0
      const openTaskConversation = async (project, task) => {
        const sessions = typeof ctx.get === 'function' ? ctx.get('sessions') : ctx.sessions
        const uiWorkspace = typeof ctx.get === 'function' ? ctx.get('uiWorkspace') : ctx.uiWorkspace
        const workspaceService = typeof ctx.get === 'function' ? ctx.get('workspaces') : ctx.workspaces
        let workspaceId = ''
        try {
          const workspaceSnapshot = workspaceService && workspaceService.list && workspaceService.list.getSnapshot
            ? workspaceService.list.getSnapshot()
            : null
          const workspaceItems = workspaceSnapshot && Array.isArray(workspaceSnapshot.items) ? workspaceSnapshot.items : []
          const recent = workspaceItems.slice().sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))[0]
          workspaceId = recent && recent.workspaceId ? recent.workspaceId : ''
        } catch (error) {
          workspaceId = ''
        }
        const members = (project.memberIds || [])
          .map(id => employees.find(employee => employee.id === id))
          .filter(Boolean)
          .map(employee => employee.name)
        const message = [
          '【项目任务】' + task.title,
          t('workspace.chatProject') + '：' + (project.name || t('project.untitled')),
          t('workspace.chatOwner') + '：' + (task.assigneeName || t('workspace.unassigned')),
          t('workspace.chatStatus') + '：' + t('workspace.task.' + task.status),
          t('workspace.chatTeam') + '：' + (members.length ? members.join('、') : '—'),
          t('workspace.chatGoal') + '：' + (project.goal || t('project.noGoal')),
          '',
          t('workspace.chatInstruction'),
        ].join('\n')
        const openSession = id => {
          if (uiWorkspace && typeof uiWorkspace.openSession === 'function') uiWorkspace.openSession(id)
        }
        if (!sessions) {
          if (uiWorkspace && typeof uiWorkspace.startSession === 'function') {
            uiWorkspace.startSession(undefined, { prompt: message, whenDraftExists: 'append' })
            setNote(t('workspace.chatDraft'))
          } else {
            setNote(t('workspace.chatUnavailable'))
          }
          return
        }
        const sendTo = async id => {
          await sessions.using(id, { source: 'controllerOperation' }, async reference => {
            if (!reference.binding || !reference.binding.session) throw new Error('session unavailable')
            const result = await reference.binding.session.prompt([{ type: 'text', text: message }], 'queue')
            if (result && result.ok === false) throw new Error((result.error && result.error.message) || 'prompt failed')
          })
          openSession(id)
        }
        try {
          if (project.conversationId) {
            try {
              await sendTo(project.conversationId)
              setNote(t('workspace.chatSent', { name: project.name || t('project.untitled') }))
              return
            } catch (error) {
              /* The conversation may have been archived; create a fresh one below. */
            }
          }
          const id = await sessions.create(workspaceId ? { workspaceId } : {})
          await sendTo(id)
          setData(previous => ({
            ...previous,
            projects: (previous.projects || []).map(item =>
              item.id === project.id ? { ...item, conversationId: id, updatedAt: new Date().toISOString() } : item),
          }))
          setNote(t('workspace.chatSent', { name: project.name || t('project.untitled') }))
        } catch (error) {
          if (uiWorkspace && typeof uiWorkspace.startSession === 'function') {
            uiWorkspace.startSession(undefined, { prompt: message, whenDraftExists: 'append' })
            setNote(t('workspace.chatDraft'))
            return
          }
          setNote(t('workspace.chatFailed'))
        }
      }

      const openDigitalTraining = async (member, skillName) => {
        if (!member) return
        const skill = String(skillName || (trainingGoal && trainingGoal.skill) || (member.skills[0] && member.skills[0].name) || '')
        if (!skill) return
        const from = employeeLevel(member, skill)
        const knowledge = buildUpgradeKnowledge(skill, from, 5, locale)
        const lines = knowledge.steps.map(step => '- Lv.' + step.level + '：' + step.topic)
        const message = [
          '【工程师知识点培养】' + member.name,
          t('digital.chatRole') + '：' + member.role,
          t('digital.chatSkill') + '：' + skill + '（Lv.' + from + ' → Lv.5）',
          t('digital.chatKnowledge') + '：',
          ...lines,
          '',
          t('digital.chatInstruction'),
        ].join('\n')
        const sessions = typeof ctx.get === 'function' ? ctx.get('sessions') : ctx.sessions
        const uiWorkspace = typeof ctx.get === 'function' ? ctx.get('uiWorkspace') : ctx.uiWorkspace
        const workspaceService = typeof ctx.get === 'function' ? ctx.get('workspaces') : ctx.workspaces
        let workspaceId = ''
        try {
          const snapshot = workspaceService && workspaceService.list && workspaceService.list.getSnapshot
            ? workspaceService.list.getSnapshot()
            : null
          const items = snapshot && Array.isArray(snapshot.items) ? snapshot.items : []
          const recent = items.slice().sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))[0]
          workspaceId = recent && recent.workspaceId ? recent.workspaceId : ''
        } catch (error) {
          workspaceId = ''
        }
        const updateTrained = sessionId => {
          // Persist before the awaited training run leaves the page unmounted.
          // The previous setState-only path was lost when openSession switched
          // the main slot, so the employee stayed at Lv.4 after the session ended.
          const applyTrained = previous => ({
            ...previous,
            employees: (previous.employees || []).map(employee => employee.id === member.id
              ? {
                ...employee,
                trainingSessionId: sessionId || employee.trainingSessionId || '',
                updated: currentMonth(),
                skills: employee.skills.some(row => row.name === skill)
                  ? employee.skills.map(row => row.name === skill ? { ...row, level: 5 } : row)
                  : [...employee.skills, { name: skill, level: 5 }],
              }
              : employee),
            training: { ...(previous.training || {}), [member.id]: [skill] },
            trainingGoals: {
              ...(previous.trainingGoals || {}),
              [member.id]: { skill, target: 5, weeks: 8, source: 'digital' },
            },
          })
          let latest = data
          try {
            const stored = JSON.parse(window.localStorage.getItem(LS_KEY) || 'null')
            if (stored && Array.isArray(stored.employees)) latest = stored
          } catch (error) {
            /* fall back to the page snapshot captured when training started */
          }
          const next = applyTrained(latest)
          saveStored(next)
          setData(next)
        }
        const openSession = id => {
          if (uiWorkspace && typeof uiWorkspace.openSession === 'function') uiWorkspace.openSession(id)
        }
        const sendTo = async id => {
          await sessions.using(id, { source: 'controllerOperation' }, async reference => {
            if (!reference.binding || !reference.binding.session) throw new Error('session unavailable')
            const result = await reference.binding.session.prompt([{ type: 'text', text: message }], 'queue')
            if (result && result.ok === false) throw new Error((result.error && result.error.message) || 'prompt failed')
          })
          openSession(id)
        }
        if (!sessions) {
          if (uiWorkspace && typeof uiWorkspace.startSession === 'function') {
            uiWorkspace.startSession(undefined, { prompt: message, whenDraftExists: 'append' })
            updateTrained('')
            setNote(t('digital.trainedDraft', { name: member.name }))
          } else {
            updateTrained('')
            setNote(t('digital.trainedOffline', { name: member.name }))
          }
          return
        }
        try {
          if (member.trainingSessionId) {
            try {
              await sendTo(member.trainingSessionId)
              updateTrained(member.trainingSessionId)
              setNote(t('digital.trained', { name: member.name }))
              return
            } catch (error) {
              /* archived conversation; create a fresh one below */
            }
          }
          const id = await sessions.create(workspaceId ? { workspaceId } : {})
          await sendTo(id)
          updateTrained(id)
          setNote(t('digital.trained', { name: member.name }))
        } catch (error) {
          if (uiWorkspace && typeof uiWorkspace.startSession === 'function') {
            uiWorkspace.startSession(undefined, { prompt: message, whenDraftExists: 'append' })
            updateTrained(member.trainingSessionId || '')
            setNote(t('digital.trainedDraft', { name: member.name }))
          } else {
            updateTrained(member.trainingSessionId || '')
            setNote(t('digital.trainedOffline', { name: member.name }))
          }
        }
      }

      const renderProjectStage = (label, value, detail) => h('div', { className: 'ot-stage' },
        h('span', { className: 'ot-stage-label' }, label),
        h('b', { className: 'ot-stage-value' }, value),
        h('small', null, detail))

      const directProfile = normalizeCreatorProfile(data.creatorProfile)

      const renderCreatorFlow = project => {
        const spec = projectMakerSpec(project)
        const checklist = projectChecklist(project)
        const doneCount = checklist.filter(item => item.done).length
        const allDone = checklist.length > 0 && doneCount === checklist.length
        const handoff = normalizeCreatorHandoff(project.creatorHandoff)
        const editable = !handoff
        const fit = evaluateMakerFit(directProfile, {
          category: spec.category,
          usage: '',
          quantity: spec.quantity,
          budget: spec.budget,
          deadline: spec.deadline,
          sample: 'yes',
          custom: [project.goal, ...((project.requirements || []).map(item => item.name))].filter(Boolean).join('；'),
        })
        const recommended = spec.relevant && directProfile.categories.includes(spec.category) && fit.level !== 'weak'
        const fmtTime = value => {
          if (!value) return '—'
          const date = new Date(value)
          if (Number.isNaN(date.getTime())) return String(value)
          return (date.getMonth() + 1) + '月' + date.getDate() + '日 ' + String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0')
        }
        const specField = (label, control) => h('label', { className: 'ot-maker-spec-field' }, h('span', null, label), control)
        return h('section', { className: 'ot-deliver-flow' + (handoff && handoff.status === 'confirmed' ? ' ot-deliver-confirmed' : '') },
          h('div', { className: 'ot-deliver-head' },
            h('div', null,
              h('div', { className: 'ot-deliver-kicker' }, '交付清单 · DELIVERY CHECKLIST'),
              h('div', { className: 'ot-deliver-title' }, '项目交付清单'),
              h('p', { className: 'ot-deliver-sub' }, '完成清单后，推荐该品类的手工创作者；确认适配后，清单直达创作者，创作者确认接单即结束。')),
            h('div', { className: 'ot-deliver-count' },
              h('span', null, h('b', null, doneCount + '/' + checklist.length), ' 已完成'),
              allDone
                ? h('span', { className: 'ot-deliver-ready' }, h(Icon, { name: 'check', size: 11 }), '清单已完成')
                : (editable ? h('button', { type: 'button', className: 'ot-link-btn', onClick: () => completeProjectChecklist(project.id) }, '全部完成') : null))),
          h('div', { className: 'ot-deliver-items' },
            checklist.map(item => h('label', { key: item.id, className: 'ot-deliver-item', 'data-done': item.done ? '' : undefined },
              h('input', {
                type: 'checkbox', checked: item.done, disabled: !editable,
                onChange: () => toggleProjectChecklist(project.id, item.id),
              }),
              h('span', { className: 'ot-deliver-box', 'aria-hidden': true }, item.done ? h(Icon, { name: 'check', size: 11 }) : null),
              h('span', { className: 'ot-deliver-label' }, item.label)))),
          spec.relevant
            ? h('div', { className: 'ot-maker-spec' },
              h('div', { className: 'ot-maker-spec-title' }, '手作需求参数', h('span', null, '用于接单适配，可修改')),
              h('div', { className: 'ot-maker-spec-grid' },
                specField('品类', h('select', {
                  className: 'ot-select', value: spec.category, disabled: !editable,
                  onChange: event => updateProjectMakerSpec(project.id, { category: event.target.value }),
                }, [...directProfile.categories, '其他品类'].map(value => h('option', { key: value, value }, value)))),
                specField('数量（件）', h('input', {
                  className: 'ot-input', type: 'number', min: 1, max: 9999, value: spec.quantity, disabled: !editable,
                  onChange: event => updateProjectMakerSpec(project.id, { quantity: clamp(Number(event.target.value) || 1, 1, 9999) }),
                })),
                specField('预算（元/件）', h('input', {
                  className: 'ot-input', type: 'number', min: 1, max: 999999, value: spec.budget, disabled: !editable,
                  onChange: event => updateProjectMakerSpec(project.id, { budget: clamp(Number(event.target.value) || 1, 1, 999999) }),
                })),
                specField('期望交期', h('input', {
                  className: 'ot-input', type: 'date', value: spec.deadline, disabled: !editable,
                  onChange: event => updateProjectMakerSpec(project.id, { deadline: event.target.value }),
                }))))
            : h('p', { className: 'ot-deliver-noncraft' }, '当前项目不属于手作 / 陶瓷品类，暂不进入创作者推荐。'),
          spec.relevant
            ? h('div', { className: 'ot-maker-fitline', 'data-level': fit.level },
              h('span', { className: 'ot-maker-fitline-label' }, '开前接单适配'),
              h('b', null, fit.score + '/100 · ' + (fit.level === 'strong' ? '推荐直达' : fit.level === 'fair' ? '可沟通' : '暂不建议')),
              h('span', { className: 'ot-maker-fitline-meta' }, directProfile.name + ' · ' + spec.category + ' · ' + spec.quantity + ' 件 · ¥' + spec.budget + '/件 · 交期 ' + spec.deadline))
            : null,
          handoff
            ? (handoff.status === 'confirmed'
              ? h('div', { className: 'ot-handoff-done' },
                h('span', { className: 'ot-handoff-done-icon' }, h(Icon, { name: 'check', size: 18 })),
                h('div', null,
                  h('b', null, '需求匹配已完成'),
                  h('p', null, 'Magic 已确认接单，本轮「交付清单 → 创作者适配」流程到此结束。'),
                  h('span', { className: 'ot-handoff-meta' }, '确认时间 ' + fmtTime(handoff.confirmedAt) + ' · 品类 ' + handoff.category + ' · ' + handoff.quantity + ' 件 · 预算 ¥' + handoff.budget + '/件')))
              : h('div', { className: 'ot-handoff-sent' },
                h('div', { className: 'ot-handoff-sent-head' },
                  h('span', { className: 'ot-handoff-dot' }),
                  h('b', null, '交付清单已发送给 Magic · 等待创作者确认')),
                h('p', { className: 'ot-handoff-meta' }, '适配度 ' + handoff.fitScore + '/100 · 发送至 ' + handoff.creatorEmail + ' · ' + fmtTime(handoff.sentAt) + ' · 回邮 ' + handoff.replyEmail),
                h('p', { className: 'ot-handoff-hint' }, '清单与需求参数已通过你的邮件客户端发出；创作者确认接单后，需求匹配即结束。'),
                h('div', { className: 'ot-handoff-actions' },
                  h(Btn, { small: true, icon: 'target', onClick: () => reopenChecklistMail(project) }, '再次打开邮件'),
                  h(Btn, { small: true, icon: 'note', onClick: () => copyChecklistCard(project) }, '复制清单'),
                  h(Btn, { small: true, tone: 'primary', icon: 'check', onClick: () => confirmCreatorHandoff(project.id) }, '创作者确认接单（实验）'))))
            : (allDone && spec.relevant
              ? (recommended
                ? h('div', { className: 'ot-creator-reco' },
                  h('div', { className: 'ot-creator-reco-head' },
                    h('img', { className: 'ot-creator-reco-avatar', src: MAKER_IMAGES[directProfile.avatarKey] || MAKER_IMAGES.avatar, alt: directProfile.name }),
                    h('div', { className: 'ot-creator-reco-main' },
                      h('div', { className: 'ot-creator-reco-title' },
                        h('b', null, directProfile.name),
                        h('span', { className: 'ot-creator-reco-fit', 'data-level': fit.level }, fit.score + ' · ' + (fit.level === 'strong' ? '推荐直达' : fit.level === 'fair' ? '可沟通' : '暂不建议'))),
                      h('p', { className: 'ot-creator-reco-shop' }, directProfile.shopName + ' · ' + directProfile.title),
                      h('div', { className: 'ot-creator-reco-tags' }, directProfile.categories.map(category => h('span', { key: category }, category))),
                      h('p', { className: 'ot-creator-reco-reason' }, fit.reasons.slice(0, 2).join('；')),
                      fit.risks.length ? h('p', { className: 'ot-creator-reco-risk' }, '待确认：' + fit.risks.join('；')) : null),
                    h(Btn, { small: true, tone: 'primary', icon: 'target', onClick: () => openCreatorHandoff(project) }, '与创作者适配')),
                  h('p', { className: 'ot-creator-reco-note' }, '点击「与创作者适配」→ 确认回邮邮箱 → 交付清单直达 Magic 邮箱；Magic 确认接单后，本轮需求匹配结束。'))
                : h('div', { className: 'ot-creator-reco ot-creator-reco-empty' },
                  h('b', null, '当前品类暂无匹配的手作创作者'),
                  h('p', null, 'Magic 当前可接：碗 / 杯 / 碗杯套装 / 其他陶瓷餐具。请在上方把品类改为这些方向，或调整数量、预算、交期后再适配。'),
                  h('span', null, '当前：' + spec.category + ' · 适配度 ' + fit.score + '/100')))
              : h('p', { className: 'ot-deliver-hint' }, allDone ? '请先完善手作需求参数。' : '完成以上 ' + checklist.length + ' 项交付清单后，会自动推荐该品类的手工创作者。')))
      }

      const renderProjectDetail = (project, progress) => {
        const tasks = progress.tasks
        const kickoff = tasks[0] || null
        const review = tasks.length > 1 ? tasks[tasks.length - 1] : null
        const delivery = tasks.slice(1, -1)
        const deliveryDone = delivery.filter(task => task.status === 'done').length
        const outcomes = projectOutcomes(project)
        const stageValue = task => task ? t('workspace.task.' + task.status) : t('guide.notStarted')
        const stageOwner = task => task ? (task.assigneeName || t('workspace.unassigned')) : '—'
        const memberGroups = new Map()
        for (const task of tasks) {
          const key = task.assigneeId || task.assigneeName || 'unassigned'
          if (!memberGroups.has(key)) {
            memberGroups.set(key, { id: task.assigneeId || '', name: task.assigneeName || t('workspace.unassigned'), done: 0, total: 0 })
          }
          const group = memberGroups.get(key)
          group.total += 1
          if (task.status === 'done') group.done += 1
        }
        return h('div', { className: 'ot-progress-detail', id: 'ot-progress-detail-' + project.id },
          h('div', { className: 'ot-progress-detail-block ot-progress-outcomes' },
            h('div', { className: 'ot-progress-detail-title' }, t('guide.outcomes')),
            outcomes.length
              ? h('div', { className: 'ot-progress-outcome-list' },
                outcomes.map(entry => h('div', { key: entry.id, className: 'ot-progress-outcome-item' },
                  h('span', { className: 'ot-progress-outcome-date' }, new Date(entry.at).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', { month: 'numeric', day: 'numeric' })),
                  h('p', null, entry.outcome))))
              : h('p', { className: 'ot-hint' }, t('guide.noOutcomes'))),
          h('div', { className: 'ot-progress-detail-block' },
            h('div', { className: 'ot-progress-detail-title' }, t('guide.stagePreview')),
            h('div', { className: 'ot-progress-stages' },
              renderProjectStage(t('workspace.task.kickoff'), stageValue(kickoff), stageOwner(kickoff)),
              renderProjectStage(t('guide.deliveryStage'), deliveryDone + '/' + delivery.length, t('guide.deliveryDone', { n: deliveryDone, total: delivery.length })),
              renderProjectStage(t('workspace.task.review'), stageValue(review), stageOwner(review)))),
          h('div', { className: 'ot-progress-detail-block' },
            h('div', { className: 'ot-progress-detail-title' }, t('guide.memberProgress')),
            memberGroups.size
              ? [...memberGroups.values()].map(group => {
                const member = group.id ? employees.find(employee => employee.id === group.id) : null
                return h('div', { key: group.id || group.name, className: 'ot-progress-member' },
                  member ? h(Avatar, { employee: member, size: 22 }) : h('span', { className: 'ot-progress-unassigned-dot' }),
                  h('span', { className: 'ot-progress-member-name' }, group.name),
                  h('span', { className: 'ot-progress-member-bar' }, h('i', { style: { width: Math.round(group.done / group.total * 100) + '%' } })),
                  h('span', { className: 'ot-progress-member-num' }, group.done + '/' + group.total))
              })
              : h('p', { className: 'ot-hint' }, t('guide.noTasks'))), renderCreatorFlow(project))
      }

      const renderProjectProgressRow = project => {
        const progress = projectProgressFor(project)
        const open = projectProgressId === project.id
        const memberNames = (project.memberIds || [])
          .map(id => employees.find(employee => employee.id === id))
          .filter(Boolean)
          .map(employee => employee.name)
        const acceptor = employees.find(employee => employee.id === project.acceptorId)
        return h('article', {
          key: project.id,
          id: 'ot-project-' + project.id,
          className: 'ot-progress-project',
          'data-open': open ? '' : undefined,
          'data-status': progress.status,
        },
          h('div', { className: 'ot-progress-head' },
            h('button', {
              type: 'button',
              className: 'ot-progress-toggle',
              'aria-expanded': open,
              'aria-controls': 'ot-progress-detail-' + project.id,
              onClick: () => openProjectProgress(project.id),
            },
              h('span', { className: 'ot-progress-title' },
                h('b', null, project.name || t('project.untitled')),
                h('small', null, (memberNames.length ? memberNames.join('、') : '—') + (acceptor ? ' · ' + t('project.acceptor') + ' ' + acceptor.name : ''))),
              h('span', { className: 'ot-progress-percent' }, progress.percent + '%')),
            h('div', { className: 'ot-progress-actions' },
              progress.started
                ? h(Btn, { small: true, icon: 'check', onClick: () => setTab('workspace') }, t('project.enterWorkspace'))
                : h(Btn, { small: true, tone: 'primary', icon: 'target', onClick: () => requestStartProject(project) }, t('project.start')),
              h(Btn, { small: true, icon: 'note', onClick: () => openMemo(project.id) }, t('memo.open')),
              h(Btn, { small: true, icon: 'sparkle', onClick: () => openFeedbackForProject(project.id, '') }, t('project.recordFeedback')),
              h('span', { className: 'ot-project-status', 'data-status': progress.status }, t('project.status.' + progress.status)))),
          h('div', { className: 'ot-progress-track', 'aria-hidden': true }, h('i', { style: { width: progress.percent + '%' } })),
          h('div', { className: 'ot-progress-facts' },
            h('span', null, progress.started ? t('guide.cycle', { n: progress.cycleDays }) : t('guide.cyclePending')),
            h('span', null, t('guide.startAt', { date: formatProjectDate(progress.startAt) })),
            h('span', null, t('guide.endAt', { date: formatProjectDate(progress.endAt) }))),
          open ? renderProjectDetail(project, progress) : null)
      }

      const renderParsePreview = parsed => h('div', { className: 'ot-parse-preview' },
        h('div', { className: 'ot-parse-head' },
          h(Icon, { name: 'sparkle', size: 14 }),
          h('b', null, t('feedback.detected')),
          h('span', null, t('feedback.detectedCount', { n: parsed.total }))),
        parsed.total
          ? h('div', { className: 'ot-parse-grid' },
            parsed.outcome ? h('div', { className: 'ot-parse-row', 'data-tone': 'violet' },
              h('b', null, t('feedback.toOutcome')), h('span', null, parsed.outcome)) : null,
            parsed.blockers ? h('div', { className: 'ot-parse-row', 'data-tone': 'rose' },
              h('b', null, t('feedback.toBlocker')), h('span', null, parsed.blockers)) : null,
            parsed.difficulties ? h('div', { className: 'ot-parse-row', 'data-tone': 'amber' },
              h('b', null, t('feedback.toDifficulty')), h('span', null, parsed.difficulties)) : null,
            parsed.changes ? h('div', { className: 'ot-parse-row', 'data-tone': 'blue' },
              h('b', null, t('feedback.toChange')), h('span', null, parsed.changes)) : null)
          : h('p', { className: 'ot-hint' }, t('feedback.none')))

      const projectView = h('div', { className: 'ot-pane ot-guide' },
        h('div', { className: 'ot-page-head' },
          h('div', null,
            h('div', { className: 'ot-page-kicker' }, t('guide.kicker')),
            h('h2', { className: 'ot-page-title' }, plan.name || t('match.untitled')),
            h('p', { className: 'ot-page-sub' }, t('guide.requirements', { n: plan.skills.length, size: plan.size }) + ' · ' + t('base.members', { n: baseTeam.length }))),
          h('div', { className: 'ot-page-actions' },
            h(Btn, { small: true, tone: 'primary', icon: 'edit', onClick: openDemandEditor }, t('demand.edit')),
            h(Btn, { small: true, icon: 'target', onClick: () => setTab('match') }, guideTop ? t('guide.openMatch') : t('guide.goMatch')),
            workspaceProjects.length ? h(Btn, { small: true, icon: 'check', onClick: () => setTab('workspace') }, t('workspace.title')) : null,
            h(Btn, { small: true, icon: 'note', onClick: () => openMemo(projectProgressId || '') }, t('memo.open')))),
        h('div', { className: 'ot-guide-hero' },
          h('div', { className: 'ot-guide-hero-main' },
            h('span', { className: 'ot-guide-kicker' }, t('guide.current')),
            h('div', { className: 'ot-guide-title' }, plan.name || t('match.untitled')),
            h('p', { className: 'ot-guide-desc' }, t('guide.requirements', { n: plan.skills.length, size: plan.size })),
            plan.skills.length
              ? h('div', { className: 'ot-chip-wrap ot-guide-skill-strip' },
                plan.skills.map(skill => h('span', {
                  key: skill.name,
                  className: 'ot-mini-chip',
                  title: t('guide.weight', { n: skill.weight }),
                }, skill.name + ' ≥Lv.' + skill.min)))
              : h('p', { className: 'ot-hint' }, t('match.reqEmpty'))),
          h('div', { className: 'ot-guide-hero-side' },
            guideTop ? h(React.Fragment, null,
              h('span', { className: 'ot-guide-side-label' }, t('guide.defaultTeam')),
              h('div', { className: 'ot-guide-score' },
                h('b', null, guideTop.score),
                h('span', null, t('match.score'))),
              h('p', { className: 'ot-guide-side-meta' }, t('guide.topMeta', {
                n: guideTop.team.length,
                coverage: Math.round(guideTop.coverage * 100),
              })),
              h('div', { className: 'ot-guide-team-config' },
                guideTop.team.map(member => h('div', { key: member.id, className: 'ot-guide-team-member' },
                  h(Avatar, { employee: member, size: 24 }),
                  h('div', null,
                    h('b', null, member.name),
                    h('small', null, member.role))))),
              guideTop.gaps && guideTop.gaps.length
                ? h('div', { className: 'ot-guide-gap-box' },
                  h('span', { className: 'ot-guide-gap-heading' }, t('guide.missingRoles')),
                  guideTop.gaps.map(gap => h('div', { key: gap.name, className: 'ot-guide-gap-item' },
                    h('b', null, t('guide.missingRole', { role: roleForGap(gap) })),
                    h('span', null, t('guide.gapRequirement', { skill: gap.name, min: gap.min, best: gap.best })))))
                : h('div', { className: 'ot-guide-covered' }, t('guide.covered')))
              : h(React.Fragment, null,
                h('span', { className: 'ot-guide-side-label' }, t('guide.defaultTeam')),
                h('p', { className: 'ot-guide-side-empty' }, t('guide.noTop'))))),
        dirty ? h('p', { className: 'ot-hint ot-warn ot-guide-dirty' }, t('match.dirty')) : null,
        statTiles,
        statPanel,
        projectCharts,
        h('section', { className: 'ot-warnings', style: { '--ot-section': '#e0932f' } },
          h('div', { className: 'ot-warnings-head' },
            h('div', null,
              h('div', { className: 'ot-h3' }, t('guide.warnings')),
              h('p', { className: 'ot-hint' }, t('guide.warningsHint'))),
            h('div', { className: 'ot-guide-card-tools' },
              h(ProjectSearchSelect, {
                projects: projects,
                value: alertProjectFilter,
                onChange: id => { setAlertProjectFilter(id); setAlertDetail(null) },
                placeholder: t('guide.filterProject'),
                listId: 'ot-alert-projects',
                fallback: t('project.untitled'),
              }),
              h('span', { className: 'ot-warning-total' }, t('guide.warningCount', { n: projectWarningCount })))),
          alertPanel),
        h('div', { className: 'ot-guide-stack' },
          h('section', { className: 'ot-guide-card ot-progress-card', style: { '--ot-section': '#4c7df0' } },
            h('div', { className: 'ot-guide-card-head' },
              h('div', null,
                h('div', { className: 'ot-h3' }, t('guide.progress')),
                h('p', { className: 'ot-hint' }, t('guide.progressHint'))),
              h('div', { className: 'ot-guide-card-tools' },
                h(ProjectSearchSelect, {
                  projects: projects,
                  value: progressProjectFilter,
                  onChange: setProgressProjectFilter,
                  placeholder: t('guide.filterProject'),
                  listId: 'ot-progress-projects',
                  fallback: t('project.untitled'),
                }),
                h('span', { className: 'ot-muted' }, t('guide.projectCount', { n: progressProjects.length })))),
            h('div', { className: 'ot-progress-summary' },
              h('div', { className: 'ot-progress-kpi' }, h('b', null, progressProjects.length), h('span', null, t('guide.totalProjects'))),
              h('div', { className: 'ot-progress-kpi' }, h('b', null, activeProjects), h('span', null, t('guide.activeProjects'))),
              h('div', { className: 'ot-progress-kpi' }, h('b', null, averageProgress + '%'), h('span', null, t('guide.avgProgress')))),
            progressProjects.length
              ? h('div', { className: 'ot-progress-list' }, progressProjects.map(renderProjectProgressRow))
              : h('div', { className: 'ot-guide-empty' },
                h(Icon, { name: 'org', size: 20 }),
                h('p', null, projects.length ? t('guide.noMatchingProjects') : t('guide.noProjects')),
                h('p', { className: 'ot-hint' }, projects.length ? t('guide.filterHint') : t('guide.noProjectsHint')))),
        ),
        h('p', { className: 'ot-footnote' }, t('footer.note')),
      )

      const workspaceView = h('div', { className: 'ot-pane ot-workspace' },
        h('div', { className: 'ot-page-head' },
          h('div', null,
            h('div', { className: 'ot-page-kicker' }, 'WORKSPACE'),
            h('h2', { className: 'ot-page-title' }, t('workspace.title')),
            h('p', { className: 'ot-page-sub' }, t('workspace.hint') + ' · ' + t('workspace.syncHint'))),
          h('span', { className: 'ot-page-count' }, t('workspace.count', { n: workspaceProjects.length }))),
        workspaceProjects.length
          ? h('div', { className: 'ot-workspace-list' },
            workspaceProjects.map(project => {
              const tasks = Array.isArray(project.tasks) ? project.tasks : []
              const done = tasks.filter(task => task.status === 'done').length
              const pct = tasks.length ? Math.round(done / tasks.length * 100) : 0
              const members = (project.memberIds || [])
                .map(id => employees.find(employee => employee.id === id))
                .filter(Boolean)
              const started = project.startedAt
                ? new Date(project.startedAt).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', { month: 'numeric', day: 'numeric' })
                : '—'
              return h('section', { key: project.id, className: 'ot-workspace-project' },
                h('div', { className: 'ot-workspace-head' },
                  h('div', { className: 'ot-workspace-title-wrap' },
                    h('h3', { className: 'ot-workspace-title' }, project.name || t('project.untitled')),
                    h('p', { className: 'ot-workspace-goal' }, project.goal || t('project.noGoal')),
                    project.workflow === 'fast'
                      ? h('div', { className: 'ot-workflow-inline' },
                        h('span', { className: 'ot-workflow-tag' }, t('workflow.fast')),
                        h('span', { className: 'ot-hint' }, t('workflow.fastOmitted')))
                      : null),
                  h('div', { className: 'ot-workspace-progress' },
                    h('div', { className: 'ot-workspace-progress-num' }, h('b', null, pct + '%'), h('span', null, t('workspace.progress', { done, total: tasks.length }))),
                    h('div', { className: 'ot-workspace-track', 'aria-hidden': true }, h('i', { style: { width: pct + '%' } })))),
                h('div', { className: 'ot-workspace-meta' },
                  h('div', { className: 'ot-workspace-members' },
                    members.map(member => h('span', { key: member.id, className: 'ot-workspace-person' },
                      h(Avatar, { employee: member, size: 22 }), member.name))),
                  h('span', { className: 'ot-workspace-started' }, t('workspace.startedAt', { date: started }))),
                h('div', { className: 'ot-task-list' },
                  tasks.map(task => h('div', {
                    key: task.id,
                    className: 'ot-task',
                    'data-status': task.status,
                  },
                    h('span', { className: 'ot-task-dot', 'aria-hidden': true }),
                    h('button', {
                      type: 'button',
                      className: 'ot-task-open',
                      'aria-label': t('workspace.chatOpen', { title: task.title }),
                      onClick: () => void openTaskConversation(project, task),
                    },
                      h('span', { className: 'ot-task-title' }, task.title, h(Icon, { name: 'arrow', size: 11 })),
                      h('span', { className: 'ot-task-assignee' }, (task.assigneeName || t('workspace.unassigned')) + ' · ' + t('workspace.chatHint'))),
                    h('button', {
                      type: 'button',
                      className: 'ot-task-status',
                      'aria-label': t('workspace.toggle', { title: task.title, status: t('workspace.task.' + task.status) }),
                      onClick: () => toggleTask(project.id, task.id),
                    }, t('workspace.task.' + task.status))))),
                renderCreatorFlow(project),
                h('div', { className: 'ot-workspace-foot' },
                  h('span', { className: 'ot-hint' }, t('workspace.taskHint')),
                  h(Btn, { small: true, onClick: () => setTab('project') }, t('workspace.back'))))
            }))
          : h('div', { className: 'ot-empty ot-workspace-empty' },
            h(Icon, { name: 'check', size: 30 }),
            h('p', null, t('workspace.empty')),
            h('p', { className: 'ot-muted' }, t('workspace.emptyHint')),
            h(Btn, { small: true, icon: 'chart', onClick: () => setTab('project') }, t('workspace.back'))),
      )

      const poolUnassigned = requirementPool.filter(item => !projects.some(project =>
        (project.requirements || []).some(requirement => normalizeFeatureName(requirement.name) === normalizeFeatureName(item.name))))
      const poolProjectList = projects.map(project => {
        const requirements = Array.isArray(project.requirements) ? project.requirements : []
        const expanded = poolExpandedProject === project.id
        const tasks = Array.isArray(project.tasks) ? project.tasks : []
        const done = tasks.filter(task => task.status === 'done').length
        const status = !project.startedAt ? 'notStarted' : ((project.feedback || []).length ? 'reviewed' : 'active')
        const options = requirementPool.filter(item => !requirements.some(requirement =>
          normalizeFeatureName(requirement.name) === normalizeFeatureName(item.name)))
        return h('article', { key: project.id, className: 'ot-pool-project', 'data-on': expanded ? '' : undefined },
          h('button', {
            type: 'button', className: 'ot-pool-project-head', 'aria-expanded': expanded,
            onClick: () => setPoolExpandedProject(previous => previous === project.id ? '' : project.id),
          },
            h('div', { className: 'ot-pool-project-main' },
              h('div', { className: 'ot-pool-project-title' },
                h('b', null, project.name || t('project.untitled')),
                project.workflow === 'fast' ? h('span', { className: 'ot-workflow-tag' }, t('workflow.fast')) : null,
                h('span', { className: 'ot-pool-project-status', 'data-status': status }, t('project.status.' + status))),
              h('p', { className: 'ot-pool-project-goal' }, project.goal || t('project.noGoal')),
              h('div', { className: 'ot-pool-project-meta' },
                h('span', null, t('pool.projectReqCount', { n: requirements.length })),
                h('span', null, t('pool.projectMembers', { n: (project.memberIds || []).length })),
                tasks.length ? h('span', null, t('pool.projectProgress', { done, total: tasks.length })) : null)),
            h('span', { className: 'ot-pool-project-chevron' }, h(Icon, { name: 'arrow', size: 14 }))),
          expanded ? h('div', { className: 'ot-pool-project-body' },
            requirements.length
              ? h('div', { className: 'ot-pool-req-list' }, requirements.map(requirement => {
                const inPlan = plan.skills.some(skill => normalizeFeatureName(skill.name) === normalizeFeatureName(requirement.name))
                const poolItem = requirementPool.find(item => normalizeFeatureName(item.name) === normalizeFeatureName(requirement.name)) || null
                const weight = poolItem ? poolItem.weight : (requirement.weight || 2)
                return h('div', { key: requirement.name, className: 'ot-pool-req' },
                  h('div', { className: 'ot-pool-req-main' },
                    h('div', { className: 'ot-pool-req-title' },
                      h('b', null, requirement.name),
                      inPlan ? h('span', { className: 'ot-pool-badge' }, t('pool.inPlanBadge')) : null,
                      poolItem ? null : h('span', { className: 'ot-pool-badge ot-pool-badge-soft' }, t('pool.projectOnlyBadge'))),
                    h('div', { className: 'ot-pool-req-meta' },
                      h('span', null, t('pool.levelWeight', { min: requirement.min, weight })),
                      poolItem && poolItem.note ? h('span', { className: 'ot-pool-req-note' }, poolItem.note) : null)),
                  h('div', { className: 'ot-pool-req-actions' },
                    h(Btn, {
                      small: true, disabled: inPlan,
                      onClick: () => referencePoolToPlan(poolItem || { name: requirement.name, min: requirement.min, weight }),
                    }, inPlan ? t('pool.inPlan') : t('pool.addPlan')),
                    poolItem ? h('button', {
                      type: 'button', className: 'ot-icon-btn',
                      title: t('pool.delete'), 'aria-label': t('pool.delete') + ' ' + requirement.name,
                      onClick: () => removePoolRequirement(poolItem.id),
                    }, h(Icon, { name: 'close', size: 12 })) : null))
              }))
              : h('p', { className: 'ot-hint' }, t('pool.projectNoReq')),
            options.length ? h('div', { className: 'ot-pool-add-to-project' },
              h('span', { className: 'ot-hint' }, t('pool.addFromPool')),
              h('select', {
                className: 'ot-select ot-select-sm', value: '',
                'aria-label': t('pool.addFromPool'),
                onChange: event => {
                  const item = requirementPool.find(row => row.id === event.target.value)
                  if (item) referencePoolToProject(item, project)
                  event.target.value = ''
                },
              },
                h('option', { value: '' }, t('pool.addProjectPlaceholder')),
                options.map(item => h('option', { key: item.id, value: item.id }, item.name + ' · Lv.' + item.min)))) : null,
            h('div', { className: 'ot-pool-project-actions' },
              h('button', {
                type: 'button', className: 'ot-link-btn',
                onClick: () => { setProjectProgressId(project.id); setTab('project') },
              }, t('pool.openProject')))) : null)
      })

      const poolView = h('div', { className: 'ot-pane ot-pool' },
        h('div', { className: 'ot-page-head' },
          h('div', null,
            h('div', { className: 'ot-page-kicker' }, 'REQUIREMENT POOL'),
            h('h2', { className: 'ot-page-title' }, t('pool.title')),
            h('p', { className: 'ot-page-sub' }, t('pool.hint'))),
          h('span', { className: 'ot-page-count' }, t('pool.summaryCount', { projects: projects.length, n: requirementPool.length }))),
        h('section', { className: 'ot-pool-add' },
          h('div', { className: 'ot-pool-add-grid' },
            h('label', { className: 'ot-pool-field ot-pool-name' },
              h('span', null, t('pool.name')),
              h('input', {
                className: 'ot-input',
                value: poolName,
                placeholder: t('pool.namePlaceholder'),
                onChange: event => setPoolName(event.target.value),
                onKeyDown: event => { if (event.key === 'Enter') { event.preventDefault(); addPoolRequirement() } },
              })),
            h('label', { className: 'ot-pool-field' },
              h('span', null, t('pool.min')),
              h('select', { className: 'ot-select', value: poolMin, onChange: event => setPoolMin(event.target.value) },
                [1, 2, 3, 4, 5].map(value => h('option', { key: value, value }, 'Lv.' + value)))),
            h('label', { className: 'ot-pool-field' },
              h('span', null, t('pool.weight')),
              h('select', { className: 'ot-select', value: poolWeight, onChange: event => setPoolWeight(event.target.value) },
                [1, 2, 3].map(value => h('option', { key: value, value }, String(value))))),
            h('label', { className: 'ot-pool-field ot-pool-note' },
              h('span', null, t('pool.note')),
              h('input', {
                className: 'ot-input',
                value: poolNote,
                placeholder: t('pool.notePlaceholder'),
                onChange: event => setPoolNote(event.target.value),
              })),
            h('div', { className: 'ot-pool-add-action' },
              h(Btn, { small: true, tone: 'primary', icon: 'plus', onClick: addPoolRequirement }, t('pool.add')))),
          poolStatus ? h('p', { className: 'ot-hint ' + (poolStatusTone === 'bad' ? 'ot-bad' : 'ot-good'), role: 'status' }, poolStatus) : null),
        projects.length
          ? h('div', { className: 'ot-pool-projects' },
            h('div', { className: 'ot-pool-section-head' },
              h('div', { className: 'ot-h3' }, t('pool.byProjectTitle')),
              h('p', { className: 'ot-hint' }, t('pool.byProjectHint'))),
            poolProjectList)
          : h('div', { className: 'ot-empty ot-pool-empty' },
            h(Icon, { name: 'grid', size: 30 }),
            h('p', null, t('pool.noProjectGroups')),
            h('p', { className: 'ot-muted' }, t('pool.noProjectHint')),
            h(Btn, { small: true, icon: 'target', onClick: () => setTab('match') }, t('pool.goMatch'))),
        poolUnassigned.length
          ? h('section', { className: 'ot-pool-unassigned' },
            h('div', { className: 'ot-pool-unassigned-head' },
              h('div', null,
                h('div', { className: 'ot-h3' }, t('pool.unassignedTitle')),
                h('p', { className: 'ot-hint' }, t('pool.unassignedHint'))),
              projects.length ? h('div', { className: 'ot-pool-toolbar' },
                h('span', { className: 'ot-pool-toolbar-label' }, t('pool.referenceTarget')),
                h('select', {
                  className: 'ot-select',
                  value: selectedPoolProject ? selectedPoolProject.id : '',
                  onChange: event => setPoolProjectId(event.target.value),
                  'aria-label': t('pool.referenceTarget'),
                }, projects.map(project => h('option', { key: project.id, value: project.id }, project.name || t('project.untitled'))))) : null),
            h('div', { className: 'ot-pool-list' },
              poolUnassigned.map(item => {
                const inPlan = plan.skills.some(skill => skill.name === item.name)
                return h('article', { key: item.id, className: 'ot-pool-item' },
                  h('div', { className: 'ot-pool-item-main' },
                    h('div', { className: 'ot-pool-item-title' },
                      h('b', null, item.name),
                      inPlan ? h('span', { className: 'ot-pool-badge' }, t('pool.inPlanBadge')) : null),
                    h('div', { className: 'ot-pool-item-meta' },
                      h('span', null, t('pool.levelWeight', { min: item.min, weight: item.weight }))),
                    item.note ? h('p', { className: 'ot-pool-item-note' }, item.note) : null),
                  h('div', { className: 'ot-pool-item-actions' },
                    h(Btn, { small: true, disabled: inPlan, onClick: () => referencePoolToPlan(item) },
                      inPlan ? t('pool.inPlan') : t('pool.addPlan')),
                    h(Btn, { small: true, disabled: !selectedPoolProject, onClick: () => referencePoolToProject(item) }, t('pool.addProject')),
                    h('button', {
                      type: 'button', className: 'ot-icon-btn', 'aria-label': t('pool.delete') + ' ' + item.name,
                      onClick: () => removePoolRequirement(item.id),
                    }, h(Icon, { name: 'close', size: 13 })))) })) ) : null,
      )

      /* ---------------------------------------------------------------- org */

      function renderOrg() {
        if (!activeTeam) {
          return h('div', { className: 'ot-empty' }, h(Icon, { name: 'org', size: 28 }), h('p', null, t('org.empty')))
        }
        const teamSkills = new Map()
        for (const member of activeTeam.members) {
          for (const skill of member.skills) {
            if (!teamSkills.has(skill.name)) teamSkills.set(skill.name, { name: skill.name, levels: [], holders: 0 })
            const row = teamSkills.get(skill.name)
            row.levels.push(skill.level)
            if (skill.level >= 3) row.holders += 1
          }
        }
        const coverage = [...teamSkills.values()]
          .map(row => ({
            ...row,
            avg: row.levels.reduce((sum, level) => sum + level, 0) / row.levels.length,
          }))
          .sort((a, b) => b.holders - a.holders || b.avg - a.avg)
        const risks = coverage.filter(row => row.holders === 1)
        const matrix = skillNames.map(name => {
          const cells = teams.map(team => team.members.filter(member => employeeLevel(member, name) > 0).length)
          return { name, cells, max: Math.max(1, ...cells) }
        })
        const teamCapacity = Math.round(activeTeam.members.reduce((sum, member) => sum + member.available, 0) / 100 * 10) / 10

        const tree = h('aside', { className: 'ot-tree' },
          org.map(dept => h('div', { key: dept.name, className: 'ot-tree-dept' },
            h('div', { className: 'ot-tree-dept-name' },
              h('span', { className: 'ot-tree-dept-label' },
                h('i', { className: 'ot-tree-dept-dot', style: { '--ot-dept': deptColor(dept.name) } }),
                dept.name),
              h('span', { className: 'ot-tree-dept-count' }, dept.teams.length)),
            dept.teams.map(team => h('button', {
              key: team.name,
              type: 'button',
              className: 'ot-tree-team',
              'data-team-name': team.name,
              'data-on': team.name === activeTeam.name ? '' : undefined,
              'data-drag-over': dragOverTeam === team.name ? '' : undefined,
              onClick: () => setOrgTeamName(team.name),
              onDragOver: event => {
                event.preventDefault()
                event.dataTransfer.dropEffect = 'move'
                setDragOverTeam(team.name)
              },
              onDragLeave: () => setDragOverTeam(previous => previous === team.name ? '' : previous),
              onDrop: event => {
                event.preventDefault()
                const employeeId = event.dataTransfer.getData('text/plain') || draggingEmployeeId
                moveEmployeeToTeam(employeeId, team.name)
              },
            },
              h('span', null, team.name),
              h('span', { className: 'ot-tree-count' }, team.members.length))))))

        const head = h('div', { className: 'ot-team-head' },
          h('div', null,
            h('div', { className: 'ot-h2' }, activeTeam.name),
            h('div', { className: 'ot-muted' }, activeTeam.dept + ' · ' + t('org.members', { n: activeTeam.members.length }))),
          h('div', { className: 'ot-team-stats' },
            h('span', null, h('b', null, teamCapacity), ' ', t('stat.capacityUnit')),
            h('span', null, h('b', null, coverage.length), ' ', t('stat.skills')),
            h('span', null, h('b', null, risks.length), ' ', t('org.singlePoint'))))

        const roster = h('div', { className: 'ot-roster' },
          activeTeam.members.map(member => h('div', {
            key: member.id,
            className: 'ot-roster-row',
            draggable: true,
            'data-employee-id': member.id,
            'data-dragging': draggingEmployeeId === member.id ? '' : undefined,
            style: { '--ot-dept': deptColor(member.dept) },
            onDragStart: event => {
              event.dataTransfer.setData('text/plain', member.id)
              event.dataTransfer.effectAllowed = 'move'
              setDraggingEmployeeId(member.id)
            },
            onDragEnd: () => {
              setDraggingEmployeeId('')
              setDragOverTeam('')
            },
          },
            h(Avatar, { employee: member, size: 30 }),
            h('div', { className: 'ot-roster-id' },
              h('div', { className: 'ot-roster-name' }, member.name,
                member.lead ? h('span', { className: 'ot-lead' }, t('employee.lead')) : null),
              h('div', { className: 'ot-role' }, member.role)),
            h('div', { className: 'ot-roster-skills' },
              member.skills.slice(0, 3).map(skill => h(SkillChip, { key: skill.name, skill }))),
            h(Availability, { value: member.available, label: t('org.capacity') }),
            h('button', {
              type: 'button',
              className: 'ot-link-btn',
              onClick: () => { setSelectedId(member.id); setTab('talent') },
            }, t('org.openProfile')))))

        const coverageBlock = h('section', { className: 'ot-block' },
          h('div', { className: 'ot-h3' }, t('org.teamSkills')),
          h('p', { className: 'ot-hint' }, t('org.teamSkillsHint')),
          h('div', { className: 'ot-cov-list' },
            coverage.slice(0, 12).map(row => h('div', { key: row.name, className: 'ot-cov-row' },
              h('span', { className: 'ot-cov-name' }, row.name),
              h('span', { className: 'ot-cov-track' },
                h('i', { style: { width: Math.round(row.avg / 5 * 100) + '%' } })),
              h('span', { className: 'ot-cov-num' }, t('org.members', { n: row.holders }))))))

        const riskBlock = h('section', { className: 'ot-block' },
          h('div', { className: 'ot-h3' }, t('org.singlePoint')),
          h('p', { className: 'ot-hint' }, t('org.singlePointHint')),
          risks.length
            ? h('div', { className: 'ot-risk-list' }, risks.map(row => h('div', { key: row.name, className: 'ot-risk' },
              h(Icon, { name: 'alert', size: 14 }),
              h('span', null, row.name),
              h('span', { className: 'ot-risk-count' }, 'Lv.' + Math.round(row.avg)))))
            : h('p', { className: 'ot-good' }, t('org.noRisk')))

        const matrixTable = h('table', { className: 'ot-matrix' },          h('thead', null, h('tr', null,
            h('th', { className: 'ot-matrix-skill' }, ''),
            teams.map(team => h('th', { key: team.name, title: team.name }, team.name)))),
          h('tbody', null, matrix.map(row => h('tr', { key: row.name },
            h('th', { scope: 'row' }, row.name),
            row.cells.map((count, index) => h('td', {
              key: teams[index].name,
              title: teams[index].name + ' · ' + row.name + ': ' + count,
              style: count ? { background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) ' + Math.round(count / row.max * 46) + '%, transparent)' } : undefined,
            }, count || '—'))))))

        const matrixBlock = h('section', { className: 'ot-block' },
          h('div', { className: 'ot-h3' }, t('org.matrix')),
          h('p', { className: 'ot-hint' }, t('org.matrixHint')),
          h('div', { className: 'ot-matrix-wrap' }, matrixTable))

        return h('div', { className: 'ot-pane ot-org' },
          tree,
          h('div', { className: 'ot-org-main' },
            h('section', { className: 'ot-block' }, head, h('p', { className: 'ot-hint' }, t('org.dragHint')), roster),
            h('div', { className: 'ot-two-col' }, coverageBlock, riskBlock),
            matrixBlock))
      }

      const orgView = renderOrg()

      /* --------------------------------------------------------------- match */

      const baseTeamPanel = h('section', { className: 'ot-base-team ot-block' },
        h('div', { className: 'ot-base-head' },
          h('div', null,
            h('div', { className: 'ot-h3' }, t('base.title')),
            h('p', { className: 'ot-hint' }, t('base.hint'))),
          h('span', { className: 'ot-base-count' }, t('base.members', { n: baseTeam.length }))),
        baseTeam.length
          ? h('div', { className: 'ot-base-list' }, baseTeam.map(member => h('div', { key: member.id, className: 'ot-base-member' },
            h(Avatar, { employee: member, size: 24 }),
            h('div', { className: 'ot-base-member-id' },
              h('b', null, member.name),
              h('small', null, member.role)),
            h('button', {
              type: 'button',
              className: 'ot-icon-btn',
              'aria-label': t('base.remove', { name: member.name }),
              onClick: () => updateBaseTeam((data.baseTeamIds || []).filter(id => id !== member.id)),
            }, h(Icon, { name: 'close', size: 12 })))))
          : h('p', { className: 'ot-hint ot-base-empty' }, t('base.empty')),
        h('div', { className: 'ot-base-add' },
          h('select', {
            className: 'ot-select',
            value: '',
            'aria-label': t('base.add'),
            onChange: event => {
              if (!event.target.value) return
              updateBaseTeam([...(data.baseTeamIds || []), event.target.value])
              event.target.value = ''
            },
          },
            h('option', { value: '' }, t('base.add')),
            employees.filter(employee => !baseTeam.some(member => member.id === employee.id))
              .map(employee => h('option', { key: employee.id, value: employee.id }, employee.name + ' · ' + employee.role))),
          h(Btn, { small: true, onClick: () => updateBaseTeam([]), disabled: !baseTeam.length }, t('base.clear')),
          topResult ? h(Btn, {
            small: true,
            icon: 'users',
            onClick: () => updateBaseTeam(topResult.team.map(member => member.id)),
          }, t('base.fromCurrent')) : null))

      const planCard = h('section', { className: 'ot-plan ot-block' },
        h('div', { className: 'ot-plan-head' },
          h('div', { className: 'ot-h3' }, t('match.formTitle')),
          h('span', { className: 'ot-muted', title: t('match.formula') }, t('match.formula'))),
        h('div', { className: 'ot-plan-fields' },
          h('label', { className: 'ot-field' },
            h('span', { className: 'ot-field-label' }, t('match.name')),
            h('input', {
              id: 'ot-plan-name',
              className: 'ot-input', value: plan.name, placeholder: t('match.namePlaceholder'),
              onChange: event => updatePlan({ name: event.target.value }),
            })),
          h('label', { className: 'ot-field' },
            h('span', { className: 'ot-field-label' }, t('match.brief')),
            h('textarea', {
              className: 'ot-textarea ot-brief', rows: 2,
              value: plan.goal || '',
              placeholder: t('match.briefPlaceholder'),
              onChange: event => updatePlan({ goal: event.target.value }),
            })),
          h('div', { className: 'ot-plan-grid' },
            h('label', { className: 'ot-field' },
              h('span', { className: 'ot-field-label' }, t('match.size')),
              h('input', {
                className: 'ot-input', type: 'number', min: 2, max: 8, value: plan.size,
                onChange: event => updatePlan({ size: clamp(Number(event.target.value) || 4, 2, 8) }),
              })),
            h('label', { className: 'ot-field' },
              h('span', { className: 'ot-field-label' }, t('match.maxPerTeam')),
              h('input', {
                className: 'ot-input', type: 'number', min: 1, max: 4, value: plan.maxPerTeam,
                onChange: event => updatePlan({ maxPerTeam: clamp(Number(event.target.value) || 2, 1, 4) }),
              })),
            h('label', { className: 'ot-field' },
              h('span', { className: 'ot-field-label' }, t('match.stage')),
              h('select', {
                className: 'ot-select',
                title: plan.stage === 'auto' ? t('match.stageAuto', { stage: stageLabel(resolvedStage) }) : t('match.stageHint'),
                value: plan.stage || 'auto',
                onChange: event => updatePlan({ stage: event.target.value }),
              }, stageOptions.map(value => h('option', { key: value, value }, value === 'auto'
                ? t('match.stage.auto') + ' · ' + stageLabel(resolvedStage)
                : stageLabel(value))))),
            h('label', { className: 'ot-field' },
              h('span', { className: 'ot-field-label' }, t('match.workflow')),
              h('select', {
                className: 'ot-select', title: t('match.workflowHint'),
                value: plan.workflow || 'standard',
                onChange: event => updatePlan({ workflow: event.target.value }),
              }, WORKFLOW_IDS.map(value => h('option', { key: value, value }, t('match.workflow.' + value))))))),
        h('div', { className: 'ot-skills-head' },
          h('span', { className: 'ot-field-label' }, t('match.skills')),
          h('button', {
            type: 'button',
            className: 'ot-link-btn',
            onClick: addSkill,
            disabled: !remainingSkills.length,
            title: remainingSkills.length ? t('match.addSkill') : t('match.noMoreSkills'),
          }, '+ ' + t('match.addSkill'))),
        h('div', { className: 'ot-req-head-row', 'aria-hidden': true },
          h('span', null, t('match.skillColumn')),
          h('span', null, t('match.skillLevel')),
          h('span', null, t('match.weight')),
          h('span')),
        h('div', { className: 'ot-req-list' },
          plan.skills.map((skill, index) => h('div', { key: index, className: 'ot-req' },
            h('select', {
              className: 'ot-select ot-req-name', value: skill.name,
              'aria-label': t('match.skills'),
              onChange: event => updateSkill(index, { name: event.target.value }),
            }, planSkillNames.map(name => h('option', { key: name, value: name }, name))),
            h('select', {
              className: 'ot-select ot-req-min', value: skill.min,
              'aria-label': t('match.skillLevel'),
              onChange: event => updateSkill(index, { min: Number(event.target.value) }),
            }, [1, 2, 3, 4, 5].map(level => h('option', { key: level, value: level }, 'Lv.' + level))),
            h('select', {
              className: 'ot-select ot-req-weight', value: skill.weight,
              'aria-label': t('match.weight'),
              onChange: event => updateSkill(index, { weight: Number(event.target.value) }),
            }, [1, 2, 3].map(weight => h('option', { key: weight, value: weight }, String(weight)))),
            h('button', {
              type: 'button', className: 'ot-icon-btn ot-icon-btn-sm', 'aria-label': t('common.remove'),
              onClick: () => removeSkill(index),
            }, h(Icon, { name: 'close', size: 13 })))),
        h(RequirementIntel, {
          analysis: planIntelligence,
          gaps: planRequirementGaps,
          plan,
          t,
          onApplyGaps: applyRequirementGaps,
          onApplyFast: applyFastWorkflow,
          onAutoCreate: autoCreateFromIntel,
        }),
        baseTeamPanel,
        h(Btn, { tone: 'primary', icon: 'target', block: true, onClick: () => run(true), disabled: !plan.skills.length },
          t('match.run')),
        h('div', { className: 'ot-history' },
          h('div', { className: 'ot-h3' }, t('match.saved')),
          history.length
            ? history.map((entry, index) => h('button', {
              key: index, type: 'button', className: 'ot-history-row', onClick: () => loadHistory(entry),
            },
              h('span', { className: 'ot-history-name' }, entry.name),
              h('span', { className: 'ot-history-meta' }, entry.size + ' ' + t('match.peopleUnit') + ' · ' + t('match.historyScore', { n: entry.score })),
              h('span', { className: 'ot-history-time' }, formatTime(entry.ts))))
            : h('p', { className: 'ot-muted' }, t('match.none')))),
        h('p', { className: 'ot-footnote' }, t('footer.note')),
      )

      const renderResult = (resultItem, index) => {
        const open = expanded === index
        const impact = orgImpact(resultItem.team, employees)
        const backups = backupCandidates(resultItem, employees)
        const members = resultItem.team.map(member => {
          const covers = resultItem.requirements
            .filter(requirement => {
              const providerIds = resultItem.providers[requirement.name] || []
              return providerIds.includes(member.id) && employeeLevel(member, requirement.name) >= requirement.min
            })
            .map(requirement => requirement.name)
          return { member, covers }
        })
        const solo = resultItem.requirements
          .map(requirement => {
            const holders = resultItem.team.filter(member => employeeLevel(member, requirement.name) >= requirement.min)
            return holders.length === 1 ? { name: requirement.name, min: requirement.min, member: holders[0] } : null
          })
          .filter(Boolean)
        const improvements = buildMatchImprovements(resultItem, employees, locale)
        const culturalReadiness = analyzeCulturalReadiness(activeProjectPlan, resultItem.team, employees)
        return h('article', { key: index, className: 'ot-result', 'data-on': open ? '' : undefined },
          h('div', { className: 'ot-result-head' },
            h('span', { className: 'ot-rank', 'data-rank': index + 1 }, index + 1),
            h('div', { className: 'ot-score', 'data-tone': scoreTone(resultItem.score) },
              h('span', { className: 'ot-score-ring', style: { '--ot-p': resultItem.score } },
                h('span', { className: 'ot-score-inner' },
                  h('b', null, resultItem.score),
                  h('span', null, t('match.score'))))),
            h('div', { className: 'ot-result-title' },
              h('div', { className: 'ot-result-name' }, t('match.bestTeam')),
              h('div', { className: 'ot-avatars' },
                resultItem.team.map(member => h(Avatar, { key: member.id, employee: member, size: 26 })),
                h('span', { className: 'ot-result-meta' }, resultItem.team.map(member => member.name).join('、'))),
              h('div', { className: 'ot-muted' },
                resultItem.team.length + ' ' + t('match.peopleUnit') + ' · ' +
                t('match.coverage') + ' ' + Math.round(resultItem.coverage * 100) + '% · ' +
                t('match.teamCount', { n: Object.keys(resultItem.deptCounts).length }))),
            h('button', {
              type: 'button', className: 'ot-link-btn ot-result-toggle',
              onClick: () => setExpanded(open ? -1 : index),
              'aria-expanded': open,
            }, open ? t('match.hideMembers') : t('match.showMembers'))),
          h('div', { className: 'ot-breakdown' },
            [
              [t('match.coverage'), resultItem.coverage, '#8b5cf6'],
              [t('match.depth'), resultItem.depth, '#4c7df0'],
              [t('match.availability'), resultItem.availability, '#17a398'],
              [t('match.balance'), resultItem.balance, '#e0932f'],
              [t('match.synergy'), resultItem.synergy, '#e05a7d'],
            ].map(row => h('div', { key: row[0], className: 'ot-bd-row', style: { '--ot-dim': row[2] } },
              h('span', { className: 'ot-bd-label' }, row[0]),
              h('span', { className: 'ot-bd-track' }, h('i', { style: { width: Math.round(clamp(row[1], 0, 1) * 100) + '%' } })),
              h('span', { className: 'ot-bd-num' }, Math.round(clamp(row[1], 0, 1) * 100) + '%')))),
          h('div', { className: 'ot-gaps', 'data-warn': resultItem.gaps.length ? '' : undefined },
            h('span', { className: 'ot-gap-label' }, t('match.gaps')),
            resultItem.gaps.length
              ? resultItem.gaps.map(gap => h('span', { key: gap.name, className: 'ot-gap' },
                h(Icon, { name: 'alert', size: 12 }), t('match.gapItem', { skill: gap.name, min: gap.min, best: gap.best })))
              : h('span', { className: 'ot-good' }, t('match.noGaps'))),
          solo.length ? h('div', { className: 'ot-gaps', 'data-warn': '' },
            h('span', { className: 'ot-gap-label' }, t('org.singlePoint')),
            solo.map(row => h('span', { key: row.name, className: 'ot-gap' },
              h(Icon, { name: 'alert', size: 12 }), row.name + ' · ' + row.member.name))) : null,
          culturalReadiness ? h(CulturalReadiness, {
            readiness: culturalReadiness,
            t,
            onApply: () => applyCulturalGaps(culturalReadiness),
            onAutoCreate: () => autoCreateFromReadiness(culturalReadiness),
            onTalent: member => { setSelectedId(member.id); setTab('talent') },
          }) : null,
          improvements && (!improvements.depth.met || !improvements.synergy.met)
            ? h(ImprovementPlan, {
              improvements,
              t,
              onPlan: openPlan,
              onTalent: member => { setSelectedId(member.id); setTab('talent') },
              onOneClick: resolveMatchImprovements,
            })
            : null,
          open ? h('div', { className: 'ot-result-body' },
            h('div', { className: 'ot-table-wrap' },
              h('table', { className: 'ot-table' },
                h('thead', null, h('tr', null,
                  h('th', null, t('match.member')),
                  h('th', null, t('match.role')),
                  h('th', null, t('match.team')),
                  h('th', null, t('match.capacity')))),
                h('tbody', null, members.map((row, memberIndex) => h('tr', { key: row.member.id },
                  h('td', null, h('span', { className: 'ot-table-person' },
                    h(Avatar, { employee: row.member, size: 24 }), row.member.name,
                    resultItem.baseCount ? h('span', {
                      className: 'ot-member-tag',
                      'data-kind': memberIndex < resultItem.baseCount ? 'base' : 'new',
                    }, t(memberIndex < resultItem.baseCount ? 'base.baseTag' : 'base.newTag')) : null)),
                  h('td', null, h('span', { className: 'ot-chip-wrap' },
                    row.covers.length
                      ? row.covers.map(name => h('span', { key: name, className: 'ot-mini-chip' }, name))
                      : h('span', { className: 'ot-muted' }, '—'))),
                  h('td', null, row.member.team),
                  h('td', null, row.member.available + '%')))))),
            h('div', { className: 'ot-impact' },
              h('div', { className: 'ot-h3' }, t('match.impact')),
              h('p', { className: 'ot-hint' }, t('match.impactHint')),
              impact.map(row => h('div', { key: row.team, className: 'ot-impact-row' },
                h('span', { className: 'ot-impact-name' }, row.team),
                h('span', { className: 'ot-impact-bar' }, h('i', { style: { width: row.afterPct + '%' } })),
                h('span', { className: 'ot-impact-num' + (row.afterPct < 50 ? ' ot-warn' : '') }, row.afterPct + '%'),
                h('span', { className: 'ot-muted' }, t('match.impactWarn', { team: row.team, n: row.drawnPct }))))),
            backups.length && resultItem.gaps.length ? h('div', { className: 'ot-impact' },
              h('div', { className: 'ot-h3' }, t('match.backup')),
              h('p', { className: 'ot-hint' }, t('match.backupHint')),
              h('div', { className: 'ot-chip-wrap' }, backups.map(row => h('button', {
                key: row.employee.id, type: 'button', className: 'ot-backup',
                onClick: () => { setSelectedId(row.employee.id); setTab('talent') },
              }, h(Icon, { name: 'plus', size: 12 }), row.employee.name + ' · ' + row.employee.team)))) : null,
          ) : null,
        )
      }

      const projectPanel = topResult ? (() => {
        const projectAcceptor = activeProjectPlan.workflow === 'fast'
          ? null
          : (savedProject && savedProject.acceptorId
            ? employees.find(employee => employee.id === savedProject.acceptorId)
            : chooseAcceptor(topResult.team.map(member => member.id)))
        return h('section', { className: 'ot-project' },
        h('div', { className: 'ot-project-head' },
          h('div', null,
            h('div', { className: 'ot-h3' }, t('project.title')),
            h('p', { className: 'ot-hint' }, t('project.hint'))),
          h('span', { className: 'ot-project-status', 'data-status': projectStatus }, t('project.status.' + projectStatus))),
        savedProject && Array.isArray(savedProject.tasks) && savedProject.tasks.length
          ? (() => {
            const taskDone = savedProject.tasks.filter(task => task.status === 'done').length
            return h('div', { className: 'ot-project-stage' },
              h('span', { className: 'ot-stage-chip' }, t('match.stageResult', { stage: stageLabel(projectStageFor(savedProject)) })),
              h('span', { className: 'ot-project-taskmeta' }, t('match.taskProgress', { done: taskDone, total: savedProject.tasks.length })))
          })()
          : null,
        activeProjectPlan.workflow === 'fast'
          ? h('div', { className: 'ot-workflow-inline' },
            h('span', { className: 'ot-workflow-tag' }, t('workflow.fast')),
            h('span', { className: 'ot-hint' }, t('workflow.fastOmitted')))
          : null,
        h('div', { className: 'ot-project-meta' },
          h('label', { className: 'ot-project-field' },            h('span', null, t('project.name')),
            h('input', {
              className: 'ot-input',
              value: projectNameValue,
              placeholder: defaultProjectName,
              onChange: event => setProjectName(event.target.value),
            })),
          h('div', { className: 'ot-project-field' },
            h('span', null, t('project.goal')),
            h('p', null, activeProjectPlan.goal || activeProjectPlan.name || t('project.noGoal')))),
        h('div', { className: 'ot-project-members' },
          projectMembers.map(row => h('div', { key: row.member.id, className: 'ot-project-member' },
            h(Avatar, { employee: row.member, size: 26 }),
            h('div', { className: 'ot-project-member-id' },
              h('b', null, row.member.name),
              h('small', null, row.member.role)),
            h('div', { className: 'ot-project-covers' },
              row.covers.length
                ? row.covers.slice(0, 3).map(name => h('span', { key: name, className: 'ot-mini-chip' }, name))
                : h('span', { className: 'ot-muted' }, '—')),
            h('span', { className: 'ot-project-avail' }, row.member.available + '%')))),
        projectAcceptor ? h('div', { className: 'ot-project-acceptor' },
          h(Icon, { name: 'users', size: 14 }),
          h('b', null, t('project.acceptor')),
          h('span', null, projectAcceptor.name),
          h('small', null, t('project.acceptorHint'))) : null,
        h('div', { className: 'ot-project-actions' },
          h(Btn, { small: true, tone: savedProject ? undefined : 'primary', icon: 'check', onClick: () => saveProject(false) },
            savedProject ? t('project.save') : t('project.create')),
          savedProject
            ? (savedProject.startedAt
              ? h(Btn, { small: true, icon: 'check', onClick: () => setTab('workspace') }, t('project.enterWorkspace'))
              : h(Btn, { small: true, tone: 'primary', icon: 'target', onClick: () => requestStartProject(savedProject) }, t('project.start')))
            : null,
          h(Btn, { small: true, icon: 'alert', onClick: () => setProjectFormOpen(previous => !previous) }, t('project.feedback')),
          h(Btn, {
            small: true,
            onClick: () => {
              const node = document.getElementById('ot-plan-name')
              if (node) {
                if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'center' })
                node.focus()
              }
            },
          }, t('project.adjust'))),
        projectFormOpen ? h('div', { className: 'ot-project-form' },
          h('div', { className: 'ot-project-form-head' },
            h('div', { className: 'ot-h3' }, t('project.feedbackTitle')),
            h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('common.close'), onClick: () => setProjectFormOpen(false) },
              h(Icon, { name: 'close', size: 13 }))),
          h('label', { className: 'ot-project-field' },
            h('span', null, t('feedback.pasteLabel')),
            h('textarea', {
              className: 'ot-textarea ot-paste-area',
              rows: 5,
              value: projectPaste,
              placeholder: t('feedback.pastePlaceholder'),
              onChange: event => setProjectPaste(event.target.value),
            })),
          h('p', { className: 'ot-hint' }, t('feedback.pasteHint')),
          projectPaste.trim() ? renderParsePreview(projectPasteParsed) : null,
          h('div', { className: 'ot-project-form-actions' },
            h(Btn, { small: true, tone: 'primary', icon: 'check', onClick: () => saveProject(true) }, t('project.saveFeedback')),
            h(Btn, { small: true, onClick: () => setProjectFormOpen(false) }, t('project.cancel')))) : null,
        projectNote ? h('p', { className: 'ot-hint ot-note', role: 'status' }, projectNote) : null,
        savedProject && savedProject.feedback.length ? h('div', { className: 'ot-project-history' },
          h('div', { className: 'ot-h3' }, t('project.history', { n: savedProject.feedback.length })),
          savedProject.feedback.slice().reverse().map(entry => h('article', { key: entry.id, className: 'ot-project-feedback' },
            h('div', { className: 'ot-project-feedback-head' },
              h('b', null, projectStatus === 'reviewed' ? t('project.feedbackTitle') : t('project.feedbackTitle')),
              h('span', null, new Date(entry.at).toLocaleString(locale === 'zh' ? 'zh-CN' : 'en-US', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }))),
            entry.outcome ? h('p', null, h('span', null, t('project.outcome') + '：'), entry.outcome) : null,
            entry.blockers || entry.issues ? h('p', null, h('span', null, t('project.issues') + '：'), entry.blockers || entry.issues) : null,
            entry.difficulties ? h('p', null, h('span', null, t('project.difficulties') + '：'), entry.difficulties) : null,
            entry.changes || entry.adjustment ? h('p', null, h('span', null, t('project.adjustment') + '：'), entry.changes || entry.adjustment) : null))) : null,
        )
      })() : null

      const updateBaseTeam = ids => {
        setData(previous => ({ ...previous, baseTeamIds: [...new Set(ids)].slice(0, 8) }))
        setNote(t('base.updated'))
      }

      const resultsPane = h('div', { className: 'ot-results' },
        result
          ? h('div', { className: 'ot-results-inner' },
            h('div', { className: 'ot-results-head' },
              h('span', { className: 'ot-h3' }, t('match.bestTeam')),
              h('div', { className: 'ot-results-meta' },
                h('span', { className: 'ot-stage-chip' }, t('match.stageResult', { stage: stageLabel((topResult && topResult.stage) || resolvedStage) })),
                h('span', { className: 'ot-muted' }, t('match.summary', {
                  people: employees.length, pool: result.poolSize, teams: result.evaluated, ms: result.elapsed,
                })))),
            dirty ? h('p', { className: 'ot-hint ot-warn' }, t('match.dirty')) : null,
            result.results.map(renderResult),
            projectPanel,
          )
          : h('div', { className: 'ot-empty' },
            h(Icon, { name: 'sparkle', size: 30 }),
            h('p', null, t('match.noResult')),
            h('p', { className: 'ot-muted' }, t('match.noResultHint'))))

      const matchView = h('div', { className: 'ot-pane ot-match-page' },
        h('div', { className: 'ot-page-head' },
          h('div', null,
            h('div', { className: 'ot-page-kicker' }, 'TEAM MATCHING'),
            h('h2', { className: 'ot-page-title' }, t('match.pageTitle')),
            h('p', { className: 'ot-page-sub' }, t('match.pageHint')))),
        h('div', { className: 'ot-match' }, planCard, resultsPane))

      const directDemands = Array.isArray(data.directDemands) ? data.directDemands : []
      const directPreview = directDemands.find(item => item.id === directPreviewId) || null
      const updateDirectField = (key, value) => {
        setDirectForm(previous => ({ ...previous, [key]: value }))
        setDirectErrors(previous => {
          if (!previous || !previous[key]) return previous
          const next = { ...previous }
          delete next[key]
          return next
        })
      }
      const copyPlainText = async text => {
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(String(text))
            return true
          }
        } catch (error) {
          /* fall back to execCommand */
        }
        try {
          const area = document.createElement('textarea')
          area.value = String(text)
          area.style.position = 'fixed'
          area.style.left = '-9999px'
          document.body.appendChild(area)
          area.select()
          const ok = document.execCommand('copy')
          area.remove()
          return ok
        } catch (error) {
          return false
        }
      }
      const applyDirectProject = () => {
        const initial = directInitialForm(plan)
        setDirectForm(previous => ({
          ...previous,
          title: initial.title,
          custom: initial.custom || previous.custom,
          projectName: plan.name || '',
        }))
        setNote('已从当前项目带入需求标题与描述；可继续调整。')
      }
      const fillDirectExample = () => {
        setDirectForm(previous => ({
          ...previous,
          title: '文学大家的四季碗 · 小批量定制',
          category: '碗',
          usage: '送礼',
          quantity: '30',
          budget: '220',
          deadline: directDateAfter(35),
          sample: 'yes',
          custom: '以四季为主题，手绘文学意象，柔粉釉色；每只碗配一张作品卡，4 只一套礼盒。',
          refLink: '',
          story: '独立书店的文学周边企划，希望做一套可以日常使用、也适合送礼的手作碗具。',
          email: previous.email,
          consentIp: true,
          consentShare: true,
        }))
        setDirectErrors({})
        setNote('已填入示例需求，可直接生成需求卡。')
      }
      const handleDirectImages = async event => {
        const files = Array.from(event.target.files || []).filter(file => file && file.type && file.type.startsWith('image/')).slice(0, 3)
        if (!files.length) return
        try {
          const compressed = []
          for (const file of files) compressed.push(await compressDirectImage(file))
          setDirectForm(previous => ({
            ...previous,
            images: [...(previous.images || []), ...compressed].slice(0, 3),
          }))
          setNote('参考作品已压缩并加入需求卡（最多 3 张）。')
        } catch (error) {
          setNote('图片处理失败，请替换为 JPG/PNG 后重试。')
        }
        event.target.value = ''
      }
      const removeDirectImage = index => {
        setDirectForm(previous => ({ ...previous, images: (previous.images || []).filter((item, idx) => idx !== index) }))
      }
      const generateDirectDemand = () => {
        const errors = {}
        const title = String(directForm.title || '').trim()
        const quantity = Number(directForm.quantity)
        const budget = Number(directForm.budget)
        const email = String(directForm.email || '').trim()
        if (!title) errors.title = '请填写需求标题'
        if (!Number.isFinite(quantity) || quantity < 1 || quantity > 9999) errors.quantity = '请填写 1–9999 的整数'
        if (!Number.isFinite(budget) || budget < 1) errors.budget = '请填写预算'
        if (!directForm.deadline) errors.deadline = '请选择期望交期'
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = '请填写有效的回邮邮箱'
        if (!directForm.consentIp) errors.consentIp = '请确认作品/IP 授权'
        if (!directForm.consentShare) errors.consentShare = '请同意向所选创作者展示需求'
        if (Object.keys(errors).length) {
          setDirectErrors(errors)
          setNote('请先补全必填项，再生成需求卡。')
          return
        }
        const draft = {
          title,
          category: directForm.category,
          usage: directForm.usage,
          quantity: Math.round(quantity),
          budget: Math.round(budget),
          deadline: directForm.deadline,
          sample: directForm.sample,
          custom: String(directForm.custom || '').trim(),
          refLink: String(directForm.refLink || '').trim(),
          story: String(directForm.story || '').trim(),
          replyEmail: email,
          images: directForm.images || [],
          consentIp: directForm.consentIp === true,
          consentShare: directForm.consentShare === true,
          projectName: plan.name || '',
          creatorEmail: directProfile.email,
          creatorName: directProfile.name,
        }
        const fit = evaluateMakerFit(directProfile, draft)
        const id = 'dm-' + Date.now().toString(36)
        const record = normalizeDirectDemand({
          ...draft,
          id,
          createdAt: new Date().toISOString(),
          status: 'draft',
          matchScore: fit.score,
          matchLevel: fit.level,
          matchReasons: fit.reasons,
          matchRisks: fit.risks,
        })
        if (!record) {
          setNote('需求卡生成失败，请检查填写内容。')
          return
        }
        setData(previous => ({ ...previous, directDemands: [record, ...(previous.directDemands || [])].slice(0, 60) }))
        setDirectPreviewId(id)
        setDirectErrors({})
        setNote('需求卡已生成 · 适配度 ' + fit.score + '/100')
        window.setTimeout(() => {
          const node = document.getElementById('ot-direct-preview')
          if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' })
        }, 60)
      }
      const updateDirectStatus = (id, status) => {
        setData(previous => ({
          ...previous,
          directDemands: (previous.directDemands || []).map(item => item.id === id
            ? { ...item, status, statusUpdatedAt: new Date().toISOString() }
            : item),
        }))
        const meta = DIRECT_STATUS_META[status]
        if (meta) setNote('需求状态已更新为「' + meta.label + '」')
      }
      const copyDirectCard = async demand => {
        const email = buildDirectEmail(directProfile, demand)
        const text = '收件人：' + email.to + '\n主题：' + email.subject + '\n\n' + email.body
        const ok = await copyPlainText(text)
        setNote(ok ? '需求卡已复制，可粘贴到邮件、微信或小红书。' : '复制失败，请选中需求卡文字手动复制。')
      }
      const copyDirectEmail = async () => {
        const ok = await copyPlainText(directProfile.email)
        setNote(ok ? '已复制合作邮箱：' + directProfile.email : '复制失败，请手动复制 ' + directProfile.email)
      }
      const openDirectMail = demand => {
        const email = buildDirectEmail(directProfile, demand)
        try {
          const link = document.createElement('a')
          link.href = email.mailto
          link.target = '_blank'
          link.rel = 'noopener'
          document.body.appendChild(link)
          link.click()
          link.remove()
          if (demand.status === 'draft') updateDirectStatus(demand.id, 'opened')
          setNote('已打开邮件草稿 → ' + email.to + '；发送后请标记「已发送」。')
          copyPlainText(email.body)
        } catch (error) {
          setNote('未能打开邮件客户端，请复制需求卡或下载 .eml 发送。')
        }
      }
      const downloadDirectEml = demand => {
        const eml = buildDirectEml(directProfile, demand)
        const blob = new Blob([eml], { type: 'message/rfc822;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'Magic-手作碗具需求-' + String(demand.title || '需求卡').replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40) + '.eml'
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 2000)
        setNote('已下载 .eml 邮件草稿（含参考图附件）；用邮件客户端打开即可发送。')
      }
      const deleteDirectDemand = id => {
        setData(previous => ({ ...previous, directDemands: (previous.directDemands || []).filter(item => item.id !== id) }))
        if (directPreviewId === id) setDirectPreviewId('')
        setDirectDeleteId('')
        setNote('已删除该条需求记录。')
      }
      const exportDirectLedger = () => {
        if (!directDemands.length) {
          setNote('还没有需求记录可导出。')
          return
        }
        const escape = value => '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"'
        const header = ['需求ID', '创建时间', '状态', '需求标题', '品类', '用途', '数量', '预算元每件', '期望交期', '打样', '定制要求', '品牌背景', '参考链接', '参考图数量', '回邮邮箱', '适配度', '适配等级', '匹配理由', '待确认风险', '创作者', '创作者邮箱', '状态更新时间']
        const rows = directDemands.map(item => [
          item.id, item.createdAt, DIRECT_STATUS_META[item.status].label, item.title, item.category, item.usage,
          item.quantity, item.budget, item.deadline, item.sample === 'yes' ? '需要' : item.sample === 'no' ? '不需要' : '先沟通',
          item.custom, item.story, item.refLink, item.images.length, item.replyEmail, item.matchScore,
          directFitLabel(item.matchLevel), item.matchReasons.join('；'), item.matchRisks.join('；'),
          item.creatorName, item.creatorEmail, item.statusUpdatedAt,
        ].map(escape).join(','))
        const csv = '\uFEFF' + header.map(escape).join(',') + '\n' + rows.join('\n')
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'Magic-需求直达实验记录-' + directDateAfter(0) + '.csv'
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 2000)
        setNote('已导出 ' + directDemands.length + ' 条实验记录 CSV。')
      }
      const openDirectProfileEditor = () => {
        setDirectProfileDraft({
          ...directProfile,
          categoriesText: directProfile.categories.join('、'),
          tagsText: directProfile.tags.join('、'),
        })
        setDirectProfileOpen(true)
      }
      const updateDirectProfileDraft = (key, value) => {
        setDirectProfileDraft(previous => previous ? { ...previous, [key]: value } : previous)
      }
      const saveDirectProfile = () => {
        if (!directProfileDraft) return
        const email = String(directProfileDraft.email || '').trim()
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setNote('请填写有效的合作邮箱。')
          return
        }
        const next = normalizeCreatorProfile({
          ...directProfileDraft,
          email,
          categories: String(directProfileDraft.categoriesText || '').split(/[、,，\n]+/).map(item => item.trim()).filter(Boolean),
          tags: String(directProfileDraft.tagsText || '').split(/[、,，\n]+/).map(item => item.trim()).filter(Boolean),
        })
        setData(previous => ({ ...previous, creatorProfile: next }))
        setDirectProfileOpen(false)
        setNote('店铺资料已更新；后续邮件将发送到 ' + next.email)
      }
      const formatDirectTime = value => {
        if (!value) return '—'
        const date = new Date(value)
        if (Number.isNaN(date.getTime())) return String(value)
        return (date.getMonth() + 1) + '月' + date.getDate() + '日 ' + String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0')
      }

      const directField = (label, control, error, extraClass) => h('label', { className: 'ot-direct-field ' + (extraClass || '') },
        h('span', { className: 'ot-direct-label' }, label),
        control,
        error ? h('span', { className: 'ot-direct-error' }, error) : null)

      const directFitLabel = level => level === 'strong' ? '推荐直达' : level === 'fair' ? '可沟通' : '暂不建议'
      const directSentCount = directDemands.filter(item => ['sent', 'replied', 'quoted', 'won'].includes(item.status)).length
      const directReplyCount = directDemands.filter(item => ['replied', 'quoted', 'won'].includes(item.status)).length
      const directDealCount = directDemands.filter(item => ['quoted', 'won'].includes(item.status)).length
      const directAverageFit = directDemands.length
        ? Math.round(directDemands.reduce((sum, item) => sum + (Number(item.matchScore) || 0), 0) / directDemands.length)
        : 0
      const directStatusControl = item => h('select', {
        className: 'ot-select ot-direct-status-select', value: item.status,
        'aria-label': '需求状态',
        onChange: event => updateDirectStatus(item.id, event.target.value),
      }, DIRECT_STATUSES.map(status => h('option', { key: status, value: status }, DIRECT_STATUS_META[status].label)))
      const directRecordDetail = item => h('div', { className: 'ot-direct-record-detail' },
        h('div', { className: 'ot-direct-record-detail-grid' },
          h('div', null, h('span', null, '定制要求'), h('p', null, item.custom || '暂无，先按现有器型/釉色沟通')),
          h('div', null, h('span', null, '品牌 / 背景'), h('p', null, item.story || '—')),
          h('div', null, h('span', null, '参考作品 / 链接'), h('p', null, item.refLink || (item.images.length ? '已上传 ' + item.images.length + ' 张作品图' : '—')))),
        item.images.length ? h('div', { className: 'ot-direct-record-images' },
          item.images.map((image, index) => h('img', { key: index, src: image, alt: '参考作品 ' + (index + 1) }))) : null,
        h('div', { className: 'ot-direct-record-actions' },
          h(Btn, { small: true, tone: 'primary', icon: 'target', onClick: () => openDirectMail(item) }, '一键直达 Magic 邮箱'),
          h(Btn, { small: true, icon: 'note', onClick: () => void copyDirectCard(item) }, '复制需求卡'),
          h(Btn, { small: true, icon: 'download', onClick: () => downloadDirectEml(item) }, '下载 .eml'),
          item.status === 'opened' ? h(Btn, { small: true, icon: 'check', onClick: () => updateDirectStatus(item.id, 'sent') }, '我已完成发送') : null))

      const directPreviewPanel = directPreview ? h('section', { className: 'ot-direct-preview', id: 'ot-direct-preview' },
        h('div', { className: 'ot-direct-preview-head' },
          h('div', null,
            h('div', { className: 'ot-direct-eyebrow' }, '需求卡预览 · DEMAND CARD'),
            h('h3', null, directPreview.title),
            h('div', { className: 'ot-direct-preview-meta' },
              h('span', { className: 'ot-direct-chip' }, directPreview.category),
              h('span', { className: 'ot-direct-chip' }, directPreview.usage || '未填用途'),
              h('span', { className: 'ot-direct-chip' }, directPreview.quantity + ' 件'),
              h('span', { className: 'ot-direct-chip' }, '¥' + directPreview.budget + '/件'),
              h('span', { className: 'ot-direct-chip' }, '交期 ' + (directPreview.deadline || '—')))),
          h('div', { className: 'ot-direct-fit', 'data-level': directPreview.matchLevel },
            h('div', { className: 'ot-direct-fit-score' }, h('b', null, directPreview.matchScore), h('small', null, '/100')),
            h('div', { className: 'ot-direct-fit-label' }, 'Magic 适配度', h('span', null, directFitLabel(directPreview.matchLevel))),
            h('span', { className: 'ot-direct-status', 'data-tone': DIRECT_STATUS_META[directPreview.status].tone }, DIRECT_STATUS_META[directPreview.status].label))),
        h('div', { className: 'ot-direct-fit-grid' },
          h('div', { className: 'ot-direct-fit-box' },
            h('div', { className: 'ot-direct-fit-box-title' }, '匹配理由'),
            h('ul', { className: 'ot-direct-reasons' },
              directPreview.matchReasons.length
                ? directPreview.matchReasons.map((reason, index) => h('li', { key: index }, reason))
                : h('li', null, '已生成需进一步人工确认'))),
          h('div', { className: 'ot-direct-fit-box' },
            h('div', { className: 'ot-direct-fit-box-title' }, directPreview.matchRisks.length ? '待确认 / 风险' : '风险检查'),
            h('ul', { className: 'ot-direct-risks' },
              directPreview.matchRisks.length
                ? directPreview.matchRisks.map((risk, index) => h('li', { key: index }, risk))
                : h('li', null, '暂无重大风险，最终以 Magic 确认报价、排期与打样为准')))),
        h('div', { className: 'ot-direct-preview-actions' },
          h(Btn, { tone: 'primary', icon: 'target', onClick: () => openDirectMail(directPreview) }, '一键直达 Magic 邮箱'),
          h(Btn, { icon: 'note', onClick: () => void copyDirectCard(directPreview) }, '复制需求卡'),
          h(Btn, { icon: 'download', onClick: () => downloadDirectEml(directPreview) }, '下载 .eml（含参考图）'),
          directPreview.status === 'opened' ? h(Btn, { icon: 'check', onClick: () => updateDirectStatus(directPreview.id, 'sent') }, '标记为已发送') : null),
        h('div', { className: 'ot-direct-card' },
          h('div', { className: 'ot-direct-card-head' },
            h('div', null, h('b', null, directPreview.title), h('span', null, '需求方：' + directPreview.replyEmail)),
            h('span', { className: 'ot-direct-card-mail' }, 'To: ' + directProfile.email)),
          h('div', { className: 'ot-direct-card-body' },
            h('div', { className: 'ot-direct-card-col' },
              h('span', null, '品类'), h('p', null, directPreview.category),
              h('span', null, '数量'), h('p', null, directPreview.quantity + ' 件'),
              h('span', null, '预算'), h('p', null, '¥' + directPreview.budget + ' / 件'),
              h('span', null, '期望交期'), h('p', null, directPreview.deadline || '—'),
              h('span', null, '是否打样'), h('p', null, directPreview.sample === 'yes' ? '需要，先看打样' : directPreview.sample === 'no' ? '不需要，直接确认大货' : '先沟通再定')),
            h('div', { className: 'ot-direct-card-col' },
              h('span', null, '定制要求'), h('p', null, directPreview.custom || '暂无，先按现有器型/釉色沟通'),
              h('span', null, '作品 / 背景'), h('p', null, directPreview.story || '—'),
              h('span', null, '参考作品'), h('p', null, directPreview.refLink || (directPreview.images.length ? directPreview.images.length + ' 张参考图' : '—')))),
          directPreview.images.length ? h('div', { className: 'ot-direct-card-images' },
            directPreview.images.map((image, index) => h('img', { key: index, src: image, alt: '需求方参考作品 ' + (index + 1) }))) : null,
          h('p', { className: 'ot-direct-card-foot' }, '作品授权已确认 · 仅向 Magic 展示 · 回复邮箱 ' + directPreview.replyEmail)),
        h('p', { className: 'ot-direct-send-note' },
          '发送说明：点击「一键直达 Magic 邮箱」会打开本机邮件客户端，收件人、主题和需求卡已填好；请确认发送。参考图会自动进入 .eml 草稿的附件。平台不代发邮件、不收款、不做交易担保；发送、回复、报价、成交请在下方实验台账中确认状态。'))
        : null

      const directLedger = h('section', { className: 'ot-direct-ledger' },
        h('div', { className: 'ot-direct-ledger-head' },
          h('div', null,
            h('div', { className: 'ot-h3' }, '实验台账'),
            h('p', { className: 'ot-hint' }, '每张需求卡自动保存在本机；由你确认发送、回复、报价与成交，作为本次实验的验收依据。')),
          h('div', { className: 'ot-direct-stats' },
            h('span', null, h('b', null, directDemands.length), ' 全部'),
            h('span', null, h('b', null, directSentCount), ' 已发送'),
            h('span', null, h('b', null, directReplyCount), ' 已回复'),
            h('span', null, h('b', null, directDealCount), ' 已报价/成交'),
            h('span', null, h('b', null, directAverageFit ? directAverageFit + '/100' : '—'), ' 平均适配度'),
            h(Btn, { small: true, icon: 'download', onClick: exportDirectLedger }, '导出实验记录'))),
        directDemands.length
          ? h('div', { className: 'ot-direct-records' },
            directDemands.map(item => {
              const expanded = directExpandedId === item.id
              return h('article', { key: item.id, className: 'ot-direct-record', 'data-on': expanded ? '' : undefined },
                h('div', { className: 'ot-direct-record-head' },
                  h('div', { className: 'ot-direct-record-main' },
                    h('div', { className: 'ot-direct-record-title' },
                      h('b', null, item.title),
                      h('span', { className: 'ot-direct-fit-mini', 'data-level': item.matchLevel }, item.matchScore + ' · ' + directFitLabel(item.matchLevel)),
                      h('span', { className: 'ot-direct-status', 'data-tone': DIRECT_STATUS_META[item.status].tone }, DIRECT_STATUS_META[item.status].label)),
                    h('div', { className: 'ot-direct-record-meta' },
                      h('span', null, item.category + ' · ' + item.quantity + ' 件 · ¥' + item.budget + '/件'),
                      h('span', null, '交期 ' + (item.deadline || '—')),
                      h('span', null, '回邮 ' + item.replyEmail),
                      h('span', null, formatDirectTime(item.createdAt)))),
                  h('div', { className: 'ot-direct-record-tools' },
                    directStatusControl(item),
                    h('button', { type: 'button', className: 'ot-link-btn', onClick: () => setDirectExpandedId(expanded ? '' : item.id) }, expanded ? '收起' : '查看'),
                    h('button', { type: 'button', className: 'ot-link-btn', onClick: () => void copyDirectCard(item) }, '复制'),
                    h('button', { type: 'button', className: 'ot-link-btn', onClick: () => openDirectMail(item) }, '邮件'),
                    directDeleteId === item.id
                      ? h(React.Fragment, null,
                        h('button', { type: 'button', className: 'ot-link-btn ot-bad', onClick: () => deleteDirectDemand(item.id) }, '确认删除'),
                        h('button', { type: 'button', className: 'ot-link-btn', onClick: () => setDirectDeleteId('') }, '取消'))
                      : h('button', { type: 'button', className: 'ot-link-btn', onClick: () => setDirectDeleteId(item.id) }, '删除'))),
                expanded ? directRecordDetail(item) : null)
            }))
          : h('div', { className: 'ot-direct-empty' },
            h(Icon, { name: 'note', size: 26 }),
            h('p', null, '还没有需求记录'),
            h('span', null, '填写右侧需求单，生成第一张需求卡后，会出现在这里。')))

      const directCreatorProfile = h('section', { className: 'ot-maker-profile' },
        h('div', { className: 'ot-maker-cover' },
          h('img', { src: MAKER_IMAGES[directProfile.gallery[0] || 'cover'] || MAKER_IMAGES.cover, alt: directProfile.shopName }),
          h('div', { className: 'ot-maker-cover-shade' }),
          h('span', { className: 'ot-maker-exp' }, '实验 01 · 手作碗具'),
          h('button', { type: 'button', className: 'ot-maker-edit', onClick: openDirectProfileEditor }, h(Icon, { name: 'edit', size: 12 }), '编辑店铺资料')),
        h('div', { className: 'ot-maker-body' },
          h('div', { className: 'ot-maker-head' },
            h('img', { className: 'ot-maker-avatar', src: MAKER_IMAGES[directProfile.avatarKey] || MAKER_IMAGES.avatar, alt: directProfile.name }),
            h('div', { className: 'ot-maker-id' },
              h('div', { className: 'ot-maker-name-row' },
                h('h3', null, directProfile.name),
                h('span', { className: 'ot-maker-open', 'data-status': directProfile.status }, directProfile.status === 'open' ? '可接单' : '暂停接单')),
              h('div', { className: 'ot-maker-shop' }, directProfile.shopName),
              h('div', { className: 'ot-maker-sub' }, directProfile.title),
              h('div', { className: 'ot-maker-account' }, '小红书号 ' + directProfile.xiaohongshuId + ' · IP 属地 ' + directProfile.ipLocation))),
          h('p', { className: 'ot-maker-bio' }, directProfile.bio),
          h('div', { className: 'ot-maker-stats' },
            h('span', null, h('b', null, directProfile.stats.following), ' 关注'),
            h('span', null, h('b', null, directProfile.stats.followers), ' 粉丝'),
            h('span', null, h('b', null, directProfile.stats.likes), ' 获赞与收藏')),
          h('div', { className: 'ot-maker-contact' },
            h('div', { className: 'ot-maker-contact-main' },
              h('span', null, '合作邮箱'),
              h('a', { href: 'mailto:' + directProfile.email }, directProfile.email)),
            h('button', { type: 'button', className: 'ot-maker-copy', onClick: () => void copyDirectEmail() }, '复制邮箱')),
          h('div', { className: 'ot-maker-tags' }, directProfile.tags.map(tag => h('span', { key: tag }, tag))),
          h('div', { className: 'ot-maker-facts' },
            [
              ['擅长品类', directProfile.categories.join(' / ')],
              ['常规起订', directProfile.minQuantity + ' 件起'],
              ['参考价格', '¥' + directProfile.priceMin + '–' + directProfile.priceMax + ' / 件'],
              ['制作周期', directProfile.leadTimeMinDays + '–' + directProfile.leadTimeMaxDays + ' 天'],
              ['打样', directProfile.acceptsSample ? '可打样 · 约 ' + directProfile.sampleDays + ' 天' : '暂不打样'],
              ['回复时效', directProfile.responseTime],
              ['当前产能', directProfile.capacity],
              ['发货', directProfile.shipping],
            ].map(row => h('div', { key: row[0], className: 'ot-maker-fact' },
              h('span', null, row[0]), h('b', null, row[1])))),
          h('div', { className: 'ot-maker-products-head' }, h('div', { className: 'ot-h3' }, '作品与产品图'), h('span', null, '来自小红书主页「Magic」')),
          h('div', { className: 'ot-maker-products' },
            (directProfile.products || []).slice(0, 3).map(product => h('figure', { key: product.key, className: 'ot-maker-product' },
              h('img', { src: MAKER_IMAGES[product.key] || MAKER_IMAGES.cover, alt: product.title }),
              h('figcaption', null, h('b', null, product.title), h('span', null, product.note))))),
          h('p', { className: 'ot-maker-note' }, directProfile.experimentNote)))

      const directBuilder = h('section', { className: 'ot-direct-builder', id: 'ot-direct-builder' },
        h('div', { className: 'ot-direct-builder-head' },
          h('div', null,
            h('div', { className: 'ot-direct-eyebrow' }, '需求方 · DEMAND SIDE'),
            h('h3', null, '把需求整理成一张卡片'),
            h('p', { className: 'ot-direct-builder-sub' }, '不用注册、不用绑定；先看与 Magic 的适配度，再把需求直接发到她的邮箱。')),
          h('div', { className: 'ot-direct-quick' },
            h('button', { type: 'button', className: 'ot-link-btn', onClick: applyDirectProject }, '从当前项目带入'),
            h('button', { type: 'button', className: 'ot-link-btn', onClick: fillDirectExample }, '填入示例'))),
        h('div', { className: 'ot-direct-form-grid' },
          directField('需求标题 *', h('input', {
            className: 'ot-input', value: directForm.title, placeholder: '例如：文学大家的四季碗 · 30 件',
            onChange: event => updateDirectField('title', event.target.value),
          }), directErrors.title, 'ot-direct-wide'),
          directField('品类 *', h('select', {
            className: 'ot-select', value: directForm.category,
            onChange: event => updateDirectField('category', event.target.value),
          }, ['碗', '杯', '碗杯套装', '其他陶瓷餐具', '其他品类'].map(value => h('option', { key: value, value }, value))), null),
          directField('用途', h('select', {
            className: 'ot-select', value: directForm.usage,
            onChange: event => updateDirectField('usage', event.target.value),
          }, ['自用', '送礼', '婚礼伴手礼', '企业礼品', '品牌联名', '其他'].map(value => h('option', { key: value, value }, value))), null),
          directField('数量（件）*', h('input', {
            className: 'ot-input', type: 'number', min: 1, max: 9999, value: directForm.quantity,
            onChange: event => updateDirectField('quantity', event.target.value),
          }), directErrors.quantity),
          directField('预算（元 / 件）*', h('input', {
            className: 'ot-input', type: 'number', min: 1, max: 999999, value: directForm.budget,
            onChange: event => updateDirectField('budget', event.target.value),
          }), directErrors.budget),
          directField('期望交期 *', h('input', {
            className: 'ot-input', type: 'date', min: directDateAfter(0), value: directForm.deadline,
            onChange: event => updateDirectField('deadline', event.target.value),
          }), directErrors.deadline),
          directField('打样', h('select', {
            className: 'ot-select', value: directForm.sample,
            onChange: event => updateDirectField('sample', event.target.value),
          }, [['yes', '需要，先看打样'], ['talk', '先沟通再定'], ['no', '不需要，直接大货']].map(row => h('option', { key: row[0], value: row[0] }, row[1]))), null),
          directField('定制要求', h('textarea', {
            className: 'ot-textarea ot-direct-textarea', rows: 3, value: directForm.custom,
            placeholder: '手绘 / 釉色 / 器型 / 文字 / 礼盒 / 是否来图定制',
            onChange: event => updateDirectField('custom', event.target.value),
          }), null, 'ot-direct-wide'),
          directField('作品 / 参考链接', h('input', {
            className: 'ot-input', value: directForm.refLink, placeholder: '小红书 / 网盘 / 作品集链接（可选）',
            onChange: event => updateDirectField('refLink', event.target.value),
          }), null, 'ot-direct-wide'),
          directField('品牌 / 背景说明', h('textarea', {
            className: 'ot-textarea ot-direct-textarea', rows: 2, value: directForm.story,
            placeholder: '给 Magic 的补充背景：为什么做、送给谁、希望传达什么（可选）',
            onChange: event => updateDirectField('story', event.target.value),
          }), null, 'ot-direct-wide'),
          directField('参考作品（最多 3 张，自动压缩）', h('div', { className: 'ot-direct-upload' },
            h('input', { type: 'file', accept: 'image/*', multiple: true, onChange: handleDirectImages }),
            directForm.images.length ? h('div', { className: 'ot-direct-upload-preview' },
              directForm.images.map((image, index) => h('div', { key: index, className: 'ot-direct-upload-item' },
                h('img', { src: image, alt: '参考作品 ' + (index + 1) }),
                h('button', { type: 'button', 'aria-label': '移除参考图', onClick: () => removeDirectImage(index) }, '×')))) : h('span', { className: 'ot-direct-upload-hint' }, '选择你已有的作品图 / 参考图；也可以只填链接')), null, 'ot-direct-wide'),
          directField('回邮邮箱 *', h('input', {
            className: 'ot-input', type: 'email', value: directForm.email, placeholder: '用于 Magic 回复你，例如 name@example.com',
            onChange: event => updateDirectField('email', event.target.value),
          }), directErrors.email, 'ot-direct-wide'),
          h('div', { className: 'ot-direct-consents ot-direct-wide' },
            h('label', { className: 'ot-direct-check' },
              h('input', { type: 'checkbox', checked: directForm.consentIp, onChange: event => updateDirectField('consentIp', event.target.checked) }),
              h('span', null, '我确认已拥有或获得授权使用提交的作品 / 参考图，并同意仅用于本次定制沟通。')),
            directErrors.consentIp ? h('span', { className: 'ot-direct-error' }, directErrors.consentIp) : null,
            h('label', { className: 'ot-direct-check' },
              h('input', { type: 'checkbox', checked: directForm.consentShare, onChange: event => updateDirectField('consentShare', event.target.checked) }),
              h('span', null, '我同意在生成需求卡后，将需求信息与参考作品展示给所选创作者 Magic（无账号、无绑定）。')),
            directErrors.consentShare ? h('span', { className: 'ot-direct-error' }, directErrors.consentShare) : null)),
        h('div', { className: 'ot-direct-form-actions' },
          h(Btn, { tone: 'primary', icon: 'sparkle', onClick: generateDirectDemand }, '生成需求卡并评估适配度'),
          h('span', { className: 'ot-direct-form-hint' }, '生成后仅保存在本机；发送动作由你确认。')),
        directPreviewPanel)

      const directHero = h(React.Fragment, null,
        h('div', { className: 'ot-page-head ot-direct-page-head' },
          h('div', null,
            h('div', { className: 'ot-page-kicker' }, 'DIRECT COMMISSION · 实验 01'),
            h('h2', { className: 'ot-page-title' }, '需求直达'),
            h('p', { className: 'ot-page-sub' }, '把明确的手作需求，直接交给会做的人。')),
          h('div', { className: 'ot-direct-head-actions' },
            h('span', { className: 'ot-direct-noauth' }, h(Icon, { name: 'check', size: 12 }), '无需注册 · 无需绑定'),
            h('a', {
              className: 'ot-btn ot-btn-sm ot-direct-public-link',
              href: 'https://MagicMOl.github.io/dsh-org-talent/direct/',
              target: '_blank', rel: 'noopener',
            }, h(Icon, { name: 'arrow', size: 12 }), '公开需求页'),
            h(Btn, { small: true, icon: 'edit', onClick: openDirectProfileEditor }, '实验设置'))),
        h('div', { className: 'ot-direct-flow' },
          h('div', { className: 'ot-direct-flow-step' }, h('b', null, '01'), h('span', null, '整理需求与作品'), h('small', null, '品类 / 数量 / 预算 / 交期 / 参考图')),
          h('span', { className: 'ot-direct-flow-arrow' }, '→'),
          h('div', { className: 'ot-direct-flow-step' }, h('b', null, '02'), h('span', null, '查看适配度'), h('small', null, 'Magic 能力规则透明评分')),
          h('span', { className: 'ot-direct-flow-arrow' }, '→'),
          h('div', { className: 'ot-direct-flow-step' }, h('b', null, '03'), h('span', null, '直达邮箱'), h('small', null, '一键打开邮件 / 复制 / .eml')),
          h('span', { className: 'ot-direct-flow-arrow' }, '→'),
          h('div', { className: 'ot-direct-flow-step' }, h('b', null, '04'), h('span', null, '回复与成交'), h('small', null, '台账确认回复 / 报价 / 成交'))),
        h('div', { className: 'ot-direct-experiment' },
          h('span', { className: 'ot-direct-exp-tag' }, '实验期 · 仅 1 位创作者'),
          h('p', null, '当前只开放 Magic 的手作碗具店铺；没有多创作者排序，也不承诺平台担保。先验证真实需求能否被清楚表达、送达，并收到回复。'),
          h('span', { className: 'ot-direct-exp-goal' }, '目标：10 条真实需求 → 24h 首响 → 报价 → 打样 / 成交')))

      const directProfileModal = directProfileOpen && directProfileDraft ? h('div', {
        className: 'ot-modal-scrim',
        onClick: () => setDirectProfileOpen(false),
      }, h('div', {
        className: 'ot-modal ot-maker-edit-modal',
        role: 'dialog', 'aria-modal': 'true', 'aria-label': '编辑店铺资料',
        onClick: event => event.stopPropagation(),
      },
        h('div', { className: 'ot-modal-head' },
          h('div', null,
            h('h3', { className: 'ot-modal-title' }, '实验设置 · 创作者店铺资料'),
            h('p', { className: 'ot-hint' }, '这些信息会显示在需求直达页；邮箱是需求卡一键直达的收件地址。')),
          h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': '关闭', onClick: () => setDirectProfileOpen(false) }, h(Icon, { name: 'close', size: 13 }))),
        h('div', { className: 'ot-maker-edit-grid' },
          directField('创作者名称', h('input', { className: 'ot-input', value: directProfileDraft.name, onChange: event => updateDirectProfileDraft('name', event.target.value) }), null),
          directField('店铺名称', h('input', { className: 'ot-input', value: directProfileDraft.shopName, onChange: event => updateDirectProfileDraft('shopName', event.target.value) }), null),
          directField('店铺定位', h('input', { className: 'ot-input', value: directProfileDraft.title, onChange: event => updateDirectProfileDraft('title', event.target.value) }), null, 'ot-direct-wide'),
          directField('合作邮箱 *', h('input', { className: 'ot-input', type: 'email', value: directProfileDraft.email, onChange: event => updateDirectProfileDraft('email', event.target.value) }), null),
          directField('小红书号', h('input', { className: 'ot-input', value: directProfileDraft.xiaohongshuId, onChange: event => updateDirectProfileDraft('xiaohongshuId', event.target.value) }), null),
          directField('IP 属地', h('input', { className: 'ot-input', value: directProfileDraft.ipLocation, onChange: event => updateDirectProfileDraft('ipLocation', event.target.value) }), null),
          directField('接单状态', h('select', { className: 'ot-select', value: directProfileDraft.status, onChange: event => updateDirectProfileDraft('status', event.target.value) }, [['open', '可接单'], ['paused', '暂停接单']].map(row => h('option', { key: row[0], value: row[0] }, row[1]))), null),
          directField('简介', h('textarea', { className: 'ot-textarea ot-direct-textarea', rows: 2, value: directProfileDraft.bio, onChange: event => updateDirectProfileDraft('bio', event.target.value) }), null, 'ot-direct-wide'),
          directField('擅长品类（用、分隔）', h('input', { className: 'ot-input', value: directProfileDraft.categoriesText || '', onChange: event => updateDirectProfileDraft('categoriesText', event.target.value) }), null, 'ot-direct-wide'),
          directField('标签（用、分隔）', h('input', { className: 'ot-input', value: directProfileDraft.tagsText || '', onChange: event => updateDirectProfileDraft('tagsText', event.target.value) }), null, 'ot-direct-wide'),
          directField('起订量（件）', h('input', { className: 'ot-input', type: 'number', min: 1, value: directProfileDraft.minQuantity, onChange: event => updateDirectProfileDraft('minQuantity', event.target.value) }), null),
          directField('小批量上限（件）', h('input', { className: 'ot-input', type: 'number', min: 1, value: directProfileDraft.maxQuantity, onChange: event => updateDirectProfileDraft('maxQuantity', event.target.value) }), null),
          directField('参考起价（元/件）', h('input', { className: 'ot-input', type: 'number', min: 1, value: directProfileDraft.priceMin, onChange: event => updateDirectProfileDraft('priceMin', event.target.value) }), null),
          directField('参考上限（元/件）', h('input', { className: 'ot-input', type: 'number', min: 1, value: directProfileDraft.priceMax, onChange: event => updateDirectProfileDraft('priceMax', event.target.value) }), null),
          directField('最短制作周期（天）', h('input', { className: 'ot-input', type: 'number', min: 1, value: directProfileDraft.leadTimeMinDays, onChange: event => updateDirectProfileDraft('leadTimeMinDays', event.target.value) }), null),
          directField('最长制作周期（天）', h('input', { className: 'ot-input', type: 'number', min: 1, value: directProfileDraft.leadTimeMaxDays, onChange: event => updateDirectProfileDraft('leadTimeMaxDays', event.target.value) }), null),
          directField('打样周期（天）', h('input', { className: 'ot-input', type: 'number', min: 1, value: directProfileDraft.sampleDays, onChange: event => updateDirectProfileDraft('sampleDays', event.target.value) }), null),
          directField('回复时效', h('input', { className: 'ot-input', value: directProfileDraft.responseTime, onChange: event => updateDirectProfileDraft('responseTime', event.target.value) }), null),
          directField('当前产能', h('input', { className: 'ot-input', value: directProfileDraft.capacity, onChange: event => updateDirectProfileDraft('capacity', event.target.value) }), null),
          directField('发货说明', h('input', { className: 'ot-input', value: directProfileDraft.shipping, onChange: event => updateDirectProfileDraft('shipping', event.target.value) }), null)),
        h('div', { className: 'ot-modal-actions' },
          h(Btn, { small: true, onClick: () => setDirectProfileOpen(false) }, '取消'),
          h(Btn, { small: true, tone: 'primary', icon: 'check', onClick: saveDirectProfile }, '保存店铺资料')))) : null

      const directView = h('div', { className: 'ot-pane ot-direct-simple' },
        h('div', { className: 'ot-direct-simple-head' },
          h('div', null,
            h('div', { className: 'ot-page-kicker' }, 'DIRECT COMMISSION · 实验 01'),
            h('h2', { className: 'ot-page-title' }, '需求直达'),
            h('p', { className: 'ot-page-sub' }, '点击手工创作者头像，进入公共需求页填写定制需求。'))),
        h('div', { className: 'ot-creator-gallery' },
          h('a', {
            className: 'ot-creator-tile', href: PUBLIC_DIRECT_URL, target: '_blank', rel: 'noopener',
            'aria-label': '打开 Magic 的手作碗具公共需求页',
          },
            h('span', { className: 'ot-creator-avatar-wrap' },
              h('img', { className: 'ot-creator-avatar', src: MAKER_IMAGES[directProfile.avatarKey] || MAKER_IMAGES.avatar, alt: directProfile.name }),
              h('span', { className: 'ot-creator-avatar-arrow' }, '↗')),
            h('div', { className: 'ot-creator-tile-body' },
              h('div', { className: 'ot-creator-tile-title' }, h('h3', null, directProfile.name), h('span', null, '手作陶瓷碗具')),
              h('div', { className: 'ot-creator-tile-directions' }, directProfile.categories.map(category => h('span', { key: category }, category))),
              h('span', { className: 'ot-creator-tile-go' }, '打开公共需求页 ', h(Icon, { name: 'arrow', size: 13 }))))),
        h('p', { className: 'ot-direct-simple-note' }, '实验期仅开放 1 位手作创作者；无需注册、无需绑定。填写需求、查看适配度、直达邮箱都在公共需求页完成。'))

      const toggleProjectChecklist = (projectId, itemId) => {
        setData(previous => ({
          ...previous,
          projects: (previous.projects || []).map(project => project.id === projectId
            ? {
              ...project,
              updatedAt: new Date().toISOString(),
              checklist: projectChecklist(project).map(item => item.id === itemId ? { ...item, done: !item.done } : item),
            }
            : project),
        }))
      }
      const completeProjectChecklist = projectId => {
        setData(previous => ({
          ...previous,
          projects: (previous.projects || []).map(project => project.id === projectId
            ? { ...project, updatedAt: new Date().toISOString(), checklist: projectChecklist(project).map(item => ({ ...item, done: true })) }
            : project),
        }))
        setNote('项目交付清单已全部完成，正在为你推荐该品类的手工创作者。')
      }
      const updateProjectMakerSpec = (projectId, patch) => {
        setData(previous => ({
          ...previous,
          projects: (previous.projects || []).map(project => project.id === projectId
            ? { ...project, updatedAt: new Date().toISOString(), makerSpec: { ...projectMakerSpec(project), ...patch } }
            : project),
        }))
      }
      const openCreatorHandoff = project => {
        if (!project) return
        const latestEmail = (directDemands || []).map(item => item.replyEmail).find(Boolean)
          || (project.creatorHandoff && project.creatorHandoff.replyEmail) || ''
        setHandoffEmail(previous => previous || latestEmail)
        setHandoffError('')
        setHandoffProjectId(project.id)
      }
      const sendCreatorHandoff = () => {
        const project = projects.find(item => item.id === handoffProjectId)
        if (!project) return
        const email = String(handoffEmail || '').trim()
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setHandoffError('请填写有效的回邮邮箱，Magic 会回复到这个邮箱。')
          return
        }
        const checklist = projectChecklist(project)
        if (!checklist.length || !checklist.every(item => item.done)) {
          setHandoffError('请先完成全部项目交付清单，再把清单发送给创作者。')
          return
        }
        const spec = projectMakerSpec(project)
        const fit = evaluateMakerFit(directProfile, {
          category: spec.category, usage: '', quantity: spec.quantity, budget: spec.budget,
          deadline: spec.deadline, sample: 'yes',
          custom: [project.goal, ...((project.requirements || []).map(item => item.name))].filter(Boolean).join('；'),
        })
        const now = new Date().toISOString()
        const message = buildChecklistEmail(directProfile, project, spec, fit, email)
        const handoff = {
          status: 'sent', sentAt: now, confirmedAt: '', replyEmail: email,
          fitScore: fit.score, fitLevel: fit.level,
          creatorName: directProfile.name, creatorEmail: directProfile.email,
          category: spec.category, quantity: spec.quantity, budget: spec.budget, deadline: spec.deadline,
          checklist,
        }
        setData(previous => ({
          ...previous,
          projects: (previous.projects || []).map(item => item.id === project.id
            ? { ...item, creatorHandoff: handoff, updatedAt: now }
            : item),
        }))
        try {
          const link = document.createElement('a')
          link.href = message.mailto
          link.target = '_blank'
          link.rel = 'noopener'
          document.body.appendChild(link)
          link.click()
          link.remove()
          copyPlainText(message.body)
          setNote('交付清单已打开邮件草稿 → ' + directProfile.email + '；发送后等待 Magic 确认接单。')
        } catch (error) {
          setNote('未能打开邮件客户端，请使用「再次打开邮件」或复制清单发送。')
        }
        setHandoffProjectId('')
        setHandoffError('')
      }
      const reopenChecklistMail = project => {
        const handoff = normalizeCreatorHandoff(project && project.creatorHandoff)
        if (!handoff) return
        const message = buildChecklistEmail(directProfile, project, {
          category: handoff.category, quantity: handoff.quantity, budget: handoff.budget, deadline: handoff.deadline,
        }, { score: handoff.fitScore, level: handoff.fitLevel }, handoff.replyEmail)
        try {
          const link = document.createElement('a')
          link.href = message.mailto
          link.target = '_blank'
          link.rel = 'noopener'
          document.body.appendChild(link)
          link.click()
          link.remove()
          copyPlainText(message.body)
          setNote('已再次打开交付清单邮件草稿 → ' + directProfile.email)
        } catch (error) {
          setNote('未能打开邮件客户端，请复制清单发送。')
        }
      }
      const copyChecklistCard = async project => {
        const handoff = normalizeCreatorHandoff(project && project.creatorHandoff)
        const spec = handoff
          ? { category: handoff.category, quantity: handoff.quantity, budget: handoff.budget, deadline: handoff.deadline }
          : projectMakerSpec(project)
        const fit = handoff
          ? { score: handoff.fitScore, level: handoff.fitLevel }
          : evaluateMakerFit(directProfile, { category: spec.category, quantity: spec.quantity, budget: spec.budget, deadline: spec.deadline, custom: project.goal })
        const email = buildChecklistEmail(directProfile, project, spec, fit, (handoff && handoff.replyEmail) || handoffEmail || '—')
        const ok = await copyPlainText('收件人：' + email.to + '\n主题：' + email.subject + '\n\n' + email.body)
        setNote(ok ? '交付清单已复制，可粘贴到邮件或微信发送。' : '复制失败，请选中页面中的清单文字手动复制。')
      }
      const confirmCreatorHandoff = projectId => {
        const now = new Date().toISOString()
        setData(previous => ({
          ...previous,
          projects: (previous.projects || []).map(project => project.id === projectId && project.creatorHandoff
            ? { ...project, updatedAt: now, creatorHandoff: { ...project.creatorHandoff, status: 'confirmed', confirmedAt: now } }
            : project),
        }))
        setNote('Magic 已确认接单 · 需求匹配已完成，本轮流程结束。')
      }
      const requestStartProject = project => {
        if (!project) return
        if (project.startedAt && Array.isArray(project.tasks) && project.tasks.length) {
          startProject(project)
          return
        }
        const spec = projectMakerSpec(project)
        if (!spec.relevant) {
          startProject(project)
          return
        }
        setPreflightProjectId(project.id)
      }
      const closePreflight = () => setPreflightProjectId('')
      const goProjectFromPreflight = projectId => {
        setPreflightProjectId('')
        setProjectProgressId(projectId)
        setTab('project')
      }

      const handoffProject = projects.find(project => project.id === handoffProjectId) || null
      const handoffSpec = handoffProject ? projectMakerSpec(handoffProject) : null
      const handoffFit = handoffProject && handoffSpec
        ? evaluateMakerFit(directProfile, {
          category: handoffSpec.category, usage: '', quantity: handoffSpec.quantity, budget: handoffSpec.budget,
          deadline: handoffSpec.deadline, sample: 'yes',
          custom: [handoffProject.goal, ...((handoffProject.requirements || []).map(item => item.name))].filter(Boolean).join('；'),
        })
        : null
      const handoffDialog = handoffProject && handoffSpec && handoffFit
        ? h('div', { className: 'ot-modal-scrim', onClick: () => setHandoffProjectId('') },
          h('div', {
            className: 'ot-modal ot-handoff-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '与创作者适配',
            onClick: event => event.stopPropagation(),
          },
            h('div', { className: 'ot-modal-head' },
              h('div', null,
                h('h3', { className: 'ot-modal-title' }, '与 ' + directProfile.name + ' 适配'),
                h('p', { className: 'ot-hint' }, '确认后，项目交付清单与手作需求参数会直奔 Magic 的合作邮箱；无需注册或绑定。')),
              h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': '关闭', onClick: () => setHandoffProjectId('') }, h(Icon, { name: 'close', size: 13 }))),
            h('div', { className: 'ot-handoff-modal-body' },
              h('div', { className: 'ot-handoff-modal-project' },
                h('div', null,
                  h('span', { className: 'ot-deliver-kicker' }, '项目交付清单 · 已确认'),
                  h('b', null, handoffProject.name || t('project.untitled')),
                  h('p', null, handoffProject.goal || t('project.noGoal'))),
                h('div', { className: 'ot-handoff-modal-fit', 'data-level': handoffFit.level },
                  h('b', null, handoffFit.score),
                  h('span', null, '/100 · ' + (handoffFit.level === 'strong' ? '推荐直达' : handoffFit.level === 'fair' ? '可沟通' : '暂不建议')))),
              h('div', { className: 'ot-handoff-modal-cols' },
                h('div', { className: 'ot-handoff-modal-box' },
                  h('b', null, '交付清单（' + projectChecklist(handoffProject).filter(item => item.done).length + '/' + projectChecklist(handoffProject).length + '）'),
                  h('ul', null, projectChecklist(handoffProject).map(item => h('li', { key: item.id }, (item.done ? '☑ ' : '☐ ') + item.label)))),
                h('div', { className: 'ot-handoff-modal-box' },
                  h('b', null, '手作需求参数'),
                  h('dl', null,
                    h('div', null, h('dt', null, '品类'), h('dd', null, handoffSpec.category)),
                    h('div', null, h('dt', null, '数量'), h('dd', null, handoffSpec.quantity + ' 件')),
                    h('div', null, h('dt', null, '预算'), h('dd', null, '¥' + handoffSpec.budget + ' / 件')),
                    h('div', null, h('dt', null, '期望交期'), h('dd', null, handoffSpec.deadline)),
                    h('div', null, h('dt', null, '创作者'), h('dd', null, directProfile.name + ' · ' + directProfile.email))))),
              h('div', { className: 'ot-handoff-modal-fit-detail' },
                h('p', null, h('b', null, '适配理由：'), handoffFit.reasons.slice(0, 3).join('；') || '—'),
                handoffFit.risks.length ? h('p', { className: 'ot-warn' }, h('b', null, '待确认：'), handoffFit.risks.join('；')) : null),
              h('label', { className: 'ot-field ot-handoff-email-field' },
                h('span', { className: 'ot-field-label' }, '回邮邮箱 *（Magic 会回复到这里）'),
                h('input', {
                  className: 'ot-input', type: 'email', value: handoffEmail, placeholder: '例如 name@example.com',
                  onChange: event => { setHandoffEmail(event.target.value); setHandoffError('') },
                })),
              handoffError ? h('p', { className: 'ot-handoff-error', role: 'status' }, handoffError) : null,
              h('p', { className: 'ot-handoff-modal-note' }, '点击「确认适配 · 直达 Magic 邮箱」后会打开本机邮件草稿（收件人、主题与清单已填好），请确认发送。清单发送后，等待 Magic 确认接单，本轮需求匹配即结束。')),
            h('div', { className: 'ot-modal-actions' },
              h(Btn, { small: true, onClick: () => setHandoffProjectId('') }, '取消'),
              h(Btn, { small: true, icon: 'note', onClick: () => void copyChecklistCard(handoffProject) }, '复制清单'),
              h(Btn, { small: true, tone: 'primary', icon: 'target', onClick: sendCreatorHandoff }, '确认适配 · 直达 Magic 邮箱')))) : null

      const preflightProject = projects.find(project => project.id === preflightProjectId) || null
      const preflightSpec = preflightProject ? projectMakerSpec(preflightProject) : null
      const preflightFit = preflightProject && preflightSpec
        ? evaluateMakerFit(directProfile, {
          category: preflightSpec.category, usage: '', quantity: preflightSpec.quantity, budget: preflightSpec.budget,
          deadline: preflightSpec.deadline, sample: 'yes',
          custom: [preflightProject.goal, ...((preflightProject.requirements || []).map(item => item.name))].filter(Boolean).join('；'),
        })
        : null
      const preflightDialog = preflightProject && preflightSpec && preflightFit
        ? h('div', { className: 'ot-modal-scrim', onClick: closePreflight },
          h('div', {
            className: 'ot-modal ot-preflight-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '开始工作前 · 创作者接单适配',
            onClick: event => event.stopPropagation(),
          },
            h('div', { className: 'ot-modal-head' },
              h('div', null,
                h('h3', { className: 'ot-modal-title' }, '开始工作前 · 创作者接单适配'),
                h('p', { className: 'ot-hint' }, '先花 30 秒核对这个需求是否能被手作创作者接单，避免团队做多余的事。')),
              h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': '关闭', onClick: closePreflight }, h(Icon, { name: 'close', size: 13 }))),
            h('div', { className: 'ot-preflight-body' },
              h('div', { className: 'ot-preflight-head' },
                h('div', null,
                  h('b', null, preflightProject.name || t('project.untitled')),
                  h('p', null, preflightProject.goal || t('project.noGoal'))),
                h('div', { className: 'ot-preflight-score', 'data-level': preflightFit.level },
                  h('b', null, preflightFit.score),
                  h('small', null, '/100 · Magic 接单适配'),
                  h('span', null, preflightFit.level === 'strong' ? '推荐直达' : preflightFit.level === 'fair' ? '可沟通' : '暂不建议'))),
              h('div', { className: 'ot-preflight-spec' },
                h('span', null, '品类 ' + preflightSpec.category),
                h('span', null, preflightSpec.quantity + ' 件'),
                h('span', null, '¥' + preflightSpec.budget + '/件'),
                h('span', null, '交期 ' + preflightSpec.deadline)),
              h('div', { className: 'ot-preflight-grid' },
                h('div', null,
                  h('b', null, '适配理由'),
                  h('ul', null, (preflightFit.reasons.length ? preflightFit.reasons : ['需要进一步人工确认']).slice(0, 3).map((item, index) => h('li', { key: index }, item)))),
                h('div', null,
                  h('b', null, '风险 / 待确认'),
                  h('ul', null, (preflightFit.risks.length ? preflightFit.risks : ['暂无重大风险，最终以 Magic 确认报价与排期为准']).slice(0, 3).map((item, index) => h('li', { key: index }, item))))),
              preflightFit.level !== 'strong'
                ? h('p', { className: 'ot-preflight-warn' }, '当前需求与 Magic 的接单能力不完全匹配。建议先调整品类 / 数量 / 预算 / 交期，或完成后与创作者适配，再开始团队工作；否则可能产生不必要的设计与沟通成本。')
                : h('p', { className: 'ot-preflight-ok' }, '接单适配通过：Magic 当前可接这个品类。可以开始团队工作，完成后用项目交付清单与创作者完成最终适配。')),
            h('div', { className: 'ot-modal-actions' },
              h(Btn, { small: true, icon: 'edit', onClick: () => goProjectFromPreflight(preflightProject.id) }, '先去完善需求 / 交付清单'),
              h(Btn, {
                small: true, tone: preflightFit.level === 'strong' ? 'primary' : undefined,
                icon: 'target',
                onClick: () => { closePreflight(); startProject(preflightProject) },
              }, preflightFit.level === 'strong' ? '适配通过 · 开始工作' : '仍然开始工作')))) : null

      const tabs = [
        ['project', t('tab.project'), 'chart'],
        ['pool', t('tab.pool'), 'grid'],
        ['workspace', t('tab.workspace'), 'check'],
        ['talent', t('tab.talent'), 'users'],
        ['org', t('tab.org'), 'org'],
        ['match', t('tab.match'), 'target'],
        ['direct', t('tab.direct'), 'sparkle'],
      ]

      const memoUpdatedAt = data.memos && data.memos[memoProjectId] ? data.memos[memoProjectId].updatedAt : ''
      const memoPanel = memoOpen ? h('aside', { className: 'ot-memo', role: 'dialog', 'aria-label': t('memo.title') },
        h('div', { className: 'ot-memo-head' },
          h('div', { className: 'ot-memo-title' }, h(Icon, { name: 'note', size: 15 }), t('memo.title')),
          h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('common.close'), onClick: () => setMemoOpen(false) },
            h(Icon, { name: 'close', size: 13 }))),
        h('label', { className: 'ot-memo-project' },
          h('span', null, t('memo.project')),
          projects.length
            ? h('select', {
              className: 'ot-select',
              value: memoProjectId,
              onChange: event => selectMemoProject(event.target.value),
              'aria-label': t('memo.project'),
            }, projects.map(project => h('option', { key: project.id, value: project.id }, project.name || t('project.untitled'))))
            : h('span', { className: 'ot-memo-project-empty' }, t('memo.noProject'))),
        h('textarea', {
          className: 'ot-memo-text',
          rows: 7,
          maxLength: 8000,
          value: memoText,
          placeholder: t('memo.placeholder'),
          onChange: event => { setMemoText(event.target.value); setMemoStatus(null) },
        }),
        h('div', { className: 'ot-memo-foot' },
          h('span', { className: 'ot-memo-status' },
            memoStatus || (memoUpdatedAt
              ? t('memo.updated', { date: new Date(memoUpdatedAt).toLocaleString(locale === 'zh' ? 'zh-CN' : 'en-US', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) })
              : t('memo.hint'))),
          h('div', { className: 'ot-memo-actions' },
            h(Btn, { small: true, onClick: saveMemo }, t('memo.save')),
            h(Btn, { small: true, tone: 'primary', icon: 'check', disabled: !memoProject, onClick: openFeedbackFromMemo }, t('memo.toFeedback'))))) : null

      const feedbackDialog = feedbackTargetProject ? h('div', {
        className: 'ot-modal-scrim',
        onClick: () => setFeedbackTargetId(''),
      }, h('div', {
        className: 'ot-modal ot-feedback-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': t('project.recordFeedback'),
        onClick: event => event.stopPropagation(),
      },
        h('div', { className: 'ot-modal-head' },
          h('div', null,
            h('h3', { className: 'ot-modal-title' }, t('project.recordFeedback')),
            h('p', { className: 'ot-hint' }, t('project.feedbackFor', { name: feedbackTargetProject.name || t('project.untitled') }))),
          h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('common.close'), onClick: () => setFeedbackTargetId('') },
            h(Icon, { name: 'close', size: 13 }))),
        h('label', { className: 'ot-project-field' },
          h('span', null, t('feedback.pasteLabel')),
          h('textarea', {
            className: 'ot-textarea ot-paste-area',
            rows: 7,
            value: feedbackPaste,
            placeholder: t('feedback.pastePlaceholder'),
            onChange: event => { setFeedbackPaste(event.target.value); setFeedbackModalError(null) },
          })),
        h('p', { className: 'ot-hint' }, t('feedback.pasteHint')),
        feedbackPaste.trim() ? renderParsePreview(feedbackPasteParsed) : null,
        feedbackModalError ? h('p', { className: 'ot-hint ot-bad', role: 'status' }, feedbackModalError) : null,
        h('div', { className: 'ot-modal-actions' },
          h(Btn, { small: true, onClick: () => setFeedbackTargetId('') }, t('project.cancel')),
          h(Btn, { small: true, tone: 'primary', icon: 'check', onClick: saveDirectFeedback }, t('project.saveFeedback'))))) : null

      const employeeDialog = employeeModalOpen ? h('div', {
        className: 'ot-modal-scrim',
        onClick: () => setEmployeeModalOpen(false),
      }, h('div', {
        className: 'ot-modal ot-employee-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': employeeEditId ? t('employee.editTitle') : t('employee.createTitle'),
        onClick: event => event.stopPropagation(),
      },
        h('div', { className: 'ot-modal-head' },
          h('div', null,
            h('h3', { className: 'ot-modal-title' }, employeeEditId ? t('employee.editTitle') : t('employee.createTitle')),
            h('p', { className: 'ot-hint' }, employeeEditId ? t('employee.editHint') : t('employee.createHint'))),
          h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('common.close'), onClick: () => setEmployeeModalOpen(false) },
            h(Icon, { name: 'close', size: 13 }))),
        h('div', { className: 'ot-employee-form-grid' },
          h('label', { className: 'ot-project-field ot-employee-form-wide' },
            h('span', null, t('employee.name')),
            h('input', {
              className: 'ot-input',
              value: newEmployeeName,
              placeholder: t('employee.name'),
              autoFocus: true,
              onChange: event => { setNewEmployeeName(event.target.value); setEmployeeModalError(null) },
            })),
          h('label', { className: 'ot-project-field' },
            h('span', null, t('employee.roleLabel')),
            h('input', {
              className: 'ot-input',
              value: newEmployeeRole,
              placeholder: t('employee.defaultRole'),
              onChange: event => setNewEmployeeRole(event.target.value),
            })),
          h('label', { className: 'ot-project-field' },
            h('span', null, t('employee.level')),
            h('select', { className: 'ot-select', value: newEmployeeLevel, onChange: event => setNewEmployeeLevel(event.target.value) },
              ['P4', 'P5', 'P6', 'P7', 'P8', 'P9'].map(level => h('option', { key: level, value: level }, level)))),
          h('label', { className: 'ot-project-field' },
            h('span', null, t('employee.dept')),
            h('input', {
              className: 'ot-input',
              value: newEmployeeDept,
              placeholder: t('employee.defaultDept'),
              onChange: event => setNewEmployeeDept(event.target.value),
            })),
          h('label', { className: 'ot-project-field' },
            h('span', null, t('employee.team')),
            h('input', {
              className: 'ot-input',
              value: newEmployeeTeam,
              placeholder: t('employee.defaultTeam'),
              onChange: event => setNewEmployeeTeam(event.target.value),
            })),
          h('label', { className: 'ot-project-field' },
            h('span', null, t('employee.city')),
            h('input', {
              className: 'ot-input',
              value: newEmployeeCity,
              placeholder: '—',
              onChange: event => setNewEmployeeCity(event.target.value),
            })),
          h('label', { className: 'ot-project-field ot-employee-form-wide' },
            h('span', null, t('employee.focus')),
            h('input', {
              className: 'ot-input',
              value: newEmployeeFocus,
              placeholder: '—',
              onChange: event => setNewEmployeeFocus(event.target.value),
            })),
          h('label', { className: 'ot-project-field ot-employee-form-wide' },
            h('span', null, t('employee.skills')),
            h('textarea', {
              className: 'ot-textarea',
              rows: 2,
              value: newEmployeeSkills,
              placeholder: t('employee.skillsPlaceholder'),
              onChange: event => setNewEmployeeSkills(event.target.value),
            }))),
        employeeModalError ? h('p', { className: 'ot-hint ot-bad', role: 'status' }, employeeModalError) : null,
        h('div', { className: 'ot-modal-actions' },
          h(Btn, { small: true, onClick: () => setEmployeeModalOpen(false) }, t('employee.cancel')),
          h(Btn, { small: true, tone: 'primary', icon: 'check', onClick: createEmployee }, employeeEditId ? t('employee.updateSave') : t('employee.createSave'))))) : null

      const demandDialog = demandModalOpen ? h('div', {
        className: 'ot-modal-scrim',
        onClick: () => setDemandModalOpen(false),
      }, h('div', {
        className: 'ot-modal ot-demand-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': t('demand.title'),
        onClick: event => event.stopPropagation(),
      },
        h('div', { className: 'ot-modal-head' },
          h('div', null,
            h('h3', { className: 'ot-modal-title' }, t('demand.title')),
            h('p', { className: 'ot-hint' }, t('demand.hint'))),
          h('button', { type: 'button', className: 'ot-icon-btn', 'aria-label': t('common.close'), onClick: () => setDemandModalOpen(false) },
            h(Icon, { name: 'close', size: 13 }))),
        h('div', { className: 'ot-employee-form-grid' },
          h('label', { className: 'ot-project-field ot-employee-form-wide' },
            h('span', null, t('demand.name')),
            h('input', {
              className: 'ot-input',
              value: demandName,
              placeholder: t('match.namePlaceholder'),
              onChange: event => setDemandName(event.target.value),
            })),
          h('label', { className: 'ot-project-field ot-employee-form-wide' },
            h('span', null, t('demand.goal')),
            h('input', {
              className: 'ot-input',
              value: demandGoal,
              placeholder: t('demand.goalPlaceholder'),
              onChange: event => setDemandGoal(event.target.value),
            })),
          h('label', { className: 'ot-project-field' },
            h('span', null, t('demand.size')),
            h('input', {
              className: 'ot-input',
              type: 'number',
              min: 2,
              max: 8,
              value: demandSize,
              onChange: event => setDemandSize(event.target.value),
            }))),
        h('div', { className: 'ot-demand-skills' },
          h('div', { className: 'ot-demand-skills-head' },
            h('div', { className: 'ot-h3' }, t('demand.skills')),
            h(Btn, { small: true, icon: 'plus', onClick: addDemandSkill }, t('demand.addSkill'))),
          h('datalist', { id: 'ot-demand-skill-options' }, planSkillNames.map(name => h('option', { key: name, value: name }))),
          demandSkills.map((skill, index) => h('div', { key: index, className: 'ot-demand-skill-row' },
            h('input', {
              className: 'ot-input',
              list: 'ot-demand-skill-options',
              value: skill.name,
              placeholder: t('demand.skillPlaceholder'),
              'aria-label': t('demand.skill'),
              onChange: event => updateDemandSkill(index, { name: event.target.value }),
            }),
            h('select', {
              className: 'ot-select',
              value: String(skill.min),
              'aria-label': t('demand.min'),
              onChange: event => updateDemandSkill(index, { min: Number(event.target.value) }),
            }, [1, 2, 3, 4, 5].map(value => h('option', { key: value, value }, 'Lv.' + value))),
            h('select', {
              className: 'ot-select',
              value: String(skill.weight),
              'aria-label': t('demand.weight'),
              onChange: event => updateDemandSkill(index, { weight: Number(event.target.value) }),
            }, [1, 2, 3].map(value => h('option', { key: value, value }, t('demand.weightValue', { n: value })))),
            h('button', {
              type: 'button',
              className: 'ot-icon-btn',
              'aria-label': t('demand.remove'),
              onClick: () => removeDemandSkill(index),
            }, h(Icon, { name: 'close', size: 12 }))))),
        demandError ? h('p', { className: 'ot-hint ot-bad', role: 'status' }, demandError) : null,
        h('div', { className: 'ot-modal-actions' },
          h(Btn, { small: true, onClick: () => setDemandModalOpen(false) }, t('project.cancel')),
          h(Btn, { small: true, onClick: () => saveDemand(false) }, t('demand.save')),
          h(Btn, { small: true, tone: 'primary', icon: 'check', onClick: () => saveDemand(true) }, t('demand.saveSync'))))) : null

      return h('div', { className: 'ot-root' },
        h('style', null, CSS),
        h('div', { className: 'ot-ambient', 'aria-hidden': true, ref: ambientRef },
          h('div', { className: 'ot-ambient-grid' }),
          h('div', { className: 'ot-ambient-cursor' })),
        h('header', { className: 'ot-head' },
          h('div', { className: 'ot-brand' },
            h('span', { className: 'ot-mark' }, h(Icon, { name: 'org', size: 16 })),
            h('h1', { className: 'ot-title' }, t('page.title')))),
        h('nav', { className: 'ot-tabs', role: 'tablist' },
          tabs.map(item => h('button', {
            key: item[0], type: 'button', role: 'tab', className: 'ot-tab',
            id: 'ot-tab-' + item[0],
            'aria-selected': tab === item[0],
            'aria-controls': 'ot-panel-' + item[0],
            tabIndex: tab === item[0] ? 0 : -1,
            'data-on': tab === item[0] ? '' : undefined,
            onClick: () => setTab(item[0]),
            onKeyDown: event => {
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
              event.preventDefault()
              const current = tabs.findIndex(row => row[0] === tab)
              const next = tabs[(current + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
              setTab(next[0])
              window.setTimeout(() => {
                const node = document.getElementById('ot-tab-' + next[0])
                if (node) node.focus()
              }, 0)
            },
          },
            h(Icon, { name: item[2], size: 14 }),
            h('span', null, item[1]),
            item[0] === 'project' && projects.length ? h('span', { className: 'ot-tab-num' }, projects.length)
              : item[0] === 'pool' && requirementPool.length ? h('span', { className: 'ot-tab-num' }, requirementPool.length)
                : item[0] === 'workspace' && workspaceProjects.length ? h('span', { className: 'ot-tab-num' }, workspaceProjects.length)
                  : null))),
        h('div', {
          className: 'ot-body',
          role: 'tabpanel',
          id: 'ot-panel-' + tab,
          'aria-labelledby': 'ot-tab-' + tab,
        },
          tab === 'project' ? projectView : tab === 'pool' ? poolView : tab === 'workspace' ? workspaceView : tab === 'talent' ? talentView : tab === 'org' ? orgView : tab === 'direct' ? directView : matchView),
        note && tab !== 'talent' ? h('div', { className: 'ot-toast', role: 'status' }, note) : null,
        skillSearchDialog,
        memoPanel,
        feedbackDialog,
        employeeDialog,
        demandDialog,
        handoffDialog,
        preflightDialog,
      )
    }

    /* -------------------------------------------------------------------- css */

    const CSS = `@font-face{font-family:'OT Inter';src:url(data:font/woff2;base64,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) format('woff2');font-weight:100 900;font-style:normal;font-display:swap}

.ot-root{--ot-line:var(--dsw-alias-border-l1);--ot-line-2:var(--dsw-alias-border-l2);--ot-card:var(--dsw-alias-bg-layer-1);--ot-card-2:var(--dsw-alias-bg-layer-2);--ot-muted:var(--dsw-alias-label-secondary);--ot-faint:color-mix(in srgb,var(--dsw-alias-label-secondary) 88%,var(--dsw-alias-bg-base));--ot-brand:var(--dsw-alias-brand-primary);--ot-dept:var(--dsw-alias-brand-primary);--ot-fs-title:14px;--ot-fs-sub:12.5px;--ot-fs-body:12px;--ot-fs-meta:11.5px;--ot-fs-label:11px;height:100%;display:flex;flex-direction:column;min-width:0;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.55}
.ot-root *,.ot-root *:before,.ot-root *:after{box-sizing:border-box}
.ot-root button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left}
.ot-root h1,.ot-root h2,.ot-root h3,.ot-root p{margin:0}
.ot-root svg{display:block}
.ot-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;padding:18px 28px 0}
html[data-platform='darwin'] .ot-head{padding-top:calc(18px + var(--dsh-frame-top-clearance,0px))}
.ot-brand{display:flex;align-items:center;gap:10px;min-width:0}
.ot-mark{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;flex:none;color:var(--ot-brand);background:color-mix(in srgb,var(--ot-brand) 12%,var(--ot-card));border:1px solid color-mix(in srgb,var(--ot-brand) 26%,transparent)}
.ot-title{font-size:16px;line-height:22px;font-weight:600;letter-spacing:.005em;color:var(--dsw-alias-label-primary)}
.ot-sub{font-size:13px;line-height:19px;color:var(--ot-muted);margin-top:2px}
.ot-head-actions{display:flex;gap:8px;flex:none;padding-top:4px}
.ot-tabs{display:flex;gap:3px;align-self:flex-start;max-width:calc(100% - 56px);overflow-x:auto;scrollbar-width:none;margin:12px 28px 0;padding:4px;border:1px solid var(--ot-line);border-radius:999px;background:var(--ot-card)}
.ot-tabs::-webkit-scrollbar{display:none}
.ot-tab{flex:none}
.ot-tab{display:flex;align-items:center;gap:7px;height:34px;padding:0 15px;border-radius:999px;font-size:13px;color:var(--ot-muted);transition:background .15s,color .15s}
.ot-tab:hover{color:var(--dsw-alias-label-primary)}
.ot-tab[data-on]{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-weight:500}
.ot-tab[data-on] svg{color:var(--ot-brand)}
.ot-tab-num{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 6px;border-radius:10px;font-size:11px;background:color-mix(in srgb,var(--ot-brand) 13%,var(--ot-card));color:color-mix(in srgb,var(--ot-brand) 72%,var(--dsw-alias-label-primary))}
.ot-body{flex:1;min-height:0;display:flex;flex-direction:column;padding-top:18px}
.ot-pane{flex:1;min-height:0;display:flex;flex-direction:column;padding:0 28px 24px}
.ot-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 13px;border-radius:9px;border:1px solid var(--ot-line);background:var(--ot-card);color:var(--dsw-alias-label-primary);font-size:12.5px;white-space:nowrap;transition:background .15s,border-color .15s,opacity .15s}
.ot-btn:hover{background:var(--ot-card-2);border-color:var(--ot-line-2)}
.ot-btn:focus-visible{outline:2px solid color-mix(in srgb,var(--ot-brand) 60%,transparent);outline-offset:1px}
.ot-btn:disabled{opacity:.45;cursor:not-allowed}
.ot-btn-primary{background:var(--ot-brand);border-color:transparent;color:var(--dsw-alias-label-primary-foreground);font-weight:500}
.ot-btn-primary:hover{opacity:.92;border-color:transparent}
.ot-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,transparent)}
.ot-btn-sm{height:28px;padding:0 10px;font-size:12px;border-radius:8px}
.ot-btn-block{width:100%;height:36px;margin-top:14px}
.ot-input,.ot-select{height:32px;border-radius:9px;border:1px solid var(--ot-line);background:var(--dsw-alias-bg-base);color:inherit;padding:0 9px;font:inherit;font-size:13px;outline:none;min-width:0}
.ot-input:focus,.ot-select:focus,.ot-textarea:focus{border-color:color-mix(in srgb,var(--ot-brand) 65%,var(--ot-line));box-shadow:0 0 0 2px color-mix(in srgb,var(--ot-brand) 14%,transparent)}
.ot-select{padding-right:5px}
.ot-search{position:relative;display:flex;align-items:center;gap:6px;flex:1;min-width:180px;max-width:360px}
.ot-search svg{position:absolute;left:10px;color:var(--ot-faint);pointer-events:none}
.ot-search .ot-input{width:100%;padding-left:31px}
.ot-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:12px}
.ot-toolbar-right{display:flex;align-items:center;gap:10px;margin-left:auto}
.ot-chips{display:flex;flex-wrap:wrap;gap:5px;min-width:0}
.ot-chip-btn{height:28px;padding:0 11px;border-radius:999px;border:1px solid transparent;color:var(--ot-muted);font-size:12.5px}
.ot-chip-btn:hover{background:var(--ot-card);color:var(--dsw-alias-label-primary)}
.ot-chip-btn[data-on]{background:color-mix(in srgb,var(--ot-brand) 12%,var(--ot-card));color:color-mix(in srgb,var(--ot-brand) 72%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--ot-brand) 26%,transparent)}
.ot-toggle{display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--ot-muted);cursor:pointer;white-space:nowrap}
.ot-toggle input{accent-color:var(--ot-brand);margin:0}
.ot-sort{display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--ot-muted);white-space:nowrap}
.ot-sort .ot-select{height:30px}
.ot-import{margin-bottom:14px}
.ot-import-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ot-import-file{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px}
.ot-import-actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:10px}
.ot-spacer{flex:1}
.ot-reset-ask{display:flex;align-items:center;gap:9px;flex-wrap:wrap;font-size:12.5px;color:var(--ot-muted)}
.ot-textarea{width:100%;margin-top:9px;padding:11px 12px;border-radius:10px;border:1px solid var(--ot-line);background:var(--dsw-alias-bg-base);color:inherit;font:12px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace;resize:vertical;outline:none;min-height:82px}
.ot-status{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--ot-muted);padding:0 2px 14px;min-height:22px}
.ot-status-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-success-primary);flex:none}
.ot-note{color:var(--ot-brand);margin-left:4px}
.ot-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:20px}
.ot-guide-charts{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:-4px 0 16px}
.ot-chart-card{display:flex;flex-direction:column;gap:10px;padding:14px 16px;border:1px solid var(--ot-line);border-top:3px solid color-mix(in srgb,var(--ot-section,var(--ot-brand)) 65%,transparent);border-radius:14px;background:var(--ot-card);min-width:0}
.ot-chart-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ot-chart-meta{font-size:11px;color:var(--ot-muted);white-space:nowrap}
.ot-chart-visual{display:flex;align-items:center;gap:18px;min-width:0}
.ot-donut{position:relative;width:112px;height:112px;flex:none}
.ot-donut svg{display:block;width:100%;height:100%}
.ot-donut-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.ot-donut-center b{font-size:24px;line-height:28px;font-weight:600;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.ot-donut-center span{font-size:10.5px;color:var(--ot-muted)}
.ot-donut-legend{display:flex;flex-direction:column;gap:7px;min-width:0;flex:1}
.ot-legend-item{display:flex;align-items:center;gap:7px;font-size:11.5px;color:var(--ot-muted);min-width:0}
.ot-legend-dot{width:8px;height:8px;border-radius:2px;flex:none}
.ot-legend-item span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ot-legend-item b{margin-left:auto;font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.ot-bar-chart{display:flex;flex-direction:column;gap:8px;min-width:0}
.ot-bar-row{display:grid;grid-template-columns:minmax(74px,1fr) minmax(70px,1.5fr) 30px;align-items:center;gap:8px;min-width:0}
.ot-bar-label{font-size:11.5px;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-bar-track{height:8px;border-radius:999px;background:var(--ot-card-2);overflow:hidden;min-width:0}
.ot-bar-track i{display:block;height:100%;min-width:0;border-radius:999px;opacity:.82}
.ot-bar-value{font-size:12px;font-weight:600;text-align:right;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.ot-talent-chart{margin:0 0 14px}
.ot-stat{border:1px solid var(--ot-line);background:var(--ot-card);border-radius:14px;padding:14px 16px;display:grid;grid-template-columns:34px minmax(0,1fr);grid-template-rows:auto auto;gap:2px 12px;align-items:center}
.ot-stat-icon{grid-row:1/3;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;color:color-mix(in srgb,var(--ot-accent) 68%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--ot-accent) 14%,var(--ot-card));border:1px solid color-mix(in srgb,var(--ot-accent) 26%,transparent)}
.ot-stat-body{display:flex;flex-direction:column;gap:1px;min-width:0;grid-column:2;grid-row:1/3}
.ot-stat b{font-size:26px;line-height:30px;font-weight:600;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.ot-stat b small{font-size:12px;line-height:16px;font-weight:500;color:var(--ot-muted);margin-left:4px;letter-spacing:0}
.ot-stat-body span{font-size:12px;line-height:16px;color:var(--ot-muted)}
.ot-stat{width:100%;text-align:left;cursor:pointer;transition:border-color .15s,background .15s}
.ot-stat:hover{border-color:var(--ot-line-2);background:var(--ot-card-2)}
.ot-stat[data-on]{border-color:color-mix(in srgb,var(--ot-brand) 55%,var(--ot-line));background:color-mix(in srgb,var(--ot-brand) 6%,var(--ot-card))}
.ot-stat:focus-visible{outline:2px solid color-mix(in srgb,var(--ot-brand) 55%,transparent);outline-offset:1px}
.ot-stat-panel{display:flex;flex-direction:column;gap:8px;margin:-4px 0 18px;padding:14px 16px;border:1px solid var(--ot-line-2);border-radius:14px;background:var(--ot-card)}
.ot-stat-panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.ot-stat-panel-body{display:flex;flex-direction:column;gap:2px;max-height:260px;overflow:auto;min-height:0}
.ot-stat-line{display:flex;align-items:center;gap:10px;width:100%;padding:7px 7px;border-radius:8px;font-size:12px;text-align:left;color:var(--dsw-alias-label-primary)}
.ot-stat-line:hover{background:var(--ot-card-2)}
.ot-stat-line b{font-size:12.5px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none;max-width:190px}
.ot-stat-line .ot-stat-meta{font-size:11.5px;color:var(--ot-muted);margin-left:auto;text-align:right;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-stat-line svg{color:var(--ot-faint);flex:none}
.ot-stat-subhead{display:flex;align-items:baseline;gap:10px;margin-top:8px;padding:4px 7px 2px;border-top:1px solid var(--ot-line)}
.ot-stat-subhead b{font-size:12.5px;font-weight:600}
.ot-stat-subhead .ot-hint{font-size:11px}
.ot-stat-panel .ot-stat-line .ot-avatar{flex:none}
.ot-wb-body{position:relative;flex:1;min-height:0;display:flex}
.ot-grid{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(252px,1fr));gap:16px;padding:2px 4px 14px}
.ot-card{display:flex;flex-direction:column;gap:11px;padding:16px;border:1px solid var(--ot-line);border-radius:14px;background:var(--ot-card);transition:border-color .15s,background .15s,box-shadow .15s;min-width:0}
.ot-card:hover{border-color:var(--ot-line-2);background:color-mix(in srgb,var(--ot-dept) 4%,var(--ot-card))}
.ot-card:focus-visible{outline:2px solid color-mix(in srgb,var(--ot-dept) 55%,transparent);outline-offset:1px}
.ot-card[data-on]{border-color:color-mix(in srgb,var(--ot-dept) 62%,transparent);box-shadow:inset 3px 0 0 var(--ot-dept),0 0 0 1px color-mix(in srgb,var(--ot-dept) 45%,transparent)}
.ot-card-head{display:flex;align-items:center;gap:12px;min-width:0}
.ot-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:50%;background:color-mix(in srgb,var(--ot-dept) 16%,var(--ot-card));border:1px solid color-mix(in srgb,var(--ot-dept) 32%,transparent);color:color-mix(in srgb,var(--ot-dept) 52%,var(--dsw-alias-label-primary));font-weight:600;letter-spacing:.02em}
.ot-card-id{min-width:0;flex:1}
.ot-name{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;font-weight:600;line-height:20px;min-width:0}
.ot-name-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-level-pill{flex:none;margin-left:auto;font-size:11px;font-weight:500;padding:0 6px;height:19px;line-height:19px;border-radius:6px;color:var(--ot-muted);background:var(--ot-card-2);border:1px solid var(--ot-line)}
.ot-role{font-size:12px;line-height:17px;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-meta{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--ot-muted);min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ot-dept-dot{width:7px;height:7px;border-radius:50%;background:var(--ot-dept);opacity:.9;flex:none}
.ot-avail-row{display:flex;align-items:center;gap:8px}
.ot-avail{display:flex;align-items:center;gap:7px;min-width:0;flex:1}
.ot-avail-track{display:block;flex:1;height:6px;border-radius:3px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent);overflow:hidden;min-width:26px}
.ot-avail-track i{display:block;height:100%;border-radius:3px;background:var(--ot-avail-color,var(--ot-brand))}
.ot-avail-dot{width:5px;height:5px;border-radius:50%;background:var(--ot-avail-color,var(--ot-brand));flex:none}
.ot-avail-num{font-size:11.5px;color:var(--ot-muted);font-variant-numeric:tabular-nums;flex:none}
.ot-avail[data-tone="high"]{--ot-avail-color:var(--dsw-alias-state-success-primary)}
.ot-avail[data-tone="mid"]{--ot-avail-color:var(--dsw-alias-state-warn-primary)}
.ot-avail[data-tone="low"]{--ot-avail-color:var(--dsw-alias-state-error-primary)}
.ot-card-skills{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-height:22px}
.ot-chip{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 7px;border-radius:7px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);background:var(--ot-card-2);font-size:11.5px;white-space:nowrap;color:var(--dsw-alias-label-primary)}
.ot-chip-name{overflow:hidden;text-overflow:ellipsis;max-width:120px}
.ot-chip-meter{display:inline-flex;align-items:flex-end;gap:1px;height:8px}
.ot-chip-meter i{display:block;width:2px;height:5px;border-radius:1px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 14%,transparent)}
.ot-chip-meter i.on{height:8px;background:color-mix(in srgb,var(--ot-brand) 76%,var(--dsw-alias-label-primary))}
.ot-chip-level{font-size:11px;color:var(--ot-faint);font-variant-numeric:tabular-nums}
.ot-more{font-size:11px;color:var(--ot-faint);align-self:center}
.ot-focus{font-size:11.5px;color:var(--ot-muted);line-height:17px;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;min-height:17px}
.ot-focus span{color:var(--ot-faint)}
.ot-detail{position:fixed;top:50%;left:50%;right:auto;bottom:auto;transform:translate(-50%,-50%);width:720px;height:660px;max-width:calc(100% - 24px);max-height:calc(100% - 24px);min-width:340px;min-height:360px;resize:both;z-index:41;display:flex;flex-direction:column;gap:16px;padding:20px;overflow:auto;border:1px solid var(--ot-line-2);border-top:4px solid var(--ot-dept);border-radius:14px;background:var(--ot-card);box-shadow:0 24px 80px rgba(0,0,0,.32)}
.ot-detail:focus{outline:none}
.ot-detail-tools{display:flex;align-items:center;gap:2px;flex:none}
.ot-detail-size-btn{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;font-size:17px;line-height:1;color:var(--ot-muted);flex:none}
.ot-detail-size-btn:hover{background:var(--ot-card-2);color:var(--dsw-alias-label-primary)}
.ot-detail-size-btn:focus-visible{outline:2px solid color-mix(in srgb,var(--ot-brand) 60%,transparent);outline-offset:1px}
.ot-detail-resize-hint{margin:0;font-size:10.5px;line-height:16px;color:var(--ot-faint)}
.ot-detail::-webkit-resizer{background:linear-gradient(135deg,transparent 0 50%,color-mix(in srgb,var(--ot-muted) 40%,transparent) 50% 58%,transparent 58% 68%,color-mix(in srgb,var(--ot-muted) 55%,transparent) 68% 76%,transparent 76%)}
.ot-scrim{position:fixed;inset:0;z-index:40;background:color-mix(in srgb,var(--dsw-alias-bg-base) 52%,transparent)}
.ot-detail-head{display:flex;align-items:center;gap:12px}
.ot-detail-id{flex:1;min-width:0}
.ot-detail-name{font-size:17px;line-height:23px;font-weight:600}
.ot-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;color:var(--ot-muted);flex:none}
.ot-icon-btn:hover{background:var(--ot-card-2);color:var(--dsw-alias-label-primary)}
.ot-icon-btn-sm{width:24px;height:24px}
.ot-detail-meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 14px;padding:14px;border-radius:11px;background:var(--dsw-alias-bg-base);border:1px solid var(--ot-line)}
.ot-meta-cell{display:flex;flex-direction:column;gap:2px;min-width:0}
.ot-meta-cell span{font-size:11px;color:var(--ot-faint)}
.ot-meta-cell b{font-size:12.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-meta-cell:last-child:nth-child(3n+1){grid-column:1/-1}
.ot-focus-box{display:flex;flex-direction:column;gap:5px}
.ot-block-label{font-size:11px;color:var(--ot-faint)}
.ot-focus-box p{font-size:13px;line-height:20px}
.ot-detail-section{display:flex;flex-direction:column;gap:9px}
.ot-h3{font-size:var(--ot-fs-title);font-weight:600;line-height:20px;letter-spacing:.005em}
.ot-hint{font-size:11.5px;color:var(--ot-muted);line-height:17px}
.ot-skill-list{display:flex;flex-direction:column;gap:8px}
.ot-skill-row{display:flex;align-items:center;gap:10px;min-height:26px}
.ot-skill-name{font-size:12.5px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-level{display:inline-flex;gap:3px;flex:none}
.ot-level i{display:block;width:11px;height:6px;border-radius:2px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent)}
.ot-level i.on{background:color-mix(in srgb,var(--ot-brand) 82%,var(--dsw-alias-label-primary))}
.ot-level-sm i{width:7px;height:4px}
.ot-skill-lv{font-size:11px;color:var(--ot-muted);width:34px;text-align:right;font-variant-numeric:tabular-nums}
.ot-chip-wrap{display:flex;flex-wrap:wrap;gap:5px}
.ot-detail-foot{margin-top:auto;padding-top:6px;display:flex;flex-direction:column;gap:8px}
.ot-detail-foot>.ot-btn{width:100%}
.ot-detail-delete{display:flex;flex-direction:column;gap:6px;padding-top:7px;border-top:1px solid var(--ot-line)}
.ot-delete-confirm{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid color-mix(in srgb,#e05a7d 30%,var(--ot-line));border-radius:9px;background:color-mix(in srgb,#e05a7d 5%,var(--ot-card))}
.ot-delete-confirm span{font-size:11.5px;line-height:17px;color:var(--ot-muted)}
.ot-delete-confirm .ot-btn{width:100%}
.ot-employee-modal{width:min(600px,100%)}
.ot-demand-modal{width:min(700px,100%)}
.ot-demand-skills{display:flex;flex-direction:column;gap:8px;margin-top:4px;padding-top:10px;border-top:1px solid var(--ot-line)}
.ot-demand-skills-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ot-demand-skill-row{display:grid;grid-template-columns:minmax(0,1fr) 76px 84px 28px;gap:7px;align-items:center;min-width:0}
.ot-demand-skill-row .ot-input,.ot-demand-skill-row .ot-select{height:32px;font-size:12px;min-width:0}
.ot-demand-skill-row .ot-icon-btn{width:26px;height:26px;flex:none}
.ot-employee-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ot-employee-form-wide{grid-column:1 / -1}
.ot-employee-form-grid .ot-input,.ot-employee-form-grid .ot-select{height:32px;font-size:12px}
.ot-employee-form-grid .ot-textarea{font-size:12px}
.ot-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:var(--ot-muted);padding:44px 20px;text-align:center;min-height:220px}
.ot-empty svg{opacity:.5;margin-bottom:3px}
.ot-empty p{font-size:13.5px;font-weight:500;color:var(--dsw-alias-label-primary)}
.ot-empty .ot-muted{font-size:12.5px;max-width:360px}
.ot-muted{color:var(--ot-muted)}
.ot-good{color:var(--dsw-alias-state-success-primary)}
.ot-warn{color:var(--dsw-alias-state-warn-primary)}
.ot-bad{color:var(--dsw-alias-state-error-primary)}
.ot-footnote{font-size:11px;color:var(--ot-faint);padding:9px 2px 0;line-height:16px}
.ot-block{border:1px solid var(--ot-line);border-radius:14px;background:var(--ot-card);padding:16px}
.ot-org{flex-direction:row;gap:16px}
.ot-tree{width:248px;flex:none;overflow:auto;padding:2px 8px 2px 2px}
.ot-tree-dept{margin-bottom:14px}
.ot-tree-dept-name{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 9px 5px;font-size:11.5px;color:var(--ot-faint);letter-spacing:.02em}
.ot-tree-dept-label{display:flex;align-items:center;gap:7px}
.ot-tree-dept-dot{width:7px;height:7px;border-radius:50%;background:var(--ot-dept);flex:none}
.ot-tree-dept-count{font-size:11px;font-variant-numeric:tabular-nums}
.ot-tree-team{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;height:34px;padding:0 10px;border-radius:9px;font-size:13px;color:var(--ot-muted)}
.ot-tree-team:hover{background:var(--ot-card);color:var(--dsw-alias-label-primary)}
.ot-tree-team[data-on]{background:color-mix(in srgb,var(--ot-brand) 12%,var(--ot-card));color:color-mix(in srgb,var(--ot-brand) 72%,var(--dsw-alias-label-primary));font-weight:500}
.ot-tree-count{font-size:11px;padding:0 6px;height:18px;line-height:18px;border-radius:6px;background:var(--ot-card);color:var(--ot-muted);font-weight:400}
.ot-org-main{flex:1;min-width:0;overflow:auto;display:flex;flex-direction:column;gap:16px;padding-right:2px}
.ot-team-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:12px}
.ot-h2{font-size:16px;line-height:22px;font-weight:600}
.ot-team-stats{display:flex;gap:16px;font-size:12px;color:var(--ot-muted);flex-wrap:wrap}
.ot-team-stats b{font-size:13.5px;color:var(--dsw-alias-label-primary);font-weight:600}
.ot-roster{display:flex;flex-direction:column;gap:2px}
.ot-roster-row{display:flex;align-items:center;gap:12px;padding:9px 8px;border-radius:9px;transition:background .15s}
.ot-roster-row:hover{background:color-mix(in srgb,var(--ot-dept) 6%,var(--ot-card))}
.ot-roster-row[draggable]{cursor:grab}
.ot-roster-row[data-dragging]{opacity:.45}
.ot-tree-team[data-drag-over]{background:color-mix(in srgb,var(--ot-brand) 12%,var(--ot-card));color:var(--ot-brand);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ot-brand) 30%,transparent)}
.ot-roster-id{width:124px;flex:none;min-width:0}
.ot-roster-name{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:500}
.ot-lead{font-size:11px;font-weight:500;padding:0 5px;height:18px;line-height:18px;border-radius:5px;color:color-mix(in srgb,var(--ot-dept) 72%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--ot-dept) 12%,var(--ot-card))}
.ot-roster-skills{display:flex;flex-wrap:wrap;gap:5px;flex:1;min-width:0}
.ot-roster-row .ot-avail{max-width:136px}
.ot-link-btn{font-size:12px;color:color-mix(in srgb,var(--ot-brand) 78%,var(--dsw-alias-label-primary));white-space:nowrap;padding:3px 5px;border-radius:6px;flex:none}
.ot-link-btn:hover{background:color-mix(in srgb,var(--ot-brand) 10%,transparent)}
.ot-link-btn:disabled{opacity:.45;cursor:default}
.ot-link-btn:disabled:hover{background:transparent}
.ot-two-col{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.ot-cov-list{display:flex;flex-direction:column;gap:8px;margin-top:9px}
.ot-cov-row{display:flex;align-items:center;gap:9px}
.ot-cov-name{width:96px;flex:none;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-cov-track{flex:1;height:6px;border-radius:3px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent);overflow:hidden}
.ot-cov-track i{display:block;height:100%;border-radius:3px;background:var(--ot-brand);opacity:.72}
.ot-cov-num{width:58px;text-align:right;font-size:11px;color:var(--ot-muted);flex:none}
.ot-risk-list{display:flex;flex-direction:column;gap:7px;margin-top:9px}
.ot-risk{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--dsw-alias-state-warn-primary)}
.ot-risk-count{margin-left:auto;font-size:11px;color:var(--ot-muted);font-variant-numeric:tabular-nums}
.ot-advice-section{display:flex;flex-direction:column;gap:8px}
.ot-advice-list{display:flex;flex-direction:column;gap:10px}
.ot-advice{display:flex;flex-direction:column;gap:5px;padding:11px 12px;border:1px solid var(--ot-line);border-left:3px solid color-mix(in srgb,var(--ot-advice-color) 65%,var(--ot-line));border-radius:10px;background:var(--dsw-alias-bg-base)}
.ot-advice[data-action="upskill"]{--ot-advice-color:var(--dsw-alias-brand-primary)}
.ot-advice[data-action="mentor"]{--ot-advice-color:var(--dsw-alias-state-success-primary)}
.ot-advice[data-action="knowledge"]{--ot-advice-color:var(--dsw-alias-state-warn-primary)}
.ot-advice[data-action="external"]{--ot-advice-color:var(--dsw-alias-state-error-primary)}
.ot-advice-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ot-advice-skill{font-size:13px;font-weight:600;line-height:19px}
.ot-advice-badge{font-size:11px;line-height:18px;padding:0 7px;border-radius:999px;white-space:nowrap;color:color-mix(in srgb,var(--ot-advice-color) 72%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--ot-advice-color) 12%,transparent);border:1px solid color-mix(in srgb,var(--ot-advice-color) 28%,transparent)}
.ot-advice-diagnosis{font-size:11.5px;line-height:17px;color:var(--ot-muted)}
.ot-advice-reason{font-size:12px;line-height:18px;color:color-mix(in srgb,var(--ot-advice-color) 58%,var(--dsw-alias-label-primary))}
.ot-advice-row{display:flex;align-items:baseline;gap:8px;font-size:12px;line-height:18px}
.ot-advice-label{width:56px;flex:none;font-size:11px;color:var(--ot-faint)}
.ot-advice-value{color:var(--dsw-alias-label-primary);min-width:0}
.ot-advice-topics{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:2px}
.ot-topic{font-size:11px;line-height:18px;padding:0 6px;border-radius:5px;background:var(--ot-card-2);color:var(--ot-muted)}
.ot-train{display:flex;flex-direction:column;gap:10px;padding-top:16px;border-top:1px solid var(--ot-line)}
.ot-train-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.ot-train-actions{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
.ot-train-pool{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-height:24px}
.ot-train-chip{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 5px 0 8px;border-radius:7px;border:1px solid var(--ot-line);background:var(--ot-card-2);font-size:11.5px;color:var(--dsw-alias-label-primary)}
.ot-train-remove{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:4px;color:var(--ot-faint)}
.ot-train-remove:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent);color:var(--dsw-alias-state-error-primary)}
.ot-train-empty{font-size:11.5px;color:var(--ot-faint)}
.ot-train-status{--ot-train-color:var(--dsw-alias-label-secondary);display:flex;flex-direction:column;gap:3px;padding:10px 11px;border-radius:9px;border:1px solid var(--ot-line);background:color-mix(in srgb,var(--ot-train-color) 6%,transparent)}
.ot-train-status[data-tone="ok"]{--ot-train-color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--ot-train-color) 30%,transparent)}
.ot-train-status[data-tone="warn"]{--ot-train-color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--ot-train-color) 32%,transparent)}
.ot-train-status[data-tone="empty"]{--ot-train-color:var(--dsw-alias-label-secondary);background:transparent}
.ot-train-status-title{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:color-mix(in srgb,var(--ot-train-color) 55%,var(--dsw-alias-label-primary))}
.ot-train-status-hint{font-size:11.5px;line-height:17px;color:var(--ot-muted)}
.ot-train-plan{display:flex;flex-direction:column;gap:4px}
.ot-train-row{display:flex;align-items:baseline;gap:10px;font-size:12px;line-height:18px}
.ot-train-label{width:48px;flex:none;font-size:11px;color:var(--ot-faint)}
.ot-train-topics{display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.ot-train-fix{align-self:flex-start;margin-top:1px}
.ot-skill-center{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--ot-line);border-radius:10px;background:var(--dsw-alias-bg-base)}
.ot-skill-center-head{display:flex;align-items:center;gap:6px}
.ot-skill-center-head .ot-input{flex:1;height:30px;font-size:12px}
.ot-skill-groups{display:flex;flex-direction:column;gap:6px;max-height:220px;overflow:auto;padding-right:2px}
.ot-skill-group-title{font-size:11px;color:var(--ot-faint);padding:2px 2px}
.ot-skill-option{display:flex;align-items:flex-start;gap:7px;padding:5px 6px;border-radius:7px;cursor:pointer}
.ot-skill-option:hover{background:var(--ot-card-2)}
.ot-skill-option input{margin:2px 0 0;accent-color:var(--ot-brand);flex:none}
.ot-skill-option-text{display:flex;flex-direction:column;gap:1px;min-width:0}
.ot-skill-option-text b{font-size:12px;font-weight:500;line-height:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-skill-option-text small{font-size:11px;line-height:16px;color:var(--ot-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ot-skill-center-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid var(--ot-line);padding-top:8px}
.ot-manual{display:flex;gap:6px}
.ot-manual .ot-input{flex:1;height:28px;font-size:12px}
.ot-advice-open{align-self:flex-start;margin-top:1px}
.ot-advice-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:1px}
.ot-advice-actions .ot-advice-open{margin-top:0}
.ot-train-suggest{display:flex;flex-direction:column;gap:5px;padding:8px 9px;border:1px dashed var(--ot-line);border-radius:9px;background:color-mix(in srgb,var(--ot-brand) 3%,transparent)}
.ot-train-suggest .ot-train-label{width:auto;color:var(--ot-muted)}
.ot-suggest-chip{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;padding:3px 8px;border-radius:7px;border:1px solid var(--ot-line);background:var(--ot-card);color:var(--dsw-alias-label-primary)}
.ot-suggest-chip small{font-size:10.5px;color:var(--ot-faint)}
.ot-suggest-chip:hover{border-color:var(--ot-brand);color:var(--ot-brand)}
.ot-matrix-wrap{overflow:auto;margin-top:9px;border:1px solid var(--ot-line);border-radius:10px}
.ot-matrix{border-collapse:separate;border-spacing:0;width:100%;min-width:640px;font-size:12px}
.ot-matrix th,.ot-matrix td{padding:7px 8px;text-align:center;border-bottom:1px solid color-mix(in srgb,var(--ot-line) 60%,transparent);font-weight:400;white-space:nowrap;height:36px}
.ot-matrix thead th{font-size:11px;color:var(--ot-faint);position:sticky;top:0;background:var(--ot-card);z-index:2}
.ot-matrix tbody th{text-align:left;font-size:12px;color:var(--ot-muted);position:sticky;left:0;background:var(--ot-card);z-index:1;min-width:112px}
.ot-matrix thead th:first-child{left:0;z-index:3}
.ot-matrix tbody tr:last-child th,.ot-matrix tbody tr:last-child td{border-bottom:0}
.ot-matrix td{color:var(--ot-muted);font-variant-numeric:tabular-nums;min-width:56px}
.ot-match{display:flex;flex:1;min-height:0;flex-direction:row;gap:18px}
.ot-match-page{gap:0}
.ot-plan{width:380px;flex:none;overflow:auto;display:flex;flex-direction:column;gap:0}
.ot-plan-head{display:flex;flex-direction:column;gap:5px;margin-bottom:12px}
.ot-plan-head .ot-muted{font-size:11px;line-height:16px}
.ot-field{display:flex;flex-direction:column;gap:5px;margin-bottom:10px;min-width:0}
.ot-field-label{font-size:11.5px;color:var(--ot-faint)}
.ot-field-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ot-skills-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:16px 0 8px;padding-top:16px;border-top:1px solid var(--ot-line)}
.ot-req-list{display:flex;flex-direction:column;gap:8px}
.ot-req{padding:9px 10px;border:1px solid var(--ot-line);border-radius:10px;background:var(--dsw-alias-bg-base)}
.ot-req-top{display:flex;align-items:center;gap:5px}
.ot-req-name{flex:1;min-width:0;border:0;background:transparent;height:26px;padding:0 2px;font-size:12.5px;font-weight:500}
.ot-req-name:focus{box-shadow:none;border-color:transparent}
.ot-req-bottom{display:flex;gap:12px;margin-top:4px}
.ot-mini-field{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--ot-faint)}
.ot-select-sm{height:25px;font-size:11.5px;padding:0 3px}
.ot-history{margin-top:16px;padding-top:14px;border-top:1px solid var(--ot-line);display:flex;flex-direction:column;gap:5px}
.ot-history .ot-h3{margin-bottom:3px}
.ot-history-row{display:flex;align-items:center;gap:8px;padding:8px 7px;border-radius:8px;font-size:12px;width:100%}
.ot-history-row:hover{background:var(--ot-card-2)}
.ot-history-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-history-meta{color:color-mix(in srgb,var(--ot-brand) 78%,var(--dsw-alias-label-primary));font-size:11px;white-space:nowrap}
.ot-history-time{color:var(--ot-faint);font-size:11px;font-variant-numeric:tabular-nums}
.ot-results{flex:1;min-width:0;overflow:auto;display:flex;flex-direction:column;gap:14px;padding-right:2px}
.ot-base-team{display:flex;flex-direction:column;gap:8px;padding:12px 13px;border:1px solid var(--ot-line-2);border-left:3px solid #17a398;border-radius:12px;background:color-mix(in srgb,#17a398 4%,var(--ot-card))}
.ot-base-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.ot-base-count{font-size:11px;color:var(--ot-muted);white-space:nowrap;padding-top:3px}
.ot-base-list{display:flex;flex-direction:column;gap:3px;max-height:210px;overflow:auto}
.ot-base-member{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:7px;background:var(--dsw-alias-bg-base);min-width:0}
.ot-base-member-id{display:flex;flex-direction:column;gap:1px;flex:1;min-width:0}
.ot-base-member-id b{font-size:12px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-base-member-id small{font-size:11px;color:var(--ot-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-base-member .ot-icon-btn{width:24px;height:24px;flex:none}
.ot-base-empty{padding:3px 0}
.ot-base-add{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ot-base-add .ot-select{flex:1;min-width:180px;height:30px;font-size:11.5px}
.ot-member-tag{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:5px;font-size:10.5px;font-weight:500;white-space:nowrap}
.ot-member-tag[data-kind="base"]{color:#0f7f76;background:color-mix(in srgb,#17a398 12%,transparent)}
.ot-member-tag[data-kind="new"]{color:#a66a16;background:color-mix(in srgb,#e0932f 13%,transparent)}
.ot-results-inner{display:flex;flex-direction:column;gap:14px}
.ot-results-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ot-results-head .ot-muted{font-size:11.5px}
.ot-result{border:1px solid var(--ot-line);border-radius:14px;background:var(--ot-card);padding:16px;display:flex;flex-direction:column;gap:12px;transition:border-color .15s}
.ot-result[data-on]{border-color:color-mix(in srgb,var(--ot-brand) 42%,var(--ot-line))}
.ot-result-head{display:flex;align-items:center;gap:14px}
.ot-rank{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9px;font-size:13px;font-weight:600;color:color-mix(in srgb,var(--ot-brand) 72%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--ot-brand) 12%,var(--ot-card));flex:none}
.ot-rank[data-rank="1"]{color:color-mix(in srgb,#c28a1a 65%,var(--dsw-alias-label-primary));background:color-mix(in srgb,#e8b44a 18%,var(--ot-card))}
.ot-score{display:flex;align-items:center;justify-content:center;width:64px;height:64px;flex:none}
.ot-score-ring{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:conic-gradient(var(--ot-score-color) calc(var(--ot-p) * 1%),color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent) 0)}
.ot-score-inner{display:flex;flex-direction:column;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;background:var(--ot-card)}
.ot-score b{font-size:20px;line-height:22px;font-weight:600;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.ot-score-inner span{font-size:11px;line-height:14px;color:var(--ot-faint)}
.ot-score[data-tone="high"]{--ot-score-color:var(--dsw-alias-state-success-primary)}
.ot-score[data-tone="mid"]{--ot-score-color:var(--dsw-alias-brand-primary)}
.ot-score[data-tone="low"]{--ot-score-color:var(--dsw-alias-state-warn-primary)}
.ot-result-title{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.ot-result-name{font-size:14px;font-weight:600}
.ot-avatars{display:flex;align-items:center;gap:0;min-width:0}
.ot-avatars .ot-avatar{margin-left:-7px;box-shadow:0 0 0 2px var(--ot-card)}
.ot-avatars .ot-avatar:first-child{margin-left:0}
.ot-result-meta{margin-left:9px;font-size:12px;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-result-toggle{align-self:flex-start;margin-top:3px}
.ot-breakdown{display:grid;grid-template-columns:repeat(2,minmax(140px,1fr));gap:8px 18px}
.ot-bd-row{display:flex;align-items:center;gap:8px}
.ot-bd-label{width:56px;flex:none;font-size:11px;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-bd-track{flex:1;height:6px;border-radius:3px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent);overflow:hidden}
.ot-bd-track i{display:block;height:100%;border-radius:3px;background:var(--ot-dim,var(--ot-brand));opacity:.9}
.ot-bd-num{width:34px;text-align:right;font-size:11px;color:var(--ot-muted);font-variant-numeric:tabular-nums}
.ot-gaps{display:flex;align-items:flex-start;gap:7px;flex-wrap:wrap;font-size:11.5px;padding:8px 10px;border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent)}
.ot-gaps[data-warn]{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 9%,transparent);box-shadow:inset 2px 0 0 color-mix(in srgb,var(--dsw-alias-state-warn-primary) 55%,transparent)}
.ot-gap-label{color:var(--ot-faint);flex:none;font-size:11px}
.ot-gap{display:inline-flex;align-items:center;gap:4px;color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent);padding:2px 7px;border-radius:6px}
.ot-result-body{display:flex;flex-direction:column;gap:14px;border-top:1px solid var(--ot-line);padding-top:12px}
.ot-table-wrap{overflow:auto}
.ot-table{border-collapse:collapse;width:100%;font-size:12px}
.ot-table th,.ot-table td{padding:8px 9px;text-align:left;border-bottom:1px solid color-mix(in srgb,var(--ot-line) 65%,transparent);vertical-align:middle}
.ot-table th{font-size:11px;color:var(--ot-faint);font-weight:400}
.ot-table tr:last-child td{border-bottom:0}
.ot-table-person{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.ot-mini-chip{font-size:11px;padding:2px 6px;border-radius:5px;background:var(--ot-card-2);color:var(--ot-muted);white-space:nowrap}
.ot-impact{display:flex;flex-direction:column;gap:6px}
.ot-impact .ot-hint{margin-bottom:3px}
.ot-impact-row{display:flex;align-items:center;gap:9px;font-size:11.5px}
.ot-impact-name{width:76px;flex:none;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-impact-bar{flex:1;height:6px;border-radius:3px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent);overflow:hidden;min-width:50px}
.ot-impact-bar i{display:block;height:100%;border-radius:3px;background:var(--ot-brand);opacity:.68}
.ot-impact-num{width:36px;text-align:right;font-variant-numeric:tabular-nums;color:var(--ot-muted)}
.ot-impact .ot-muted{font-size:11px;color:var(--ot-faint);white-space:nowrap}
.ot-backup{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;padding:4px 8px;border-radius:7px;border:1px solid var(--ot-line);color:var(--ot-muted)}
.ot-backup:hover{color:var(--dsw-alias-label-primary);border-color:var(--ot-line-2)}
.ot-project{display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid var(--ot-line-2);border-radius:14px;background:var(--ot-card);box-shadow:0 1px 0 color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent)}
.ot-project-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.ot-project-status{font-size:11px;padding:3px 9px;border-radius:999px;border:1px solid var(--ot-line);color:var(--ot-muted);background:var(--ot-card-2);white-space:nowrap}
.ot-project-status[data-status="active"]{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 35%,var(--ot-line));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,transparent)}
.ot-project-status[data-status="reviewed"]{color:var(--ot-brand);border-color:color-mix(in srgb,var(--ot-brand) 35%,var(--ot-line));background:color-mix(in srgb,var(--ot-brand) 8%,transparent)}
.ot-project-meta{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:12px}
.ot-project-field{display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--ot-muted);min-width:0}
.ot-project-field .ot-input{height:30px;font-size:12px}
.ot-project-field p{font-size:12px;line-height:1.55;color:var(--dsw-alias-label-primary)}
.ot-project-members{display:flex;flex-direction:column;gap:2px;border-top:1px solid var(--ot-line);padding-top:8px}
.ot-project-member{display:flex;align-items:center;gap:8px;padding:6px 4px;border-radius:8px;min-width:0}
.ot-project-member:hover{background:var(--ot-card-2)}
.ot-project-member-id{display:flex;flex-direction:column;gap:1px;min-width:88px;max-width:160px}
.ot-project-member-id b{font-size:12.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-project-member-id small{font-size:11px;color:var(--ot-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-project-covers{display:flex;align-items:center;gap:4px;flex-wrap:wrap;flex:1;min-width:0}
.ot-project-avail{font-size:11.5px;color:var(--ot-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.ot-project-acceptor{display:flex;align-items:center;gap:6px;padding:7px 8px;border:1px solid color-mix(in srgb,#17a398 25%,var(--ot-line));border-radius:8px;background:color-mix(in srgb,#17a398 5%,var(--ot-card));font-size:11.5px;min-width:0}
.ot-project-acceptor svg{color:#17a398;flex:none}
.ot-project-acceptor b{font-size:11.5px;font-weight:600;color:#17a398;white-space:nowrap}
.ot-project-acceptor span{font-size:12px;color:var(--dsw-alias-label-primary);white-space:nowrap}
.ot-project-acceptor small{font-size:11px;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ot-project-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;border-top:1px solid var(--ot-line);padding-top:10px}
.ot-project-form{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--ot-line);border-radius:10px;background:var(--dsw-alias-bg-base)}
.ot-project-form-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ot-project-form .ot-textarea{font-size:12px;min-height:52px}
.ot-project-form-actions{display:flex;align-items:center;gap:8px;justify-content:flex-end}
.ot-project-history{display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--ot-line);padding-top:10px}
.ot-project-feedback{padding:8px 10px;border-radius:9px;background:var(--ot-card-2);font-size:12px;line-height:1.55}
.ot-project-feedback-head{display:flex;justify-content:space-between;gap:8px;color:var(--ot-faint);font-size:11px;margin-bottom:3px}
.ot-project-feedback-head b{font-size:11.5px;font-weight:500;color:var(--ot-muted)}
.ot-project-feedback p{margin-top:2px;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.ot-project-feedback p span{color:var(--ot-faint);font-size:11px}
.ot-scrim-top{position:fixed;inset:0;z-index:30;display:block!important;background:rgba(10,14,24,.42)}
.ot-skill-search{position:fixed;z-index:31;top:50%;left:50%;transform:translate(-50%,-50%);width:min(680px,calc(100vw - 32px));max-height:min(82vh,760px);display:flex;flex-direction:column;gap:12px;padding:20px;border:1px solid var(--ot-line-2);border-radius:16px;background:var(--ot-card);box-shadow:0 24px 80px rgba(0,0,0,.3);overflow:auto}
.ot-skill-search-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.ot-skill-search-title{display:flex;align-items:flex-start;gap:10px;min-width:0}
.ot-skill-search-mark{display:flex;align-items:center;justify-content:center;width:32px;height:32px;flex:none;border-radius:9px;color:var(--ot-brand);background:color-mix(in srgb,var(--ot-brand) 10%,transparent);border:1px solid color-mix(in srgb,var(--ot-brand) 22%,transparent)}
.ot-skill-search-title-text{font-size:16px;line-height:22px;font-weight:600}
.ot-skill-search-target{display:flex;align-items:center;gap:9px;padding:9px 10px;border:1px solid var(--ot-line);border-radius:10px;background:var(--dsw-alias-bg-base);min-width:0}
.ot-skill-search-target .ot-avatar{flex:none}
.ot-skill-search-target-id{display:flex;flex-direction:column;gap:1px;min-width:0}
.ot-skill-search-target-label{font-size:11px;color:var(--ot-faint)}
.ot-skill-search-target-id b{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-skill-search-target-meta{margin-left:auto;font-size:11px;color:var(--ot-muted);text-align:right;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-search-form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:stretch}
.ot-search-field{display:flex;align-items:center;gap:8px;min-width:0;height:38px;padding:0 12px;border:1px solid var(--ot-line-2);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--ot-muted);transition:border-color .15s,box-shadow .15s}
.ot-search-field:focus-within{border-color:color-mix(in srgb,var(--ot-brand) 55%,var(--ot-line));box-shadow:0 0 0 2px color-mix(in srgb,var(--ot-brand) 12%,transparent)}
.ot-search-field svg{flex:none;color:var(--ot-faint)}
.ot-search-input{display:block;width:100%;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;appearance:none}
.ot-search-input::placeholder{color:var(--ot-faint)}
.ot-search-submit{display:flex}
.ot-search-submit .ot-btn{height:38px;min-width:88px;padding:0 16px}
.ot-search-footline{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ot-search-open-github{font-size:11.5px;color:var(--ot-brand);text-decoration:none;white-space:nowrap}
.ot-search-open-github:hover{text-decoration:underline}
.ot-search-state{display:flex;align-items:flex-start;gap:9px;padding:10px 11px;border-radius:10px;border:1px solid var(--ot-line);background:var(--dsw-alias-bg-base);color:var(--ot-muted);font-size:12px;line-height:1.55}
.ot-search-state svg{flex:none;margin-top:1px;color:var(--ot-faint)}
.ot-search-state b{display:block;font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}
.ot-search-state p{margin-top:2px;font-size:11.5px;color:var(--ot-muted)}
.ot-search-state[data-tone="warn"]{border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 30%,var(--ot-line));background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 6%,var(--dsw-alias-bg-base))}
.ot-search-state[data-tone="warn"] svg{color:var(--dsw-alias-state-warn-primary)}
.ot-search-state[data-tone="loading"]{color:var(--ot-muted)}
.ot-search-state[data-tone="empty"]{border-style:dashed}
.ot-search-section{display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--ot-line);padding-top:10px;margin-top:2px}
.ot-search-source{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--ot-muted);margin-bottom:2px}
.ot-search-source svg{color:var(--ot-faint)}
.ot-search-source-count{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 6px;margin-left:2px;border-radius:9px;background:var(--ot-card-2);color:var(--ot-faint);font-size:11px;font-variant-numeric:tabular-nums}
.ot-search-result{padding:9px 10px;border:1px solid var(--ot-line);border-radius:10px;display:flex;flex-direction:column;gap:4px;min-width:0;background:var(--dsw-alias-bg-base);margin-top:3px}
.ot-search-result:hover{border-color:var(--ot-line-2);background:var(--ot-card-2)}
.ot-search-result-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.ot-search-result-head b{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:360px}
.ot-search-result-meta{display:flex;align-items:center;gap:10px;font-size:11px;color:var(--ot-faint)}
.ot-search-badge{font-size:11px;padding:1px 7px;border-radius:999px;color:var(--ot-brand);background:color-mix(in srgb,var(--ot-brand) 9%,transparent);white-space:nowrap}
.ot-search-badge-github{color:var(--dsw-alias-label-secondary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent)}
.ot-search-desc{font-size:11.5px;line-height:1.5;color:var(--ot-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.ot-search-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:3px}
.ot-search-link{font-size:11.5px;margin-left:auto;color:var(--ot-brand);text-decoration:none}
.ot-search-link:hover{text-decoration:underline}
.ot-search-footer-hint{color:var(--ot-faint)!important}
.ot-skill-search .ot-hint{margin:0}
.ot-skill-search .ot-good{color:var(--dsw-alias-state-success-primary)}
.ot-page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:2px 0 14px}
.ot-page-kicker{display:block;font-size:11px;line-height:15px;font-weight:500;color:var(--ot-brand);letter-spacing:.04em;margin-bottom:1px}
.ot-page-title{font-size:19px;line-height:26px;font-weight:600}
.ot-page-sub{font-size:12px;line-height:18px;color:var(--ot-muted);margin-top:2px}
.ot-page-count{font-size:12px;color:var(--ot-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.ot-page-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ot-guide{overflow:auto;padding-bottom:24px}
.ot-guide-hero{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(260px,.9fr);gap:14px}
.ot-guide-hero-main{position:relative;padding:20px;border:1px solid var(--ot-line-2);border-radius:14px;background:linear-gradient(135deg,color-mix(in srgb,var(--ot-brand) 6%,var(--ot-card)),var(--ot-card) 58%);min-width:0}
.ot-guide-kicker{font-size:11px;font-weight:500;color:var(--ot-brand);letter-spacing:.02em}
.ot-guide-title{font-size:22px;line-height:29px;font-weight:600;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-guide-desc{font-size:12.5px;line-height:19px;color:var(--ot-muted);margin:3px 0 9px}
.ot-guide-req-chips{margin-bottom:1px}
.ot-guide-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:13px}
.ot-guide-hero-side{padding:16px;border:1px solid color-mix(in srgb,var(--ot-brand) 24%,var(--ot-line));border-radius:14px;background:color-mix(in srgb,var(--ot-brand) 4%,var(--ot-card));display:flex;flex-direction:column;gap:7px;justify-content:center;min-width:0}
.ot-guide-side-label{font-size:11px;color:var(--ot-muted)}
.ot-guide-score{display:flex;align-items:baseline;gap:6px}
.ot-guide-score b{font-size:32px;line-height:36px;font-weight:600;color:var(--ot-brand);font-variant-numeric:tabular-nums}
.ot-guide-score span{font-size:11px;color:var(--ot-muted)}
.ot-guide-side-meta{font-size:11.5px;color:var(--ot-muted)}
.ot-guide-team-config{display:flex;flex-direction:column;gap:3px;max-height:150px;overflow:auto;min-width:0}
.ot-guide-team-member{display:flex;align-items:center;gap:7px;padding:3px 0;min-width:0}
.ot-guide-team-member>div{display:flex;flex-direction:column;gap:0;min-width:0}
.ot-guide-team-member b{font-size:11.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-guide-team-member small{font-size:10.5px;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-guide-gap-box{display:flex;flex-direction:column;gap:5px;margin-top:5px;padding:8px;border:1px solid color-mix(in srgb,#e0932f 28%,var(--ot-line));border-radius:8px;background:color-mix(in srgb,#e0932f 5%,var(--ot-card))}
.ot-guide-gap-heading{font-size:10.5px;font-weight:600;color:#a66a16}
.ot-guide-gap-item{display:flex;flex-direction:column;gap:1px;min-width:0}
.ot-guide-gap-item b{font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.ot-guide-gap-item span{font-size:10.5px;line-height:15px;color:var(--ot-muted)}
.ot-guide-covered{margin-top:4px;padding:5px 7px;border-radius:7px;font-size:10.5px;color:#0f7f76;background:color-mix(in srgb,#17a398 8%,transparent)}
.ot-guide-side-empty{font-size:12px;line-height:18px;color:var(--ot-muted);min-height:38px}
.ot-guide-hero-side .ot-avatars .ot-avatar{box-shadow:0 0 0 2px var(--ot-card)}
.ot-guide-dirty{margin-top:8px}
.ot-guide > .ot-stats{margin-top:14px}
.ot-guide-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px;margin-top:16px}
.ot-guide-card{padding:14px;border:1px solid var(--ot-line);border-radius:14px;background:var(--ot-card);display:flex;flex-direction:column;gap:7px;min-width:0}
.ot-guide-card-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:2px}
.ot-guide-card-head .ot-muted{font-size:11px}
.ot-guide-project{display:flex;align-items:center;gap:8px;padding:8px 9px;border:1px solid var(--ot-line);border-radius:9px;background:var(--dsw-alias-bg-base);min-width:0}
.ot-guide-project-main{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.ot-guide-project-main b{font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-guide-project-main small{font-size:11px;color:var(--ot-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-guide-project-feedback{font-size:11px;color:var(--ot-muted);white-space:nowrap}
.ot-guide-project .ot-link-btn{flex:none;font-size:11.5px}
.ot-guide-history{display:flex;align-items:center;gap:8px;width:100%;padding:8px 9px;border:1px solid var(--ot-line);border-radius:9px;background:var(--dsw-alias-bg-base);text-align:left;min-width:0}
.ot-guide-history:hover{border-color:var(--ot-line-2);background:var(--ot-card-2)}
.ot-guide-history-main{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.ot-guide-history-main b{font-size:12.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-guide-history-main small{font-size:11px;color:var(--ot-faint)}
.ot-guide-history-date{font-size:11px;color:var(--ot-faint);white-space:nowrap}
.ot-guide-empty{display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:12px;border:1px dashed var(--ot-line);border-radius:9px;color:var(--ot-muted);font-size:12px;line-height:18px}
.ot-guide-empty svg{color:var(--ot-faint);margin-bottom:1px}
.ot-guide-empty .ot-btn{margin-top:2px}
.ot-guide-card{border-top:3px solid color-mix(in srgb,var(--ot-section,var(--ot-brand)) 62%,transparent)}
.ot-guide-card-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ot-guide-card-tools .ot-muted{font-size:11px;white-space:nowrap}
.ot-pselect{display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 8px;border:1px solid var(--ot-line);border-radius:8px;background:var(--dsw-alias-bg-base);min-width:150px;max-width:230px;transition:border-color .15s,box-shadow .15s}
.ot-pselect:focus-within{border-color:color-mix(in srgb,var(--ot-brand) 48%,var(--ot-line));box-shadow:0 0 0 2px color-mix(in srgb,var(--ot-brand) 10%,transparent)}
.ot-pselect svg{color:var(--ot-faint);flex:none}
.ot-pselect .ot-input{width:100%;height:24px;min-width:0;padding:0;border:0;outline:0;background:transparent;font-size:11.5px}
.ot-guide-stack{display:flex;flex-direction:column;gap:14px;margin-top:16px}
.ot-outcome-list{display:flex;flex-direction:column;gap:7px}
.ot-outcome-item{display:flex;flex-direction:column;gap:4px;width:100%;padding:9px 10px;border:1px solid var(--ot-line);border-radius:9px;background:var(--dsw-alias-bg-base);text-align:left;min-width:0}
.ot-outcome-item:hover{border-color:var(--ot-line-2);background:var(--ot-card-2)}
.ot-outcome-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.ot-outcome-head b{font-size:13.5px;font-weight:600;line-height:19px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-outcome-head span{font-size:11px;color:var(--ot-faint);white-space:nowrap}
.ot-outcome-summary{font-size:var(--ot-fs-body);line-height:1.55;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.ot-outcome-tags{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ot-outcome-tag{font-size:11px;padding:1px 6px;border-radius:5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:var(--ot-card-2);color:var(--ot-muted)}
.ot-outcome-tag[data-tone="rose"]{color:#e05a7d;background:color-mix(in srgb,#e05a7d 8%,transparent)}
.ot-outcome-tag[data-tone="amber"]{color:#b8751f;background:color-mix(in srgb,#e0932f 9%,transparent)}
.ot-outcome-tag[data-tone="blue"]{color:#4c7df0;background:color-mix(in srgb,#4c7df0 8%,transparent)}
.ot-recent-list{display:flex;flex-direction:column;gap:5px}
.ot-recent-project{display:flex;align-items:center;gap:8px;width:100%;padding:8px 9px;border:1px solid var(--ot-line);border-radius:8px;background:var(--dsw-alias-bg-base);text-align:left;min-width:0}
.ot-recent-project:hover{border-color:var(--ot-line-2);background:var(--ot-card-2)}
.ot-recent-project-main{display:flex;flex-direction:column;gap:1px;flex:1;min-width:0}
.ot-recent-project-main b{font-size:13px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-recent-project-main small{font-size:11px;color:var(--ot-faint)}
.ot-recent-project-progress{width:40px;text-align:right;font-size:12px;font-weight:600;color:#4c7df0;font-variant-numeric:tabular-nums}
.ot-recent-project-outcomes{font-size:11px;color:var(--ot-muted);white-space:nowrap}
.ot-recent-project .ot-project-status{font-size:11px;padding:2px 7px}
.ot-guide-hero-main{border-top:3px solid color-mix(in srgb,var(--ot-brand) 62%,transparent)}
.ot-section-kicker{display:block;font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--ot-section,var(--ot-brand))}
.ot-guide-req-block{display:flex;flex-direction:column;gap:6px;margin-top:2px}
.ot-guide-req-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ot-guide-req-label{font-size:11px;color:var(--ot-muted)}
.ot-guide-req-main{display:inline-flex;align-items:baseline;gap:6px;padding:5px 9px;border-radius:9px;border:1px solid color-mix(in srgb,var(--ot-brand) 28%,var(--ot-line));background:color-mix(in srgb,var(--ot-brand) 8%,var(--ot-card))}
.ot-guide-req-main b{font-size:13px;font-weight:600}
.ot-guide-req-main span{font-size:11.5px;color:var(--ot-brand)}
.ot-guide-req-main small{font-size:11px;color:var(--ot-muted)}
.ot-guide-req-toggle{margin-left:auto;font-size:11.5px}
.ot-guide-all-reqs{margin-top:2px}
.ot-warnings{display:flex;flex-direction:column;gap:10px;margin-top:16px;padding:14px;border:1px solid var(--ot-line);border-top:3px solid color-mix(in srgb,var(--ot-section,var(--ot-brand)) 62%,transparent);border-radius:14px;background:color-mix(in srgb,var(--ot-section,var(--ot-brand)) 3%,var(--ot-card))}
.ot-warning-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,.68fr);gap:10px;min-width:0}
.ot-alert-matrix{display:flex;flex-direction:column;min-width:0;border:1px solid var(--ot-line);border-radius:10px;overflow:hidden;background:var(--dsw-alias-bg-base)}
.ot-alert-matrix-head,.ot-alert-row{display:grid;grid-template-columns:minmax(0,1fr) 48px 48px 48px 72px;align-items:center;gap:5px;padding:8px 9px;min-width:0}
.ot-alert-matrix-head{font-size:10.5px;color:var(--ot-faint);background:var(--ot-card-2);border-bottom:1px solid var(--ot-line)}
.ot-alert-matrix-head .ot-alert-project{color:var(--ot-faint);font-weight:500}
.ot-alert-col-label{text-align:center;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ot-alert-col-label[data-tone="rose"]{color:#c94c70}
.ot-alert-col-label[data-tone="amber"]{color:#a66a16}
.ot-alert-col-label[data-tone="blue"]{color:#4c7df0}
.ot-alert-rows{min-width:0}
.ot-alert-row + .ot-alert-row{border-top:1px solid var(--ot-line)}
.ot-alert-row:hover{background:var(--ot-card-2)}
.ot-alert-project{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;font-size:11.5px;font-weight:500;color:var(--dsw-alias-label-primary)}
button.ot-alert-project:hover{color:var(--ot-brand)}
.ot-alert-cell{justify-self:center;width:30px;height:25px;border-radius:7px;font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ot-muted);background:var(--ot-card-2);border:1px solid transparent}
.ot-alert-cell:not(:disabled):hover{border-color:var(--ot-line-2);background:var(--ot-card)}
.ot-alert-cell[data-on]{border-color:currentColor}
.ot-alert-cell[data-tone="rose"]:not(:disabled){color:#c94c70;background:color-mix(in srgb,#e05a7d 10%,transparent)}
.ot-alert-cell[data-tone="amber"]:not(:disabled){color:#a66a16;background:color-mix(in srgb,#e0932f 11%,transparent)}
.ot-alert-cell[data-tone="blue"]:not(:disabled){color:#4c7df0;background:color-mix(in srgb,#4c7df0 10%,transparent)}
.ot-alert-cell:disabled{color:var(--ot-faint);background:transparent;cursor:default}
.ot-alert-updated{font-size:10px;color:var(--ot-faint);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ot-alert-side{display:flex;flex-direction:column;gap:8px;min-width:0;padding:10px;border:1px solid var(--ot-line);border-radius:10px;background:var(--dsw-alias-bg-base);max-height:330px;overflow:auto}
.ot-alert-side-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.ot-alert-side-head .ot-hint{margin-top:1px}
.ot-alert-summary{display:flex;flex-direction:column;gap:5px;min-width:0}
.ot-alert-summary-row{display:flex;flex-direction:column;gap:3px;width:100%;padding:7px 8px;border:1px solid var(--ot-line);border-radius:8px;background:var(--ot-card);text-align:left;min-width:0}
.ot-alert-summary-row:not(:disabled):hover{border-color:var(--ot-line-2);background:var(--ot-card-2)}
.ot-alert-summary-row:disabled{opacity:.7;cursor:default}
.ot-alert-summary-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:600}
.ot-alert-summary-top span{font-size:11px;color:var(--ot-muted);font-weight:500}
.ot-alert-summary-row[data-tone="rose"] .ot-alert-summary-top{color:#c94c70}
.ot-alert-summary-row[data-tone="amber"] .ot-alert-summary-top{color:#a66a16}
.ot-alert-summary-row[data-tone="blue"] .ot-alert-summary-top{color:#4c7df0}
.ot-alert-summary-text{font-size:11px;line-height:16px;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ot-alert-tabs{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.ot-alert-tab{font-size:10.5px;padding:3px 7px;border-radius:999px;border:1px solid var(--ot-line);color:var(--ot-muted);background:var(--ot-card-2);white-space:nowrap}
.ot-alert-tab b{margin-left:4px;font-size:10.5px}
.ot-alert-tab[data-on]{border-color:color-mix(in srgb,var(--ot-brand) 45%,var(--ot-line));color:var(--ot-brand);background:color-mix(in srgb,var(--ot-brand) 8%,transparent)}
.ot-alert-tab[data-tone="rose"][data-on]{color:#c94c70;border-color:color-mix(in srgb,#e05a7d 45%,var(--ot-line));background:color-mix(in srgb,#e05a7d 8%,transparent)}
.ot-alert-tab[data-tone="amber"][data-on]{color:#a66a16;border-color:color-mix(in srgb,#e0932f 45%,var(--ot-line));background:color-mix(in srgb,#e0932f 8%,transparent)}
.ot-alert-tab[data-tone="blue"][data-on]{color:#4c7df0;border-color:color-mix(in srgb,#4c7df0 45%,var(--ot-line));background:color-mix(in srgb,#4c7df0 8%,transparent)}
.ot-alert-detail-list{display:flex;flex-direction:column;gap:5px;min-width:0}
.ot-alert-detail-item{display:flex;flex-direction:column;gap:4px;width:100%;padding:7px 8px;border:1px solid var(--ot-line);border-radius:8px;background:var(--ot-card);text-align:left;min-width:0}
.ot-alert-detail-item:hover{border-color:var(--ot-line-2);background:var(--ot-card-2)}
.ot-alert-detail-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10.5px;color:var(--ot-muted)}
.ot-alert-detail-meta span{font-weight:600}
.ot-alert-detail-meta small{color:var(--ot-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-alert-detail-item p{font-size:11.5px;line-height:1.5;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.ot-alert-detail-item[data-tone="rose"] .ot-alert-detail-meta span{color:#c94c70}
.ot-alert-detail-item[data-tone="amber"] .ot-alert-detail-meta span{color:#a66a16}
.ot-alert-detail-item[data-tone="blue"] .ot-alert-detail-meta span{color:#4c7df0}
.ot-warnings-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.ot-warnings-head .ot-hint{margin-top:2px}
.ot-warning-total{font-size:11.5px;color:var(--ot-section,var(--ot-brand));white-space:nowrap;font-variant-numeric:tabular-nums}
.ot-warning-cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.ot-warning-col{--ot-warning:#e0932f;display:flex;flex-direction:column;gap:4px;padding:9px;border:1px solid var(--ot-line);border-radius:10px;background:var(--dsw-alias-bg-base);min-width:0}
.ot-warning-col[data-tone="rose"]{--ot-warning:#e05a7d}
.ot-warning-col[data-tone="amber"]{--ot-warning:#e0932f}
.ot-warning-col[data-tone="blue"]{--ot-warning:#4c7df0}
.ot-warning-col-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:var(--ot-fs-sub);font-weight:600;line-height:18px;color:var(--ot-warning)}
.ot-warning-col-head b{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:color-mix(in srgb,var(--ot-warning) 12%,transparent);font-size:11px;font-weight:500}
.ot-warning-item{display:flex;flex-direction:column;gap:1px;padding:6px 7px;border-radius:7px;text-align:left;background:color-mix(in srgb,var(--ot-warning) 5%,transparent);min-width:0}
.ot-warning-item:hover{background:color-mix(in srgb,var(--ot-warning) 10%,transparent)}
.ot-warning-item small{font-size:11px;color:var(--ot-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-warning-item span{font-size:var(--ot-fs-body);line-height:1.5;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.ot-warning-none{font-size:11px;color:var(--ot-faint);padding:4px 2px}
.ot-progress-summary{display:flex;align-items:center;gap:22px;flex-wrap:wrap;padding:9px 0;border-bottom:1px solid var(--ot-line);margin-bottom:2px}
.ot-progress-kpi{display:flex;flex-direction:column;gap:1px;min-width:58px}
.ot-progress-kpi b{font-size:24px;line-height:1.2;font-weight:300;letter-spacing:-.02em;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.ot-progress-kpi span{font-size:10.5px;color:var(--ot-muted)}
.ot-progress-list{display:flex;flex-direction:column;gap:8px;margin-top:2px}
.ot-progress-project{border:1px solid var(--ot-line);border-radius:10px;background:var(--dsw-alias-bg-base);overflow:hidden;min-width:0}
.ot-progress-project[data-open]{border-color:color-mix(in srgb,#4c7df0 42%,var(--ot-line))}
.ot-progress-head{display:flex;align-items:center;gap:8px;padding:8px 9px 6px}
.ot-progress-toggle{display:flex;align-items:center;gap:9px;flex:1;min-width:0;text-align:left}
.ot-progress-title{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.ot-progress-title b{font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-progress-title small{font-size:11px;color:var(--ot-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-progress-percent{font-size:13px;font-weight:600;color:#4c7df0;font-variant-numeric:tabular-nums;white-space:nowrap}
.ot-progress-actions{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex:none;flex-wrap:wrap}
.ot-progress-actions .ot-btn{padding:0 9px}
.ot-progress-actions .ot-project-status{font-size:11px;padding:2px 7px}
.ot-progress-track{height:4px;border-radius:2px;margin:0 9px 5px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);overflow:hidden}
.ot-progress-track i{display:block;height:100%;border-radius:2px;background:#4c7df0;opacity:.8}
.ot-progress-facts{display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding:0 9px 8px;font-size:11px;color:var(--ot-faint)}
.ot-progress-outcome-row{display:flex;align-items:baseline;gap:8px;min-width:0;margin:0 9px 8px;padding:7px 8px;border-radius:8px;background:color-mix(in srgb,#8b5cf6 5%,var(--ot-card))}
.ot-progress-outcome-label{flex:none;font-size:11px;color:#8b5cf6;font-weight:600}
.ot-progress-outcome-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--ot-fs-body);color:var(--dsw-alias-label-primary)}
.ot-progress-outcome-empty{min-width:0;font-size:11.5px;color:var(--ot-faint)}
.ot-progress-outcome-more{flex:none;margin-left:auto;font-size:11px;color:var(--ot-muted);white-space:nowrap}
.ot-progress-outcome-list{display:flex;flex-direction:column;gap:6px}
.ot-progress-outcome-item{display:flex;align-items:baseline;gap:8px;padding:6px 8px;border-radius:7px;background:var(--ot-card-2);min-width:0}
.ot-progress-outcome-date{flex:none;font-size:11px;color:var(--ot-faint);white-space:nowrap}
.ot-progress-outcome-item p{font-size:var(--ot-fs-body);line-height:1.5;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.ot-progress-facts span{white-space:nowrap}
.ot-progress-detail{border-top:1px solid var(--ot-line);padding:10px;display:flex;flex-direction:column;gap:9px;background:color-mix(in srgb,#4c7df0 2%,var(--dsw-alias-bg-base))}
.ot-progress-detail-block{display:flex;flex-direction:column;gap:6px;min-width:0}
.ot-progress-detail-title{font-size:var(--ot-fs-sub);font-weight:600;line-height:18px;color:var(--dsw-alias-label-primary)}
.ot-progress-stages{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.ot-stage{display:flex;flex-direction:column;gap:2px;padding:8px 9px;border:1px solid var(--ot-line);border-radius:8px;background:var(--ot-card);min-width:0}
.ot-stage-label{font-size:11px;color:var(--ot-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-stage-value{font-size:13px;font-weight:600;line-height:19px;color:var(--dsw-alias-label-primary)}
.ot-stage small{font-size:11px;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-progress-outcome{font-size:var(--ot-fs-body);line-height:1.55;color:var(--ot-muted);padding:7px 9px;border-radius:8px;background:color-mix(in srgb,#4c7df0 5%,var(--ot-card));overflow-wrap:anywhere}
.ot-progress-outcome span{color:var(--ot-faint)}
.ot-progress-detail-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:12px}
.ot-progress-member{display:grid;grid-template-columns:auto minmax(0,1fr) 64px auto;align-items:center;gap:6px;font-size:var(--ot-fs-body);min-width:0}
.ot-progress-member-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-progress-member-bar{height:4px;border-radius:2px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);overflow:hidden}
.ot-progress-member-bar i{display:block;height:100%;border-radius:2px;background:#17a398}
.ot-progress-member-num{font-size:11px;color:var(--ot-muted);text-align:right;font-variant-numeric:tabular-nums}
.ot-progress-unassigned-dot{width:22px;height:22px;border-radius:50%;background:var(--ot-card-2);border:1px dashed var(--ot-line-2)}
.ot-progress-feedback{padding:7px 8px;border-radius:8px;background:var(--ot-card-2);font-size:var(--ot-fs-body);line-height:1.55}
.ot-progress-feedback-date{display:block;font-size:11px;color:var(--ot-faint);margin-bottom:2px}
.ot-progress-feedback p{color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.ot-progress-feedback b{font-size:11px;font-weight:500;color:var(--ot-faint)}
.ot-workspace{overflow:auto;padding-bottom:24px}
.ot-workspace-list{display:flex;flex-direction:column;gap:14px}
.ot-workspace-project{padding:16px;border:1px solid var(--ot-line-2);border-radius:14px;background:var(--ot-card);display:flex;flex-direction:column;gap:10px}
.ot-workspace-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}
.ot-workspace-title-wrap{min-width:0}
.ot-workspace-title{font-size:16px;line-height:22px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-workspace-goal{font-size:12px;line-height:18px;color:var(--ot-muted);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-workspace-progress{width:180px;flex:none;display:flex;flex-direction:column;gap:4px}
.ot-workspace-progress-num{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.ot-workspace-progress-num b{font-size:20px;line-height:24px;font-weight:600;color:var(--ot-brand);font-variant-numeric:tabular-nums}
.ot-workspace-progress-num span{font-size:11px;color:var(--ot-muted)}
.ot-workspace-track{height:5px;border-radius:3px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent);overflow:hidden}
.ot-workspace-track i{display:block;height:100%;border-radius:3px;background:var(--ot-brand);opacity:.8}
.ot-workspace-meta{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ot-workspace-members{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}
.ot-workspace-person{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;padding:2px 7px 2px 3px;border-radius:999px;background:var(--ot-card-2);color:var(--ot-muted)}
.ot-workspace-started{font-size:11px;color:var(--ot-faint);white-space:nowrap}
.ot-task-list{display:flex;flex-direction:column;gap:4px}
.ot-task{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;width:100%;padding:8px 10px;border:1px solid var(--ot-line);border-radius:8px;background:var(--dsw-alias-bg-base);text-align:left;font-size:12px;min-width:0}
.ot-task:hover{border-color:var(--ot-line-2);background:var(--ot-card-2)}
.ot-task-dot{width:8px;height:8px;border-radius:50%;background:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent);flex:none}
.ot-task[data-status="doing"] .ot-task-dot{background:var(--dsw-alias-state-warn-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-warn-primary) 12%,transparent)}
.ot-task[data-status="done"] .ot-task-dot{background:var(--dsw-alias-state-success-primary)}
.ot-task-open{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-width:0;width:100%;text-align:left}
.ot-task-title{display:flex;align-items:center;gap:5px;font-size:12.5px;line-height:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ot-task-title svg{color:var(--ot-faint);flex:none}
.ot-task-open:hover .ot-task-title{color:var(--ot-brand)}
.ot-task-open:hover .ot-task-title svg{color:var(--ot-brand)}
.ot-task[data-status="done"] .ot-task-title{text-decoration:line-through;color:var(--ot-muted)}
.ot-task-assignee{font-size:11px;color:var(--ot-muted);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.ot-task-status{font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid transparent;background:var(--ot-card-2);color:var(--ot-muted);white-space:nowrap;cursor:pointer}
.ot-task-status:hover{border-color:var(--ot-line-2);color:var(--dsw-alias-label-primary)}
.ot-task[data-status="doing"] .ot-task-status{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 9%,transparent)}
.ot-task[data-status="done"] .ot-task-status{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,transparent)}
.ot-workspace-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1px solid var(--ot-line);padding-top:8px}
.ot-workspace-empty{min-height:320px}
.ot-pool{overflow:auto;padding-bottom:24px}
.ot-pool-add{display:flex;flex-direction:column;gap:8px;padding:14px;border:1px solid var(--ot-line-2);border-top:3px solid color-mix(in srgb,var(--ot-brand) 62%,transparent);border-radius:14px;background:color-mix(in srgb,var(--ot-brand) 3%,var(--ot-card))}
.ot-pool-add-grid{display:grid;grid-template-columns:minmax(0,1.3fr) 100px 90px minmax(0,1fr) auto;gap:8px;align-items:end}
.ot-pool-field{display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--ot-muted);min-width:0}
.ot-pool-field .ot-input,.ot-pool-field .ot-select{height:30px;font-size:12px}
.ot-pool-add-action .ot-btn{height:30px}
.ot-pool-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0;font-size:11.5px;color:var(--ot-muted)}
.ot-pool-toolbar-label{font-weight:500;color:var(--dsw-alias-label-primary)}
.ot-pool-toolbar .ot-select{height:30px;min-width:170px;max-width:280px}
.ot-pool-toolbar-hint{font-size:11px}
.ot-pool-list{display:flex;flex-direction:column;gap:8px}
.ot-pool-item{display:flex;align-items:flex-start;gap:12px;padding:11px 12px;border:1px solid var(--ot-line);border-radius:10px;background:var(--ot-card);min-width:0}
.ot-pool-item:hover{border-color:var(--ot-line-2)}
.ot-pool-item-main{display:flex;flex-direction:column;gap:3px;flex:1;min-width:0}
.ot-pool-item-title{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.ot-pool-item-title b{font-size:13.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ot-pool-badge{font-size:11px;padding:1px 7px;border-radius:999px;color:var(--ot-brand);background:color-mix(in srgb,var(--ot-brand) 9%,transparent);white-space:nowrap}
.ot-pool-item-meta{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:11px;color:var(--ot-muted)}
.ot-pool-item-note{font-size:var(--ot-fs-body);line-height:1.55;color:var(--ot-muted);overflow-wrap:anywhere}
.ot-pool-item-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none;padding-top:1px}
.ot-pool-empty{min-height:280px}
.ot-pool-empty .ot-muted{font-size:12px}
.ot-project-status[data-status="notStarted"]{color:var(--ot-muted);border-style:dashed}
.ot-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:20;padding:8px 15px;border-radius:10px;font-size:12.5px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);border:1px solid var(--ot-line-2)}
.ot-memo{position:fixed;right:22px;bottom:22px;z-index:36;width:min(340px,calc(100vw - 32px));display:flex;flex-direction:column;gap:10px;padding:14px;border:1px solid var(--ot-line-2);border-left:3px solid #e0932f;border-radius:14px;background:var(--ot-card);box-shadow:0 18px 60px rgba(0,0,0,.26)}
.ot-memo-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ot-memo-title{display:flex;align-items:center;gap:7px;font-size:var(--ot-fs-title);font-weight:600;line-height:20px}
.ot-memo-title svg{color:#b8751f}
.ot-memo-project{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--ot-muted);min-width:0}
.ot-memo-project .ot-select{height:28px;font-size:11.5px;flex:1;min-width:0}
.ot-memo-project-empty{font-size:11px;color:var(--ot-faint)}
.ot-memo-text{width:100%;min-height:150px;resize:vertical;padding:9px 10px;border:1px solid var(--ot-line);border-radius:9px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:var(--ot-fs-body);line-height:1.6;outline:0}
.ot-memo-text:focus{border-color:color-mix(in srgb,#e0932f 55%,var(--ot-line));box-shadow:0 0 0 2px color-mix(in srgb,#e0932f 11%,transparent)}
.ot-memo-text::placeholder{color:var(--ot-faint)}
.ot-memo-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ot-memo-status{max-width:190px;font-size:11px;line-height:16px;color:var(--ot-faint)}
.ot-memo-actions{display:flex;align-items:center;gap:6px;margin-left:auto}
.ot-modal-scrim{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,14,24,.45)}
.ot-modal{width:min(540px,100%);max-height:min(86vh,780px);overflow:auto;display:flex;flex-direction:column;gap:10px;padding:18px;border:1px solid var(--ot-line-2);border-radius:16px;background:var(--ot-card);box-shadow:0 24px 80px rgba(0,0,0,.32)}
.ot-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.ot-modal-title{font-size:16px;line-height:22px;font-weight:600}
.ot-modal-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;border-top:1px solid var(--ot-line);padding-top:10px;margin-top:2px}
.ot-feedback-modal .ot-project-field textarea{min-height:62px}
.ot-feedback-modal .ot-project-field span{font-size:11px;color:var(--ot-muted)}
.ot-paste-area{min-height:118px;font-size:var(--ot-fs-body);line-height:1.6;resize:vertical}
.ot-parse-preview{display:flex;flex-direction:column;gap:7px;padding:10px;border:1px solid var(--ot-line);border-radius:10px;background:color-mix(in srgb,var(--ot-brand) 3%,var(--ot-card))}
.ot-parse-head{display:flex;align-items:center;gap:6px;color:var(--ot-brand);min-width:0}
.ot-parse-head b{font-size:var(--ot-fs-sub);font-weight:600;line-height:18px}
.ot-parse-head span{margin-left:auto;font-size:11px;color:var(--ot-muted);white-space:nowrap}
.ot-parse-grid{display:flex;flex-direction:column;gap:5px}
.ot-parse-row{display:grid;grid-template-columns:98px minmax(0,1fr);gap:8px;font-size:var(--ot-fs-body);line-height:1.5;min-width:0}
.ot-parse-row b{font-size:11px;line-height:18px;font-weight:500;color:var(--ot-muted);border-left:2px solid var(--ot-line-2);padding-left:6px;align-self:start}
.ot-parse-row span{color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.ot-parse-row[data-tone="violet"] b{border-color:#8b5cf6}
.ot-parse-row[data-tone="rose"] b{border-color:#e05a7d}
.ot-parse-row[data-tone="amber"] b{border-color:#e0932f}
.ot-parse-row[data-tone="blue"] b{border-color:#4c7df0}
/* ---------------------------------------------------------- glass redesign */
.ot-root{
  --ot-line:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent);
  --ot-line-2:color-mix(in srgb,var(--dsw-alias-label-primary) 15%,transparent);
  --ot-card-2:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 58%,transparent);
  --ot-glass:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 78%,transparent);
  --ot-glass-soft:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 58%,transparent);
  --ot-glass-strong:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 90%,transparent);
  --ot-glass-border:color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent);
  --ot-glass-shadow:0 16px 44px color-mix(in srgb,#15151c 7%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 8%,transparent);
  background:
    radial-gradient(1100px 620px at 8% -8%,color-mix(in srgb,var(--ot-brand) 8%,transparent),transparent 62%),
    radial-gradient(900px 520px at 100% 0%,color-mix(in srgb,#6f7f95 8%,transparent),transparent 58%),
    radial-gradient(760px 480px at 45% 110%,color-mix(in srgb,#8d7f95 5%,transparent),transparent 64%),
    var(--dsw-alias-bg-base);
}
.ot-head{background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-bg-base) 72%,transparent),transparent);border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent)}
.ot-brand .ot-mark{background:var(--ot-glass);border-color:var(--ot-glass-border);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 12%,transparent);backdrop-filter:blur(16px)}
.ot-title{font-weight:600;letter-spacing:.01em}
.ot-tabs{background:var(--ot-glass-soft);border-color:var(--ot-glass-border);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 8%,transparent),0 10px 28px color-mix(in srgb,#15151c 4%,transparent);backdrop-filter:blur(18px) saturate(1.04)}
.ot-tab[data-on]{background:color-mix(in srgb,var(--dsw-alias-bg-base) 68%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent),0 2px 8px color-mix(in srgb,#15151c 5%,transparent)}
.ot-card,.ot-block,.ot-guide-card,.ot-chart-card,.ot-stat,.ot-plan,.ot-result,.ot-base-team,.ot-project,.ot-pool-add,.ot-pool-item,.ot-workspace-project,.ot-import,.ot-warnings,.ot-progress-project,.ot-detail,.ot-skill-search,.ot-guide-hero-main,.ot-guide-hero-side{
  background:var(--ot-glass);
  border-color:var(--ot-glass-border);
  box-shadow:var(--ot-glass-shadow);
  backdrop-filter:blur(18px) saturate(1.04);
  -webkit-backdrop-filter:blur(18px) saturate(1.04);
}
.ot-card:hover,.ot-pool-item:hover,.ot-result:hover,.ot-workspace-project:hover{background:color-mix(in srgb,var(--ot-glass) 88%,var(--dsw-alias-label-primary) 3%);border-color:var(--ot-glass-border);box-shadow:var(--ot-glass-shadow)}
.ot-guide-card{border-top-width:2px;border-top-color:color-mix(in srgb,var(--ot-section,var(--ot-brand)) 48%,transparent)}
.ot-warnings{background:color-mix(in srgb,var(--ot-glass) 90%,#b59a79 3%);border-top:2px solid color-mix(in srgb,#b59a79 42%,transparent)}
.ot-guide-hero-main{background:linear-gradient(135deg,color-mix(in srgb,var(--ot-glass) 82%,transparent),color-mix(in srgb,var(--ot-glass-soft) 76%,transparent));border-top:2px solid color-mix(in srgb,var(--ot-brand) 42%,transparent)}
.ot-guide-hero-side{background:var(--ot-glass-soft);border-color:var(--ot-glass-border)}
.ot-modal,.ot-memo{background:var(--ot-glass-strong);border-color:var(--ot-line-2);box-shadow:0 30px 90px color-mix(in srgb,#101016 18%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent);backdrop-filter:blur(28px) saturate(1.06);-webkit-backdrop-filter:blur(28px) saturate(1.06)}
.ot-detail{background:var(--ot-glass-strong);border-top-width:2px}
.ot-btn{background:color-mix(in srgb,var(--ot-glass) 84%,transparent);border-color:var(--ot-glass-border);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 7%,transparent);backdrop-filter:blur(12px)}
.ot-btn:hover{background:var(--ot-glass-soft);border-color:var(--ot-line-2)}
.ot-btn-primary{background:color-mix(in srgb,var(--ot-brand) 82%,#777481);border-color:transparent;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 18%,transparent),0 6px 18px color-mix(in srgb,var(--ot-brand) 12%,transparent)}
.ot-input,.ot-select,.ot-textarea{background:color-mix(in srgb,var(--dsw-alias-bg-base) 58%,transparent);border-color:var(--ot-glass-border);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 4%,transparent)}
.ot-input:focus,.ot-select:focus,.ot-textarea:focus{border-color:color-mix(in srgb,var(--ot-brand) 50%,var(--ot-glass-border));box-shadow:0 0 0 3px color-mix(in srgb,var(--ot-brand) 10%,transparent)}
.ot-search-field,.ot-search{border-color:var(--ot-glass-border);background:color-mix(in srgb,var(--dsw-alias-bg-base) 54%,transparent);backdrop-filter:blur(14px)}
.ot-chip-btn[data-on]{background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-label-primary) 13%,transparent);color:var(--dsw-alias-label-primary)}
.ot-mini-chip,.ot-pool-badge,.ot-member-tag{border-color:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}
.ot-stat-icon{background:color-mix(in srgb,var(--ot-accent) 11%,transparent);border-color:color-mix(in srgb,var(--ot-accent) 18%,transparent)}
.ot-chart-card .ot-donut svg,.ot-chart-card .ot-bar-track i,.ot-legend-dot{filter:saturate(.72)}
.ot-warning-total,.ot-page-count,.ot-base-count,.ot-chart-meta,.ot-muted{font-variant-numeric:tabular-nums}
.ot-guide-title,.ot-page-title,.ot-h2,.ot-detail-name,.ot-workspace-title{letter-spacing:.005em}
.ot-scrim{background:color-mix(in srgb,#111118 32%,transparent);backdrop-filter:blur(3px)}
.ot-modal-scrim{background:color-mix(in srgb,#111118 38%,transparent);backdrop-filter:blur(5px)}
.ot-warning-layout .ot-alert-matrix,.ot-alert-side{background:var(--ot-glass-soft);backdrop-filter:blur(16px)}
.ot-alert-matrix-head{background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent)}
.ot-pool-add,.ot-base-team{background:var(--ot-glass-soft);border-left-color:color-mix(in srgb,#8d968f 45%,transparent)}

@media (min-width: 1280px){.ot-detail{box-shadow:0 28px 90px rgba(0,0,0,.38)}}
@media (max-width: 1279px){.ot-scrim{display:block}}
@media (max-width: 1100px){.ot-match{flex-direction:column;overflow:auto}.ot-plan{width:auto;overflow:visible}.ot-results{overflow:visible}.ot-two-col{grid-template-columns:1fr}.ot-team-head{flex-direction:column}.ot-guide-hero,.ot-guide-grid{grid-template-columns:1fr}.ot-warning-layout{grid-template-columns:1fr}}
@media (max-width: 820px){.ot-head{padding-left:16px;padding-right:16px}.ot-tabs{margin-left:16px}.ot-pane{padding-left:16px;padding-right:16px}.ot-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ot-stat{padding:12px}.ot-guide-charts{grid-template-columns:1fr;gap:12px}.ot-chart-visual{gap:12px}.ot-donut{width:96px;height:96px}.ot-org{flex-direction:column}.ot-tree{width:auto;max-height:190px;display:flex;flex-wrap:wrap;gap:4px}.ot-tree-dept{margin:0}.ot-tree-dept-name{padding:4px 6px}.ot-detail{width:100%}.ot-detail-meta{grid-template-columns:repeat(2,minmax(0,1fr))}.ot-toolbar-right{width:100%;margin-left:0}.ot-search{max-width:none}.ot-breakdown{grid-template-columns:1fr}.ot-project-meta{grid-template-columns:1fr}.ot-project-head{flex-direction:column}.ot-project-member-id{max-width:120px}.ot-skill-search{max-height:88vh;padding:14px}.ot-search-form{grid-template-columns:1fr}.ot-search-submit .ot-btn{width:100%}.ot-skill-search-target{flex-wrap:wrap}.ot-skill-search-target-meta{width:100%;margin-left:0;padding-left:39px;text-align:left}.ot-search-result-head b{max-width:100%}.ot-page-head{align-items:flex-start;flex-direction:column}.ot-page-actions{width:100%}.ot-page-actions .ot-btn{flex:1}.ot-guide-title{white-space:normal}.ot-guide-actions .ot-btn{flex:1}.ot-warning-cols{grid-template-columns:1fr}.ot-warning-col{padding:8px}.ot-progress-summary{gap:14px}.ot-progress-head{flex-wrap:wrap}.ot-progress-actions{width:100%;justify-content:flex-start}.ot-progress-outcome-row{flex-wrap:wrap}.ot-progress-outcome-more{margin-left:0}.ot-progress-toggle{width:100%}.ot-progress-detail-grid{grid-template-columns:1fr}.ot-progress-stages{grid-template-columns:1fr}.ot-workspace-head{flex-direction:column}.ot-workspace-progress{width:100%}.ot-workspace-project{padding:14px}.ot-task{gap:7px}.ot-task-status{justify-self:end}.ot-task-assignee{max-width:100%}.ot-pool-add-grid{grid-template-columns:1fr 1fr}.ot-pool-name,.ot-pool-note{grid-column:1 / -1}.ot-pool-add-action{grid-column:1 / -1}.ot-pool-add-action .ot-btn{width:100%}.ot-pool-item{flex-direction:column}.ot-pool-item-actions{width:100%;justify-content:flex-end}.ot-guide-card-tools{width:100%}.ot-pselect{flex:1;max-width:none}.ot-recent-project{flex-wrap:wrap}.ot-outcome-head b{max-width:100%}.ot-memo{left:12px;right:12px;bottom:12px;width:auto;max-height:74vh}.ot-modal-scrim{padding:12px}.ot-modal{max-height:90vh}.ot-parse-row{grid-template-columns:1fr}.ot-parse-row b{padding-bottom:1px}.ot-employee-form-grid{grid-template-columns:1fr}.ot-demand-skill-row{grid-template-columns:minmax(0,1fr) 70px 78px 26px}.ot-alert-matrix-head,.ot-alert-row{grid-template-columns:minmax(0,1fr) 34px 34px 34px 58px;gap:3px;padding:7px}.ot-alert-side{max-height:none}}
.ot-root{font-family:'OT Inter','PingFang SC','Hiragino Sans GB','Microsoft YaHei',ui-sans-serif,system-ui,sans-serif;font-optical-sizing:auto;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
/* prototype sync · 灰调玻璃原型同步 */
.ot-root{
  --ot-line:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);
  --ot-line-2:color-mix(in srgb,var(--dsw-alias-label-primary) 14%,transparent);
  --ot-edge:color-mix(in srgb,#fff 72%,transparent);
  --ot-card:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 46%,transparent);
  --ot-card-2:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 32%,transparent);
  --ot-muted:color-mix(in srgb,var(--dsw-alias-label-secondary) 90%,var(--dsw-alias-bg-base));
  --ot-faint:color-mix(in srgb,var(--dsw-alias-label-secondary) 64%,var(--dsw-alias-bg-base));
  --ot-glass:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 46%,transparent);
  --ot-glass-soft:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 34%,transparent);
  --ot-glass-strong:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 72%,transparent);
  --ot-glass-border:var(--ot-edge);
  --ot-shadow:0 16px 44px rgba(41,42,47,.08);
  --ot-glass-shadow:var(--ot-shadow);
  font-size:13.5px;
  line-height:1.6;
  background:
    radial-gradient(980px 700px at 10% -8%,color-mix(in srgb,#d9d5d0 26%,transparent),transparent 62%),
    radial-gradient(900px 640px at 96% 0%,color-mix(in srgb,#d2d8dc 24%,transparent),transparent 60%),
    radial-gradient(820px 600px at 58% 108%,color-mix(in srgb,#d9d5d0 18%,transparent),transparent 64%),
    linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-bg-base) 92%,#edeeef),color-mix(in srgb,var(--dsw-alias-bg-base) 92%,#e7e8ea));
}
.ot-head{padding-top:18px;border-bottom:1px solid var(--ot-line);background:transparent}
.ot-mark{width:36px;height:36px;border-radius:12px;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);box-shadow:none;border:0}
.ot-title{font-size:14px;font-weight:600;letter-spacing:-.005em}
.ot-tabs{
  margin:0 18px;
  padding:9px 0 0;
  max-width:none;
  align-self:stretch;
  gap:2px;
  border:0;
  border-bottom:1px solid var(--ot-line);
  border-radius:0;
  background:transparent;
  box-shadow:none;
  backdrop-filter:none;
  -webkit-backdrop-filter:none;
}
.ot-tab{
  position:relative;
  height:auto;
  padding:8px 9px 10px;
  gap:6px;
  border:0;
  border-radius:0;
  font-size:12px;
  color:var(--ot-muted);
  background:transparent;
  box-shadow:none;
  transition:color .16s;
}
.ot-tab:hover{background:transparent;color:var(--dsw-alias-label-primary)}
.ot-tab svg{display:none!important}
.ot-tab::before{content:"";width:5px;height:5px;border-radius:50%;background:var(--ot-faint);flex:none;transition:background .16s}
.ot-tab[data-on]{
  color:var(--dsw-alias-label-primary);
  font-weight:500;
  background:transparent;
  border-color:transparent;
  box-shadow:none;
}
.ot-tab[data-on]::before{background:var(--dsw-alias-label-primary)}
.ot-tab[data-on]::after{content:"";position:absolute;left:9px;right:9px;bottom:-1px;height:2px;border-radius:99px;background:var(--dsw-alias-label-primary)}
.ot-brand .ot-mark{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);border:0;box-shadow:none}
.ot-brand .ot-mark svg{display:block!important}
.ot-tab-num{display:inline-flex;align-items:center;justify-content:center;min-width:15px;height:15px;padding:0 4px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);color:var(--ot-faint);font-size:9px;line-height:1;text-align:center}
.ot-tab[data-on] .ot-tab-num{color:var(--ot-muted);background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}
.ot-pane{padding-top:20px;width:100%;max-width:1200px;margin-left:auto;margin-right:auto}
.ot-page-title{font-size:30px;line-height:1.2;font-weight:650;letter-spacing:-.03em}
.ot-page-kicker{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--ot-faint);font-weight:500;margin-bottom:5px}
.ot-page-sub{font-size:12px;line-height:1.7;color:var(--ot-muted)}
.ot-stage-hint{margin:-4px 0 2px;font-size:9.5px;line-height:1.5}
.ot-results-meta{display:flex;align-items:center;gap:7px;flex-wrap:wrap;justify-content:flex-end}
.ot-stage-chip{font-size:9.5px;color:var(--ot-muted);border:1px solid var(--ot-line);background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent);border-radius:999px;padding:3px 8px;white-space:nowrap}
.ot-project-stage{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:9px;padding-top:9px;border-top:1px solid var(--ot-line)}
.ot-project-taskmeta{font-size:10px;color:var(--ot-faint)}
.ot-h2{font-size:18px;letter-spacing:-.02em;font-weight:600}
.ot-h3{font-size:13px;letter-spacing:-.005em;font-weight:600}
.ot-guide-title{font-size:22px;font-weight:600;letter-spacing:-.03em}
.ot-guide .ot-page-actions .ot-btn:not(.ot-btn-primary){height:auto;padding:6px 2px;border-color:transparent;background:transparent;box-shadow:none;color:var(--ot-muted);border-radius:0}
.ot-guide .ot-page-actions .ot-btn:not(.ot-btn-primary):hover{background:transparent;border-color:transparent;color:var(--dsw-alias-label-primary)}
.ot-guide-skill-strip{margin-top:12px;gap:6px}
.ot-guide-skill-strip .ot-mini-chip{border:1px solid var(--ot-line);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 36%,transparent);border-radius:999px;padding:4px 9px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.ot-guide-edit,.ot-guide-score b{font-variant-numeric:tabular-nums}
.ot-guide-score b{font-size:40px;line-height:1.1;font-weight:300;letter-spacing:-.03em;color:var(--dsw-alias-label-primary)}
.ot-stat{
  display:block;
  padding:16px 18px;
  border-radius:18px;
  border-color:var(--ot-edge);
  background:var(--ot-glass-soft);
  box-shadow:none;
  backdrop-filter:blur(22px) saturate(1.02);
}
.ot-stat-icon{display:none}
.ot-stat-body{display:block;grid-column:auto;grid-row:auto}
.ot-stat b{font-size:30px;line-height:1.25;font-weight:300;letter-spacing:-.02em;margin-top:2px}
.ot-stat b small{font-size:12px;font-weight:400}
.ot-stat-body span{display:block;font-size:10px;line-height:1.5;color:var(--ot-faint);margin-top:1px}
.ot-btn{
  height:34px;
  padding:0 16px;
  border-radius:999px;
  border-color:var(--ot-line);
  background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 44%,transparent);
  box-shadow:none;
  font-size:12px;
  color:var(--ot-muted);
  backdrop-filter:blur(18px);
}
.ot-btn:hover{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 62%,transparent);border-color:var(--ot-line-2);color:var(--dsw-alias-label-primary)}
.ot-btn-primary{background:var(--dsw-alias-label-primary);border-color:transparent;color:var(--dsw-alias-bg-base);box-shadow:none}
.ot-btn-primary:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 88%,var(--ot-brand));color:var(--dsw-alias-bg-base);opacity:1}
.ot-btn-primary .ot-btn-icon,.ot-btn-primary svg{color:inherit}
.ot-root .ot-btn{height:34px;padding:0 16px;border-radius:999px;border-color:var(--ot-line);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 44%,transparent);box-shadow:none;font-size:12px;color:var(--ot-muted);backdrop-filter:blur(18px)}
.ot-root .ot-btn:hover{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 62%,transparent);border-color:var(--ot-line-2);color:var(--dsw-alias-label-primary)}
.ot-root .ot-btn-primary{background:var(--dsw-alias-label-primary);border-color:transparent;color:var(--dsw-alias-bg-base);box-shadow:none}
.ot-root .ot-btn-primary:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 88%,var(--ot-brand));color:var(--dsw-alias-bg-base);opacity:1}
.ot-root .ot-btn-sm{height:28px;padding:0 10px;font-size:12px;border-radius:999px}
.ot-root .ot-btn-block{height:36px;margin-top:14px}
.ot-input,.ot-select,.ot-textarea{
  border-radius:10px;
  border-color:var(--ot-line);
  background:color-mix(in srgb,var(--dsw-alias-bg-base) 52%,transparent);
  box-shadow:none;
  font-size:12px;
}
.ot-select{border-radius:999px;padding-left:11px;padding-right:24px}
.ot-input:focus,.ot-select:focus,.ot-textarea:focus{border-color:var(--ot-line-2);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}
.ot-card,.ot-block,.ot-guide-card,.ot-chart-card,.ot-plan,.ot-result,.ot-base-team,.ot-project,.ot-pool-add,.ot-pool-item,.ot-workspace-project,.ot-import,.ot-warnings,.ot-progress-project,.ot-detail,.ot-skill-search,.ot-guide-hero-main,.ot-guide-hero-side{
  border-radius:20px;
  border-color:var(--ot-edge);
  background:var(--ot-glass);
  box-shadow:var(--ot-shadow);
  backdrop-filter:blur(22px) saturate(1.02);
  -webkit-backdrop-filter:blur(22px) saturate(1.02);
}
.ot-guide-card{border-top:1px solid var(--ot-edge)}
.ot-chart-card{border-top:1px solid var(--ot-edge)}
.ot-warnings{background:var(--ot-glass-soft);border-top:1px solid var(--ot-edge)}
.ot-guide-hero-main{background:var(--ot-glass);border-top:1px solid var(--ot-edge)}
.ot-guide-hero-side{background:var(--ot-glass-soft);border-color:var(--ot-edge)}
.ot-guide-card,.ot-chart-card,.ot-progress-project{padding:16px 18px}
.ot-guide-hero-main{padding:20px}
.ot-guide-hero-side{padding:20px}
.ot-avatar{
  border-radius:50%;
  border-color:transparent;
  background:color-mix(in srgb,var(--ot-dept) 72%,#74777c);
  color:#f7f7f4;
}
.ot-member-tag,.ot-mini-chip,.ot-pool-badge{border-radius:999px}
.ot-member-tag{border-color:transparent}
.ot-plan{width:340px;border-radius:20px;padding:20px}
.ot-plan .ot-base-team{border:0;border-top:1px solid var(--ot-line);border-radius:0;background:transparent;box-shadow:none;backdrop-filter:none;padding:14px 0 0;margin-top:2px;gap:6px}
.ot-plan .ot-base-head .ot-h3{font-size:13px}
.ot-plan .ot-base-hint,.ot-plan .ot-base-team .ot-hint{font-size:9.5px;line-height:1.55}
.ot-plan .ot-base-add{margin-top:2px}
.ot-plan .ot-base-add .ot-select{min-width:0;height:30px;font-size:10.5px}
.ot-plan .ot-history{margin-top:14px}
.ot-plan .ot-h3{font-size:16px;font-weight:600}
.ot-plan .ot-field-label,.ot-skills-head .ot-field-label{font-size:10px;color:var(--ot-faint)}
.ot-field{margin-bottom:12px}
.ot-field-label{font-size:10px;color:var(--ot-faint)}
.ot-req{border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 30%,transparent)}
.ot-req-bottom{margin-top:5px}
.ot-base-team{border-left:0;background:var(--ot-glass-soft);padding:14px 16px}
.ot-base-member{border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 28%,transparent)}
.ot-results{gap:14px}
.ot-result{padding:20px;border-radius:20px;gap:14px}
.ot-result-head{align-items:flex-start;gap:14px}
.ot-rank{display:none}
.ot-score,.ot-score-ring,.ot-score-inner{display:block;width:auto;height:auto;background:none;border:0;box-shadow:none}
.ot-score{text-align:right}
.ot-score b{font-size:44px;line-height:1;font-weight:300;letter-spacing:-.03em}
.ot-score-inner span{display:block;font-size:9.5px;line-height:1.4;color:var(--ot-faint);text-align:right;margin-top:2px}
.ot-result-title{gap:5px}
.ot-result-name{font-size:16px;font-weight:600;letter-spacing:-.02em}
.ot-result-meta{font-size:10.5px;color:var(--ot-faint)}
.ot-result-body{border-top-color:var(--ot-line);padding-top:14px}
.ot-results-head .ot-h2{font-size:18px}
.ot-detail{border-top-width:0;border-radius:20px}
.ot-modal{border-radius:24px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 88%,transparent)}
.ot-memo{border-radius:20px}
.ot-icon-btn{border-radius:50%}
.ot-search{border-radius:999px}
.ot-select-sm,.ot-req-name{border-radius:999px}
.ot-status,.ot-avail{border-radius:999px}
@media (max-width:1100px){.ot-plan{width:auto}}
@media (max-width:820px){
  .ot-tabs{margin:0 12px;padding-left:0;padding-right:0}
  .ot-tab{font-size:11.5px;padding:8px 7px 10px;gap:5px}  .ot-page-title{font-size:26px}
  .ot-guide-title{font-size:19px}
  .ot-stat b{font-size:24px}
  .ot-plan{width:auto;padding:16px}
  .ot-result{padding:16px}
  .ot-guide-card,.ot-chart-card,.ot-progress-project{padding:14px}
  .ot-guide-hero-main,.ot-guide-hero-side{padding:16px}
}

/* Windows type hierarchy · derived from windows-type-hierarchy.kui.fig
   Display 68/92 · Title Large 40/52 · Title 28/36 · Subtitle 20/28
   Body Strong 14/20 · Body 14/20 · Caption 12/16 */
.ot-root{
  --ot-font-ui:'OT Inter','Segoe UI','Microsoft YaHei','PingFang SC','Hiragino Sans GB',ui-sans-serif,system-ui,sans-serif;
  --ot-type-display:68px;--ot-leading-display:92px;
  --ot-type-title-large:40px;--ot-leading-title-large:52px;
  --ot-type-title:28px;--ot-leading-title:36px;
  --ot-type-subtitle:20px;--ot-leading-subtitle:28px;
  --ot-type-body-strong:14px;--ot-type-body:14px;--ot-leading-body:20px;
  --ot-type-caption:12px;--ot-leading-caption:16px;
  font-family:var(--ot-font-ui);
  font-size:var(--ot-type-body);
  line-height:var(--ot-leading-body);
}
.ot-title{font-size:14px;line-height:20px;font-weight:600}
.ot-page-title{font-size:var(--ot-type-title);line-height:var(--ot-leading-title);font-weight:600;letter-spacing:-.02em}
.ot-page-kicker,.ot-guide-kicker{font-size:var(--ot-type-caption);line-height:var(--ot-leading-caption);font-weight:400;letter-spacing:.14em}
.ot-page-sub{font-size:var(--ot-type-body);line-height:var(--ot-leading-body);font-weight:400}
.ot-guide-title{font-size:var(--ot-type-subtitle);line-height:var(--ot-leading-subtitle);font-weight:600;letter-spacing:-.015em}
.ot-h2{font-size:var(--ot-type-subtitle);line-height:var(--ot-leading-subtitle);font-weight:600;letter-spacing:-.01em}
.ot-h3{font-size:var(--ot-type-body);line-height:var(--ot-leading-body);font-weight:600;letter-spacing:0}
.ot-hint,.ot-muted,.ot-footnote,.ot-page-count,.ot-warning-total,.ot-base-count,.ot-chart-meta{font-size:var(--ot-type-caption);line-height:var(--ot-leading-caption);font-weight:400}
.ot-field-label,.ot-guide-side-label,.ot-guide-desc,.ot-guide-kicker,.ot-project-field>span,.ot-base-member-id small,.ot-member-id span{font-size:var(--ot-type-caption);line-height:var(--ot-leading-caption);font-weight:400}
.ot-tab{font-size:var(--ot-type-body);line-height:var(--ot-leading-body);font-weight:400;padding:8px 9px 10px}
.ot-tab[data-on]{font-weight:600}
.ot-tab-num{font-size:var(--ot-type-caption);line-height:16px;min-width:18px;height:16px}
.ot-btn{font-size:var(--ot-type-body);line-height:var(--ot-leading-body);font-weight:600;height:36px;padding:0 16px}
.ot-btn-sm{font-size:var(--ot-type-body-strong);height:30px;padding:0 12px}
.ot-input,.ot-select,.ot-textarea{font-size:var(--ot-type-body);line-height:var(--ot-leading-body);min-height:36px;border-radius:10px}
.ot-select{border-radius:10px}
.ot-page-actions .ot-btn{font-size:var(--ot-type-body)}
.ot-guide-title,.ot-result-name,.ot-plan .ot-h3{font-weight:600}
.ot-stat b{font-size:var(--ot-type-title);line-height:var(--ot-leading-title);font-weight:600;letter-spacing:-.02em}
.ot-stat-body span{font-size:var(--ot-type-caption);line-height:var(--ot-leading-caption);font-weight:400}
.ot-progress-kpi b{font-size:var(--ot-type-subtitle);line-height:var(--ot-leading-subtitle);font-weight:600}
.ot-progress-kpi span{font-size:var(--ot-type-caption);line-height:var(--ot-leading-caption)}
.ot-score b,.ot-guide-score b{font-size:var(--ot-type-title-large);line-height:var(--ot-leading-title-large);font-weight:600;letter-spacing:-.02em}
.ot-result-name{font-size:var(--ot-type-subtitle);line-height:var(--ot-leading-subtitle);font-weight:600}
.ot-plan .ot-h3{font-size:var(--ot-type-subtitle);line-height:var(--ot-leading-subtitle)}
.ot-guide-skill-strip .ot-mini-chip,.ot-mini-chip,.ot-member-tag{font-size:var(--ot-type-caption);line-height:16px}
.ot-result-meta,.ot-chart-meta{font-size:var(--ot-type-caption);line-height:var(--ot-leading-caption)}
.ot-advice-diagnosis,.ot-advice-reason,.ot-train-row,.ot-detail-meta{font-size:var(--ot-type-caption);line-height:var(--ot-leading-caption)}
@media (max-width:820px){
  .ot-page-title{font-size:24px;line-height:32px}
  .ot-guide-title{font-size:18px;line-height:24px}
  .ot-h2{font-size:18px;line-height:24px}
  .ot-tab{font-size:13px}
  .ot-btn{font-size:13px;height:32px}
  .ot-input,.ot-select,.ot-textarea{min-height:32px;font-size:13px}
  .ot-stat b{font-size:24px;line-height:32px}
  .ot-score b,.ot-guide-score b{font-size:32px;line-height:40px}
}

/* pointer-follow sea glow + primary CTA halo */
.ot-root{position:relative;isolation:isolate}
.ot-ambient{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none}
.ot-ambient-grid{position:absolute;inset:0}
.ot-ambient-point{position:absolute;display:block;width:2.5px;height:2.5px;margin:-1.25px 0 0 -1.25px;border-radius:50%;background:rgba(206,221,232,.34);opacity:.22;transform:scale(.8);transition:opacity .55s ease-out,transform .55s ease-out,box-shadow .55s ease-out;pointer-events:none}
.ot-ambient-point.on{opacity:1;transform:scale(2.7);background:rgba(236,245,250,.96);box-shadow:0 0 7px rgba(190,212,226,.55),0 0 16px rgba(180,200,218,.22);transition-duration:.16s}
.ot-ambient-point.soft{opacity:.55;transform:scale(1.5);background:rgba(218,232,240,.72);box-shadow:0 0 5px rgba(186,206,220,.32);transition-duration:.25s}
.ot-ambient-cursor{position:absolute;left:0;top:0;width:230px;height:230px;margin:-115px 0 0 -115px;border-radius:50%;background:radial-gradient(circle,rgba(225,235,242,.20),rgba(170,198,214,.11) 40%,rgba(196,188,210,.07) 60%,transparent 74%);filter:blur(12px) saturate(1.1);opacity:0;transition:opacity .35s;will-change:transform}
.ot-ambient.is-on .ot-ambient-cursor{opacity:1}
.ot-ambient-ripple{position:absolute;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:1px solid rgba(232,243,249,.72);background:radial-gradient(circle,rgba(226,239,246,.24),transparent 68%);box-shadow:0 0 18px rgba(178,202,216,.30);pointer-events:none;animation:ot-sea-ripple .72s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes ot-sea-ripple{0%{opacity:.72;transform:scale(.45)}100%{opacity:0;transform:scale(5.8)}}
.ot-head,.ot-tabs,.ot-body,.ot-toast{position:relative;z-index:1}
.ot-btn-primary{position:relative;isolation:isolate}
.ot-btn-primary::before{content:"";position:absolute;inset:-9px;border-radius:inherit;z-index:-1;pointer-events:none;background:radial-gradient(circle at 50% 50%,rgba(235,244,249,.34),rgba(168,195,210,.18) 42%,rgba(192,184,208,.10) 62%,transparent 76%);filter:blur(12px) saturate(1.08);opacity:0;transition:opacity .28s}
.ot-btn-primary:hover::before,.ot-btn-primary:focus-visible::before{opacity:1}
.ot-btn-primary:hover{box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 14%,transparent),0 0 26px rgba(176,204,219,.24),0 0 48px rgba(190,180,208,.12)}
@media (prefers-reduced-motion:reduce){.ot-ambient{display:none}.ot-btn-primary::before{display:none}}

/* match improvement plan: depth + synergy below target */
.ot-improve{display:flex;flex-direction:column;gap:10px;padding:12px 13px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 20%,var(--ot-line));border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 5%,var(--ot-card))}
.ot-improve-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ot-improve-head .ot-hint{margin:3px 0 0}
.ot-improve-block{display:flex;flex-direction:column;gap:7px;padding:10px 11px;border-radius:10px;border-left:3px solid var(--ot-improve-color,var(--ot-brand));background:color-mix(in srgb,var(--dsw-alias-bg-base) 58%,transparent)}
.ot-improve-block[data-kind="depth"]{--ot-improve-color:#4c7df0}
.ot-improve-block[data-kind="synergy"]{--ot-improve-color:#e05a7d}
.ot-improve-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ot-improve-top-main{display:flex;align-items:baseline;gap:7px;flex-wrap:wrap}
.ot-improve-name{font-size:12.5px;line-height:18px;font-weight:600}
.ot-improve-current{font-size:20px;line-height:24px;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ot-improve-target{font-size:11px;line-height:17px;color:var(--ot-muted);background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);border:1px solid var(--ot-line);border-radius:999px;padding:1px 7px}
.ot-improve-delta{font-size:11px;line-height:17px;color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 80%,var(--dsw-alias-label-primary))}
.ot-improve-after{font-size:11px;line-height:17px;color:var(--ot-faint);white-space:nowrap}
.ot-improve-measure,.ot-improve-mechanism,.ot-improve-note,.ot-improve-none{margin:0;font-size:11.5px;line-height:17px;color:var(--ot-muted)}
.ot-improve-mechanism,.ot-improve-none{color:var(--ot-faint)}
.ot-improve-note{color:var(--dsw-alias-state-warn-primary)}
.ot-improve-list{display:flex;flex-direction:column;gap:8px}
.ot-improve-item{display:flex;flex-direction:column;gap:5px;padding:9px 10px;border:1px solid var(--ot-line);border-left:3px solid color-mix(in srgb,var(--ot-improve-color) 68%,var(--ot-line));border-radius:9px;background:var(--ot-card)}
.ot-improve-item-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ot-improve-skill{font-size:12.5px;line-height:18px;font-weight:600}
.ot-improve-badge{font-size:10.5px;line-height:17px;padding:0 6px;border-radius:999px;white-space:nowrap;color:color-mix(in srgb,var(--ot-improve-color) 72%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--ot-improve-color) 11%,transparent);border:1px solid color-mix(in srgb,var(--ot-improve-color) 20%,transparent)}
.ot-improve-weeks{margin-left:auto;font-size:11px;line-height:17px;color:var(--ot-faint);white-space:nowrap}
.ot-improve-line{font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary)}
.ot-improve-topics{display:flex;flex-wrap:wrap;gap:4px}
.ot-improve-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.ot-improve-external{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11px;line-height:17px;color:var(--ot-muted)}
.ot-improve-external-label{color:var(--ot-faint)}
.ot-improve-candidate{font-size:11px;line-height:17px;padding:2px 7px;border-radius:999px;border:1px solid var(--ot-line);background:color-mix(in srgb,var(--ot-card) 76%,transparent);color:var(--dsw-alias-label-primary);cursor:pointer}
.ot-improve-candidate:hover{background:color-mix(in srgb,var(--ot-improve-color) 9%,var(--ot-card));border-color:color-mix(in srgb,var(--ot-improve-color) 30%,var(--ot-line))}
.ot-improve-ext-none{color:var(--ot-faint)}

/* training goal inherited from the latest match */
.ot-train-goal{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,var(--ot-line));border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,var(--ot-card-2))}
.ot-train-goal[data-on]{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 38%,var(--ot-line))}
.ot-train-goal-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ot-train-goal-tag{font-size:10.5px;line-height:18px;padding:0 7px;border-radius:999px;font-weight:600;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:color-mix(in srgb,var(--dsw-alias-brand-primary) 72%,var(--dsw-alias-label-primary))}
.ot-train-goal-source{font-size:11px;color:var(--ot-muted)}
.ot-train-goal-body{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;font-size:12px;line-height:18px}
.ot-train-goal-body b{font-size:13px;font-weight:600}
.ot-train-goal-applied{font-size:11px;color:var(--dsw-alias-state-success-primary)}
.ot-train-goal-apply{align-self:flex-start;padding-left:0}

/* requirement intelligence, cultural readiness and fast workflow */
.ot-brief{min-height:78px;resize:vertical;font-size:12px;line-height:1.65}
.ot-intel{display:flex;flex-direction:column;gap:8px;padding:10px 11px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,var(--ot-line));border-radius:11px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,var(--ot-card))}
.ot-intel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.ot-intel-title{display:flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;line-height:18px}
.ot-intel-domain{font-size:10.5px;line-height:17px;padding:1px 7px;border-radius:999px;border:1px solid var(--ot-line);color:var(--ot-muted);white-space:nowrap;background:var(--ot-card)}
.ot-intel-skills{display:flex;flex-wrap:wrap;gap:5px}
.ot-intel-skill{display:inline-flex;align-items:center;font-size:10.5px;line-height:18px;padding:0 7px;border:1px solid var(--ot-line);border-radius:999px;background:var(--ot-card);color:var(--ot-muted)}
.ot-intel-skill[data-state="covered"]{color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 74%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 28%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,transparent)}
.ot-intel-skill[data-state="missing"]{color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 78%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent)}
.ot-intel-skill[data-state="low"]{color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 80%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 32%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 9%,transparent)}
.ot-intel-warning{display:flex;flex-direction:column;gap:6px;padding:8px 9px;border-radius:9px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 25%,var(--ot-line));background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 7%,var(--ot-card))}
.ot-intel-warning-title{margin:0;font-size:11.5px;line-height:17px;font-weight:600;color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 78%,var(--dsw-alias-label-primary))}
.ot-intel-missing{display:flex;flex-direction:column;gap:4px}
.ot-intel-missing-row{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;font-size:11px;line-height:17px}
.ot-intel-missing-name{font-weight:600}
.ot-intel-missing-meta{color:var(--ot-muted)}
.ot-intel-reason{color:var(--ot-faint);flex-basis:100%}
.ot-intel-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ot-intel-good{margin:0;font-size:11.5px;line-height:17px}
.ot-intel-fast{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:7px 9px;border:1px dashed color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,var(--ot-line));border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,var(--ot-card))}
.ot-intel-fast b{font-size:11.5px;display:block;line-height:17px}
.ot-intel-fast-on{border-style:solid;align-items:center}
.ot-workflow-tag{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:999px;font-size:10.5px;font-weight:600;color:color-mix(in srgb,var(--dsw-alias-brand-primary) 76%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent);white-space:nowrap}
.ot-workflow-inline{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:5px}
.ot-readiness{display:flex;flex-direction:column;gap:9px;padding:12px 13px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 28%,var(--ot-line));border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 5%,var(--ot-card))}
.ot-readiness[data-level="risk"]{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 28%,var(--ot-line));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 5%,var(--ot-card))}
.ot-readiness[data-level="ready"]{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 28%,var(--ot-line));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 5%,var(--ot-card))}
.ot-readiness-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ot-readiness-score{display:flex;align-items:baseline;gap:4px;flex-wrap:wrap}
.ot-readiness-score b{font-size:28px;line-height:32px;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ot-readiness-score small{font-size:10.5px;color:var(--ot-faint)}
.ot-readiness-level{font-size:10.5px;line-height:18px;padding:1px 7px;border-radius:999px;color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 80%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 11%,transparent);margin-left:4px}
.ot-readiness[data-level="risk"] .ot-readiness-level{color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 78%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent)}
.ot-readiness[data-level="ready"] .ot-readiness-level{color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 76%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 11%,transparent)}
.ot-readiness-note{margin:0;font-size:11.5px;line-height:18px;color:var(--ot-muted)}
.ot-readiness-gaps{display:flex;flex-direction:column;gap:7px}
.ot-readiness-gap{display:flex;flex-direction:column;gap:4px;padding:9px 10px;border:1px solid var(--ot-line);border-radius:9px;background:var(--ot-card)}
.ot-readiness-gap-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ot-readiness-role{font-size:12.5px;line-height:18px;font-weight:600}
.ot-readiness-target{font-size:10.5px;line-height:17px;color:var(--ot-muted)}
.ot-readiness-reason{margin:0;font-size:11px;line-height:17px;color:var(--ot-muted)}
.ot-readiness-candidates{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11px}
.ot-readiness-nocandidate{margin:0;font-size:10.5px;line-height:17px;color:var(--ot-faint)}
.ot-readiness-foot{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.ot-workspace-goal{margin:0}

/* requirement pool grouped by project */
.ot-pool-section-head{display:flex;flex-direction:column;gap:2px;margin:16px 0 8px}
.ot-pool-section-head .ot-hint{margin:0}
.ot-pool-projects{display:flex;flex-direction:column;gap:10px}
.ot-pool-project{border:1px solid var(--ot-line);border-radius:14px;background:var(--ot-card);overflow:hidden;transition:border-color .15s}
.ot-pool-project[data-on]{border-color:color-mix(in srgb,var(--ot-brand) 40%,var(--ot-line))}
.ot-pool-project-head{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:14px 16px;text-align:left;background:transparent;cursor:pointer}
.ot-pool-project-head:hover{background:color-mix(in srgb,var(--ot-brand) 3%,transparent)}
.ot-pool-project-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
.ot-pool-project-title{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ot-pool-project-title b{font-size:14px;line-height:20px;font-weight:600}
.ot-pool-project-status{font-size:10.5px;line-height:18px;padding:1px 7px;border-radius:999px;border:1px solid var(--ot-line);color:var(--ot-muted);white-space:nowrap}
.ot-pool-project-goal{margin:0;font-size:12px;line-height:18px;color:var(--ot-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.ot-pool-project-meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:11px;line-height:17px;color:var(--ot-faint)}
.ot-pool-project-chevron{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;color:var(--ot-faint);flex:none;transition:transform .16s,background .16s}
.ot-pool-project[data-on] .ot-pool-project-chevron{transform:rotate(90deg);background:color-mix(in srgb,var(--ot-brand) 8%,transparent)}
.ot-pool-project-body{display:flex;flex-direction:column;gap:9px;padding:0 16px 14px;border-top:1px solid var(--ot-line)}
.ot-pool-req-list{display:flex;flex-direction:column;gap:6px;padding-top:10px}
.ot-pool-req{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 10px;border:1px solid var(--ot-line);border-radius:10px;background:var(--ot-card-2)}
.ot-pool-req-main{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.ot-pool-req-title{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ot-pool-req-title b{font-size:12.5px;line-height:18px;font-weight:600}
.ot-pool-req-meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:11px;line-height:17px;color:var(--ot-muted)}
.ot-pool-req-note{font-size:11px;line-height:17px;color:var(--ot-faint);overflow-wrap:anywhere}
.ot-pool-req-actions{display:flex;align-items:center;gap:4px;flex:none}
.ot-pool-badge-soft{color:var(--ot-muted);background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);border:1px solid var(--ot-line)}
.ot-pool-add-to-project{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ot-pool-add-to-project .ot-select{height:28px;min-width:180px;max-width:260px}
.ot-pool-project-actions{display:flex;justify-content:flex-end;padding-top:2px}
.ot-pool-unassigned{margin-top:20px;padding-top:16px;border-top:1px dashed var(--ot-line-2)}
.ot-pool-unassigned-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:9px}
.ot-pool-unassigned .ot-pool-toolbar{margin:0}
.ot-pool-unassigned .ot-pool-list{gap:8px}

/* digital employees + requirement playbook */
.ot-intel-playbook{display:flex;flex-direction:column;gap:4px;padding:8px 9px;border:1px dashed color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--ot-line));border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 3%,var(--ot-card))}
.ot-intel-playbook-title{font-size:11px;line-height:17px;font-weight:600;color:color-mix(in srgb,var(--dsw-alias-brand-primary) 76%,var(--dsw-alias-label-primary))}
.ot-intel-playbook ol{margin:0;padding-left:16px;display:flex;flex-direction:column;gap:2px}
.ot-intel-playbook li{font-size:10.5px;line-height:16px;color:var(--ot-muted)}
.ot-digital-badge{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:999px;font-size:10px;line-height:18px;font-weight:600;letter-spacing:.02em;color:color-mix(in srgb,#8b6ee0 72%,var(--dsw-alias-label-primary));background:color-mix(in srgb,#8b6ee0 10%,transparent);border:1px solid color-mix(in srgb,#8b6ee0 24%,transparent);white-space:nowrap}
.ot-digital-reserve{color:var(--ot-muted);background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);border-color:var(--ot-line)}
.ot-detail-name .ot-digital-badge{margin-left:7px;vertical-align:2px}
.ot-train-title-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ot-digital-knowledge{display:flex;flex-direction:column;gap:6px;padding:10px 11px;border:1px solid color-mix(in srgb,#8b6ee0 26%,var(--ot-line));border-radius:10px;background:color-mix(in srgb,#8b6ee0 5%,var(--ot-card))}
.ot-digital-knowledge-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ot-digital-knowledge-head b{font-size:12px;line-height:18px;font-weight:600}
.ot-digital-knowledge-head span{font-size:10.5px;line-height:17px;color:var(--ot-muted);font-variant-numeric:tabular-nums}
.ot-digital-steps{display:flex;flex-direction:column;gap:4px}
.ot-digital-step{display:flex;align-items:baseline;gap:7px;font-size:11px;line-height:17px;color:var(--dsw-alias-label-primary)}
.ot-digital-level{flex:none;min-width:34px;font-size:10px;line-height:17px;padding:0 5px;border-radius:999px;background:color-mix(in srgb,#8b6ee0 11%,transparent);color:color-mix(in srgb,#8b6ee0 78%,var(--dsw-alias-label-primary));text-align:center}
.ot-readiness-reserve{margin:0;font-size:10.5px;line-height:16px;color:var(--ot-faint)}
.ot-digital-source{margin:0;font-size:10px;line-height:15px;color:var(--ot-faint)}
.ot-readiness-note b{font-weight:600;color:var(--dsw-alias-label-primary)}
.ot-readiness-summary-label{color:var(--ot-muted)}

/* compact match form */
.ot-plan{width:clamp(390px,32vw,460px);padding:16px 18px}
.ot-plan-head{margin-bottom:10px}
.ot-plan-head .ot-muted{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ot-plan-fields{display:flex;flex-direction:column;gap:9px}
.ot-plan-grid{display:grid;grid-template-columns:74px 74px minmax(0,1.25fr) minmax(0,1fr);gap:7px;align-items:end}
.ot-plan-grid .ot-input,.ot-plan-grid .ot-select{height:30px;font-size:11px;padding-left:7px;padding-right:4px;min-width:0}
.ot-brief{min-height:54px;height:54px;padding:8px 10px;line-height:1.55}
.ot-skills-head{margin-top:11px;margin-bottom:4px}
.ot-req-head-row{display:grid;grid-template-columns:minmax(0,1fr) 70px 58px 26px;gap:5px;align-items:center;padding:0 7px 3px;font-size:9.5px;line-height:14px;color:var(--ot-faint);letter-spacing:.02em}
.ot-req-list{gap:4px}
.ot-req{display:grid;grid-template-columns:minmax(0,1fr) 70px 58px 26px;gap:5px;align-items:center;padding:3px 5px;border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 35%,transparent)}
.ot-req .ot-select{height:28px;font-size:11px;min-width:0;padding:0 4px;border-color:transparent;background:transparent}
.ot-req .ot-req-name{font-size:11.5px;font-weight:500;padding-left:5px}
.ot-req:hover .ot-select,.ot-req .ot-select:focus{border-color:var(--ot-line);background:var(--dsw-alias-bg-base)}
.ot-req .ot-icon-btn{width:26px;height:26px;border-radius:7px;justify-self:end}
.ot-intel{padding:9px 10px;gap:6px}
.ot-intel-playbook{display:block;padding:6px 8px}
.ot-intel-playbook summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:5px}
.ot-intel-playbook summary::-webkit-details-marker{display:none}
.ot-intel-playbook summary::before{content:'▸';font-size:10px;color:var(--ot-faint);transition:transform .15s}
.ot-intel-playbook[open] summary::before{transform:rotate(90deg)}
.ot-intel-playbook ol{margin-top:5px}
.ot-intel-playbook li{font-size:10px;line-height:15px}
.ot-intel-fast{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 8px}
.ot-plan .ot-base-team{padding-top:10px;margin-top:10px}
.ot-plan .ot-base-head .ot-hint{display:none}
.ot-plan .ot-base-list{max-height:132px;overflow-y:auto;gap:3px}
@media (max-width: 640px){.ot-plan-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ot-req,.ot-req-head-row{grid-template-columns:minmax(0,1fr) 62px 50px 24px}}

/* compact match header + intel warning */
.ot-match-page .ot-page-head{margin:0 0 8px;align-items:center}
.ot-match-page .ot-page-title{font-size:24px;line-height:30px}
.ot-match-page .ot-page-kicker{margin-bottom:2px}
.ot-match-page .ot-page-sub{display:none}
.ot-intel-warning{gap:5px;padding:7px 8px}
.ot-intel-warning-head{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ot-intel-warning-title{margin:0;flex:none}
.ot-intel-missing-inline{display:flex;flex-wrap:wrap;gap:4px}
.ot-intel-missing-pill{display:inline-flex;align-items:center;font-size:10px;line-height:17px;padding:0 6px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 24%,var(--ot-line));border-radius:999px;background:color-mix(in srgb,var(--ot-card) 74%,transparent);color:var(--ot-muted);white-space:nowrap}
.ot-intel-actions{gap:6px}

/* direct commission experiment */
.ot-direct{max-width:1280px;margin:0 auto;padding-bottom:44px}
.ot-direct .ot-page-head{margin:0 0 10px;align-items:center}
.ot-direct .ot-page-title{font-size:26px;line-height:32px}
.ot-direct-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ot-direct-noauth{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 9px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--ot-line));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,var(--ot-card));font-size:10.5px;color:var(--ot-muted)}
.ot-direct-flow{display:flex;align-items:center;gap:7px;padding:9px 12px;border:1px solid var(--ot-line);border-radius:14px;background:color-mix(in srgb,var(--ot-card) 68%,transparent);overflow:auto}
.ot-direct-flow-step{display:flex;align-items:center;gap:7px;flex:1;min-width:170px}
.ot-direct-flow-step b{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;flex:none;border-radius:50%;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--ot-card));font-size:9.5px;font-weight:600;color:color-mix(in srgb,var(--dsw-alias-brand-primary) 78%,var(--dsw-alias-label-primary))}
.ot-direct-flow-step span{font-size:11.5px;font-weight:600;display:block;white-space:nowrap}
.ot-direct-flow-step small{display:block;font-size:9.5px;line-height:14px;color:var(--ot-faint);white-space:nowrap}
.ot-direct-flow-arrow{flex:none;color:var(--ot-faint);font-size:13px}
.ot-direct-experiment{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin:10px 0 14px;padding:8px 11px;border:1px dashed color-mix(in srgb,var(--dsw-alias-state-warn-primary) 35%,var(--ot-line));border-radius:11px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 5%,var(--ot-card))}
.ot-direct-exp-tag{flex:none;font-size:10px;font-weight:600;line-height:19px;padding:0 8px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 13%,transparent);color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 80%,var(--dsw-alias-label-primary))}
.ot-direct-experiment p{flex:1;min-width:220px;font-size:11px;line-height:17px;color:var(--ot-muted)}
.ot-direct-exp-goal{font-size:10.5px;line-height:17px;color:var(--ot-faint);white-space:nowrap}
.ot-direct-grid{display:grid;grid-template-columns:minmax(300px,360px) minmax(0,1fr);gap:16px;align-items:start}
.ot-maker-profile{border:1px solid var(--ot-line);border-radius:18px;overflow:hidden;background:var(--ot-card)}
.ot-maker-cover{position:relative;height:186px;overflow:hidden;background:#cdb8ae}
.ot-maker-cover>img{width:100%;height:100%;object-fit:cover;object-position:center 38%}
.ot-maker-cover-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.08),rgba(0,0,0,.04) 45%,rgba(0,0,0,.56))}
.ot-maker-exp{position:absolute;left:12px;top:12px;z-index:1;font-size:10px;line-height:20px;padding:0 8px;border-radius:999px;color:#fff;background:rgba(20,20,20,.48);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.2)}
.ot-maker-edit{position:absolute;right:10px;top:10px;z-index:1;display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border-radius:999px;font-size:10px;color:#fff;background:rgba(20,20,20,.45);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.2)}
.ot-maker-edit:hover{background:rgba(20,20,20,.62)}
.ot-maker-body{padding:0 15px 15px}
.ot-maker-head{display:flex;align-items:flex-end;gap:11px;margin-top:-30px;position:relative}
.ot-maker-avatar{width:78px;height:78px;border-radius:50%;object-fit:cover;flex:none;border:3px solid var(--ot-card);background:var(--ot-card-2);box-shadow:0 5px 18px rgba(0,0,0,.18)}
.ot-maker-id{min-width:0;padding-top:38px;padding-bottom:2px}
.ot-maker-name-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ot-maker-name-row h3{font-size:20px;line-height:25px;font-weight:650;letter-spacing:-.01em}
.ot-maker-open{font-size:9.5px;line-height:18px;padding:0 6px;border-radius:999px;color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 78%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,transparent);white-space:nowrap}
.ot-maker-open[data-status="paused"]{color:var(--ot-muted);background:var(--ot-card-2)}
.ot-maker-shop{font-size:12.5px;line-height:18px;font-weight:600;margin-top:2px;color:var(--dsw-alias-label-primary)}
.ot-maker-sub{font-size:10.5px;line-height:16px;color:var(--ot-muted)}
.ot-maker-account{font-size:9.5px;line-height:15px;color:var(--ot-faint);margin-top:1px}
.ot-maker-bio{margin:10px 0 8px;font-size:11.5px;line-height:18px;color:var(--ot-muted)}
.ot-maker-stats{display:flex;align-items:center;gap:14px;padding:6px 0 8px;border-bottom:1px solid var(--ot-line);font-size:10px;color:var(--ot-faint)}
.ot-maker-stats b{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary);margin-right:2px}
.ot-maker-contact{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;margin:9px 0;border-radius:11px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--ot-line));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,var(--ot-card))}
.ot-maker-contact-main{display:flex;flex-direction:column;gap:1px;min-width:0}
.ot-maker-contact-main span{font-size:9.5px;color:var(--ot-faint)}
.ot-maker-contact-main a{font-size:13px;line-height:19px;font-weight:600;color:var(--dsw-alias-label-primary);text-decoration:none;overflow-wrap:anywhere}
.ot-maker-contact-main a:hover{text-decoration:underline}
.ot-maker-copy{flex:none;height:26px;padding:0 8px;border-radius:999px;border:1px solid var(--ot-line);background:var(--ot-card);font-size:10px;color:var(--ot-muted)}
.ot-maker-copy:hover{color:var(--dsw-alias-label-primary);border-color:var(--ot-line-2)}
.ot-maker-tags{display:flex;flex-wrap:wrap;gap:4px}
.ot-maker-tags span{font-size:9.5px;line-height:18px;padding:0 7px;border-radius:999px;border:1px solid var(--ot-line);background:var(--ot-card-2);color:var(--ot-muted)}
.ot-maker-facts{display:grid;grid-template-columns:1fr 1fr;gap:7px 10px;margin:11px 0 4px}
.ot-maker-fact{display:flex;flex-direction:column;gap:1px;min-width:0}
.ot-maker-fact span{font-size:9.5px;line-height:14px;color:var(--ot-faint)}
.ot-maker-fact b{font-size:10.5px;line-height:16px;font-weight:500;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.ot-maker-products-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:12px 0 6px}
.ot-maker-products-head .ot-h3{font-size:12px}
.ot-maker-products-head>span{font-size:9px;color:var(--ot-faint)}
.ot-maker-products{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.ot-maker-product{display:flex;flex-direction:column;gap:4px;min-width:0;margin:0}
.ot-maker-product img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:8px;background:var(--ot-card-2);border:1px solid var(--ot-line)}
.ot-maker-product figcaption{display:flex;flex-direction:column;gap:1px;min-width:0}
.ot-maker-product b{font-size:9.5px;line-height:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ot-maker-product span{font-size:8.5px;line-height:13px;color:var(--ot-faint);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ot-maker-note{margin:9px 0 0;font-size:9.5px;line-height:15px;color:var(--ot-faint)}
.ot-direct-builder{border:1px solid var(--ot-line);border-radius:18px;background:var(--ot-card);padding:15px;min-width:0}
.ot-direct-builder-head{display:flex;align-items:flex-start;justify-content:space-between;gap:9px;flex-wrap:wrap;margin-bottom:10px}
.ot-direct-eyebrow{font-size:9px;line-height:14px;letter-spacing:.13em;color:var(--ot-faint);font-weight:500;margin-bottom:2px}
.ot-direct-builder-head h3{font-size:17px;line-height:23px;font-weight:650}
.ot-direct-builder-sub{margin-top:2px;font-size:10.5px;line-height:16px;color:var(--ot-muted)}
.ot-direct-quick{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding-top:3px}
.ot-direct-form-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 9px}
.ot-direct-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.ot-direct-field.ot-direct-wide{grid-column:1/-1}
.ot-direct-form-grid>.ot-direct-field:nth-child(6),.ot-direct-form-grid>.ot-direct-field:nth-child(7){grid-column:span 2}
.ot-direct-label{font-size:10px;line-height:15px;color:var(--ot-muted);font-weight:500}
.ot-direct-field .ot-input,.ot-direct-field .ot-select{height:31px;font-size:11.5px;padding-left:8px;padding-right:5px}
.ot-direct-textarea{min-height:50px;height:50px;padding:7px 9px;font-size:11.5px;line-height:1.6;resize:vertical}
.ot-direct-upload{display:flex;flex-direction:column;gap:6px}
.ot-direct-upload input[type="file"]{font-size:10.5px;color:var(--ot-muted);max-width:100%}
.ot-direct-upload-hint{font-size:9.5px;line-height:15px;color:var(--ot-faint)}
.ot-direct-upload-preview{display:flex;gap:6px;flex-wrap:wrap}
.ot-direct-upload-item{position:relative;width:60px;height:60px;border-radius:8px;overflow:hidden;border:1px solid var(--ot-line)}
.ot-direct-upload-item img{width:100%;height:100%;object-fit:cover}
.ot-direct-upload-item button{position:absolute;right:2px;top:2px;width:17px;height:17px;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;font-size:11px;line-height:17px;text-align:center;padding:0;display:flex;align-items:center;justify-content:center}
.ot-direct-consents{display:flex;flex-direction:column;gap:5px;padding:7px 8px;border-radius:9px;border:1px solid var(--ot-line);background:color-mix(in srgb,var(--dsw-alias-bg-base) 35%,transparent)}
.ot-direct-check{display:flex;align-items:flex-start;gap:6px;font-size:10.5px;line-height:16px;color:var(--ot-muted);cursor:pointer}
.ot-direct-check input{flex:none;margin:2px 0 0;accent-color:var(--dsw-alias-brand-primary)}
.ot-direct-error{font-size:10px;line-height:15px;color:var(--dsw-alias-state-error-primary)}
.ot-direct-form-actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:10px}
.ot-direct-form-hint{font-size:10px;line-height:15px;color:var(--ot-faint)}
.ot-direct-preview{margin-top:14px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,var(--ot-line));border-radius:15px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,var(--ot-card));padding:13px;display:flex;flex-direction:column;gap:10px}
.ot-direct-preview-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ot-direct-preview-head h3{font-size:17px;line-height:23px;font-weight:650}
.ot-direct-preview-meta{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.ot-direct-chip{font-size:10px;line-height:19px;padding:0 7px;border-radius:999px;border:1px solid var(--ot-line);background:var(--ot-card);color:var(--ot-muted);white-space:nowrap}
.ot-direct-fit{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.ot-direct-fit-score{display:flex;align-items:baseline;gap:2px}
.ot-direct-fit-score b{font-size:34px;line-height:36px;font-weight:650;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.ot-direct-fit-score small{font-size:10px;color:var(--ot-faint)}
.ot-direct-fit-label{display:flex;flex-direction:column;gap:1px;font-size:9.5px;line-height:14px;color:var(--ot-faint)}
.ot-direct-fit-label span{font-size:11.5px;line-height:17px;font-weight:600;color:var(--dsw-alias-label-primary)}
.ot-direct-fit[data-level="strong"] .ot-direct-fit-label span{color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 82%,var(--dsw-alias-label-primary))}
.ot-direct-fit[data-level="weak"] .ot-direct-fit-label span{color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 82%,var(--dsw-alias-label-primary))}
.ot-direct-fit[data-level="fair"] .ot-direct-fit-label span{color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 85%,var(--dsw-alias-label-primary))}
.ot-direct-status{display:inline-flex;align-items:center;font-size:9.5px;line-height:19px;padding:0 7px;border-radius:999px;border:1px solid var(--ot-line);color:var(--ot-muted);background:var(--ot-card);white-space:nowrap}
.ot-direct-status[data-tone="good"]{color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 80%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 28%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,transparent)}
.ot-direct-status[data-tone="info"],.ot-direct-status[data-tone="brand"]{color:color-mix(in srgb,var(--dsw-alias-brand-primary) 78%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent)}
.ot-direct-status[data-tone="wait"]{color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 82%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 28%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent)}
.ot-direct-fit-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ot-direct-fit-box{background:var(--ot-card);border:1px solid var(--ot-line);border-radius:10px;padding:8px 9px;min-width:0}
.ot-direct-fit-box-title{font-size:10px;line-height:15px;font-weight:600;color:var(--ot-muted);margin-bottom:3px}
.ot-direct-reasons,.ot-direct-risks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.ot-direct-reasons li,.ot-direct-risks li{position:relative;padding-left:12px;font-size:10.5px;line-height:16px;color:var(--ot-muted);overflow-wrap:anywhere}
.ot-direct-reasons li::before{content:'✓';position:absolute;left:0;top:0;font-size:9px;color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 78%,var(--dsw-alias-label-primary))}
.ot-direct-risks li::before{content:'!';position:absolute;left:0;top:0;font-size:9px;font-weight:700;color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 84%,var(--dsw-alias-label-primary))}
.ot-direct-preview-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ot-direct-card{border:1px solid var(--ot-line);border-radius:11px;background:var(--ot-card);padding:10px 11px;display:flex;flex-direction:column;gap:8px}
.ot-direct-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px dashed var(--ot-line);padding-bottom:7px}
.ot-direct-card-head>div{display:flex;flex-direction:column;gap:2px;min-width:0}
.ot-direct-card-head b{font-size:12px;line-height:17px}
.ot-direct-card-head span{font-size:9.5px;line-height:15px;color:var(--ot-faint)}
.ot-direct-card-mail{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.ot-direct-card-body{display:grid;grid-template-columns:1fr 1fr;gap:9px 14px}
.ot-direct-card-col{display:flex;flex-direction:column;gap:1px;min-width:0}
.ot-direct-card-col span{font-size:9px;line-height:14px;color:var(--ot-faint)}
.ot-direct-card-col p{margin:0 0 4px;font-size:10.5px;line-height:16px;color:var(--ot-muted);overflow-wrap:anywhere}
.ot-direct-card-images{display:flex;gap:6px;flex-wrap:wrap}
.ot-direct-card-images img{width:66px;height:66px;object-fit:cover;border-radius:7px;border:1px solid var(--ot-line)}
.ot-direct-card-foot{margin:0;font-size:9.5px;line-height:15px;color:var(--ot-faint)}
.ot-direct-send-note{margin:0;font-size:10px;line-height:16px;color:var(--ot-faint)}
.ot-direct-ledger{margin-top:16px;border:1px solid var(--ot-line);border-radius:18px;background:var(--ot-card);padding:15px}
.ot-direct-ledger-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.ot-direct-ledger-head .ot-hint{margin-top:2px}
.ot-direct-stats{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ot-direct-stats span{display:inline-flex;align-items:baseline;gap:4px;height:25px;padding:0 8px;border-radius:999px;border:1px solid var(--ot-line);background:var(--ot-card-2);font-size:9.5px;line-height:23px;color:var(--ot-muted);white-space:nowrap}
.ot-direct-stats b{font-size:11px;font-weight:600;color:var(--dsw-alias-label-primary)}
.ot-direct-records{display:flex;flex-direction:column;gap:7px}
.ot-direct-record{border:1px solid var(--ot-line);border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 25%,var(--ot-card));overflow:hidden}
.ot-direct-record[data-on]{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,var(--ot-line))}
.ot-direct-record-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:9px 11px}
.ot-direct-record-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
.ot-direct-record-title{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ot-direct-record-title>b{font-size:12.5px;line-height:18px;font-weight:600}
.ot-direct-fit-mini{font-size:9.5px;line-height:18px;padding:0 6px;border-radius:999px;border:1px solid var(--ot-line);color:var(--ot-muted);background:var(--ot-card);white-space:nowrap}
.ot-direct-fit-mini[data-level="strong"]{color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 80%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 26%,transparent)}
.ot-direct-fit-mini[data-level="weak"]{color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 82%,var(--dsw-alias-label-primary))}
.ot-direct-record-meta{display:flex;align-items:center;gap:9px;flex-wrap:wrap;font-size:10px;line-height:15px;color:var(--ot-faint)}
.ot-direct-record-tools{display:flex;align-items:center;gap:7px;flex-wrap:wrap;flex:none}
.ot-direct-status-select{height:27px;font-size:10.5px;padding:0 4px;min-width:106px}
.ot-direct-record-detail{border-top:1px dashed var(--ot-line);padding:10px 11px;display:flex;flex-direction:column;gap:9px;background:color-mix(in srgb,var(--ot-card) 55%,transparent)}
.ot-direct-record-detail-grid{display:grid;grid-template-columns:1.4fr 1.1fr 0.9fr;gap:10px}
.ot-direct-record-detail-grid>div{min-width:0}
.ot-direct-record-detail-grid span{display:block;font-size:9px;line-height:14px;color:var(--ot-faint);margin-bottom:2px}
.ot-direct-record-detail-grid p{margin:0;font-size:10.5px;line-height:16px;color:var(--ot-muted);overflow-wrap:anywhere}
.ot-direct-record-images{display:flex;gap:6px;flex-wrap:wrap}
.ot-direct-record-images img{width:58px;height:58px;object-fit:cover;border-radius:7px;border:1px solid var(--ot-line)}
.ot-direct-record-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ot-direct-empty{display:flex;flex-direction:column;align-items:center;gap:4px;padding:22px 10px;border:1px dashed var(--ot-line);border-radius:12px;color:var(--ot-faint);text-align:center}
.ot-direct-empty p{margin:0;font-size:12px;color:var(--ot-muted)}
.ot-direct-empty span{font-size:10.5px}
.ot-maker-edit-modal{width:min(760px,94vw);max-height:88vh;overflow:auto}
.ot-maker-edit-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;margin:10px 0 12px}
.ot-maker-edit-grid .ot-direct-wide{grid-column:1/-1}
.ot-maker-edit-grid .ot-input,.ot-maker-edit-grid .ot-select{height:31px;font-size:11.5px}
@media (max-width: 1180px){.ot-direct-grid{grid-template-columns:1fr}.ot-direct-flow-step{min-width:150px}}
@media (max-width: 760px){.ot-direct-form-grid{grid-template-columns:1fr 1fr}.ot-direct-form-grid>.ot-direct-field:nth-child(6),.ot-direct-form-grid>.ot-direct-field:nth-child(7){grid-column:span 1}.ot-direct-fit-grid,.ot-direct-card-body,.ot-direct-record-detail-grid,.ot-maker-edit-grid{grid-template-columns:1fr}.ot-direct-stats span{height:24px}}
.ot-maker-edit-modal .ot-modal-actions{position:sticky;bottom:-18px;z-index:2;background:var(--ot-card);padding-bottom:2px}
.ot-direct-public-link{text-decoration:none;color:inherit}

/* simplified direct creator gallery */
.ot-direct-simple{max-width:1100px;margin:0 auto;padding-bottom:44px}
.ot-direct-simple-head{margin:0 0 18px}
.ot-creator-gallery{display:flex;flex-wrap:wrap;gap:16px}
.ot-creator-tile{display:flex;align-items:center;gap:22px;width:min(540px,100%);padding:22px 24px;border:1px solid var(--ot-line);border-radius:22px;background:var(--ot-card);text-decoration:none;color:inherit;transition:border-color .18s,transform .18s,box-shadow .18s}
.ot-creator-tile:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,var(--ot-line));transform:translateY(-2px);box-shadow:0 14px 36px rgba(0,0,0,.12)}
.ot-creator-avatar-wrap{position:relative;flex:none;width:132px;height:132px;border-radius:50%}
.ot-creator-avatar{width:100%;height:100%;border-radius:50%;object-fit:cover;border:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 38%,var(--ot-line));box-shadow:0 8px 26px rgba(0,0,0,.16);background:var(--ot-card-2)}
.ot-creator-avatar-arrow{position:absolute;right:2px;bottom:4px;width:31px;height:31px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);border:2px solid var(--ot-card);font-size:15px;line-height:1}
.ot-creator-tile-body{min-width:0;display:flex;flex-direction:column;gap:8px}
.ot-creator-tile-title{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.ot-creator-tile-title h3{font-size:28px;line-height:1.15;font-weight:650;letter-spacing:-.02em}
.ot-creator-tile-title span{font-size:11px;color:var(--ot-muted)}
.ot-creator-tile-directions{display:flex;flex-wrap:wrap;gap:5px}
.ot-creator-tile-directions span{font-size:12px;line-height:25px;padding:0 10px;border-radius:999px;border:1px solid var(--ot-line);background:var(--ot-card-2);color:var(--ot-muted)}
.ot-creator-tile-go{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:500;color:var(--ot-muted);margin-top:2px}
.ot-creator-tile:hover .ot-creator-tile-go{color:color-mix(in srgb,var(--dsw-alias-brand-primary) 78%,var(--dsw-alias-label-primary))}
.ot-direct-simple-note{font-size:11px;line-height:1.75;color:var(--ot-faint);margin:14px 0 0}

/* project delivery checklist -> creator recommendation -> handoff */
.ot-deliver-flow{margin-top:12px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,var(--ot-line));border-radius:14px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 3%,var(--ot-card));padding:12px;display:flex;flex-direction:column;gap:9px}
.ot-deliver-head{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start}
.ot-deliver-kicker{font-size:9px;line-height:14px;letter-spacing:.12em;color:var(--ot-faint);text-transform:uppercase}
.ot-deliver-title{font-size:14px;line-height:20px;font-weight:600}
.ot-deliver-sub{font-size:10.5px;line-height:16px;color:var(--ot-muted);margin:2px 0 0}
.ot-deliver-count{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:10px;color:var(--ot-faint)}
.ot-deliver-count b{font-size:14px;color:var(--dsw-alias-label-primary)}
.ot-deliver-ready{display:inline-flex;align-items:center;gap:3px;font-size:9.5px;line-height:20px;padding:0 7px;border-radius:999px;color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 80%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 11%,transparent)}
.ot-deliver-items{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.ot-deliver-item{position:relative;display:flex;align-items:center;gap:7px;padding:7px 8px;border:1px solid var(--ot-line);border-radius:9px;background:var(--ot-card);cursor:pointer;font-size:11px;line-height:16px;min-width:0}
.ot-deliver-item[data-done]{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,var(--ot-line));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,var(--ot-card))}
.ot-deliver-item input{position:absolute;opacity:0;pointer-events:none}
.ot-deliver-box{width:16px;height:16px;flex:none;border-radius:5px;border:1px solid var(--ot-line-2);display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-bg-base)}
.ot-deliver-item[data-done] .ot-deliver-box{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary)}
.ot-deliver-label{min-width:0;overflow-wrap:anywhere}
.ot-deliver-item[data-done] .ot-deliver-label{color:var(--ot-muted)}
.ot-maker-spec{border:1px solid var(--ot-line);border-radius:10px;padding:8px 9px;background:var(--ot-card)}
.ot-maker-spec-title{display:flex;align-items:baseline;gap:6px;font-size:10.5px;font-weight:600;margin-bottom:5px}
.ot-maker-spec-title span{font-size:9px;font-weight:400;color:var(--ot-faint)}
.ot-maker-spec-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,.75fr) minmax(0,1fr) minmax(0,1.15fr);gap:6px}
.ot-maker-spec-field{display:flex;flex-direction:column;gap:2px;min-width:0}
.ot-maker-spec-field>span{font-size:9px;line-height:13px;color:var(--ot-faint)}
.ot-maker-spec-field .ot-input,.ot-maker-spec-field .ot-select{height:29px;font-size:11px;padding-left:6px;padding-right:4px;min-width:0}
.ot-maker-fitline{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:10.5px;color:var(--ot-muted)}
.ot-maker-fitline b{font-size:11px;font-weight:600}
.ot-maker-fitline[data-level="strong"] b{color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 82%,var(--dsw-alias-label-primary))}
.ot-maker-fitline[data-level="fair"] b{color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 84%,var(--dsw-alias-label-primary))}
.ot-maker-fitline[data-level="weak"] b{color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 82%,var(--dsw-alias-label-primary))}
.ot-maker-fitline-label{font-size:9px;line-height:18px;padding:0 6px;border-radius:999px;border:1px solid var(--ot-line);background:var(--ot-card);color:var(--ot-muted)}
.ot-maker-fitline-meta{font-size:9.5px;line-height:15px;color:var(--ot-faint)}
.ot-deliver-hint,.ot-deliver-noncraft{font-size:10px;line-height:16px;color:var(--ot-faint);margin:0}
.ot-creator-reco{border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 32%,var(--ot-line));border-radius:12px;background:var(--ot-card);padding:10px;display:flex;flex-direction:column;gap:7px}
.ot-creator-reco-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.ot-creator-reco-avatar{width:50px;height:50px;border-radius:50%;object-fit:cover;flex:none;border:1px solid var(--ot-line-2)}
.ot-creator-reco-main{flex:1;min-width:190px;display:flex;flex-direction:column;gap:3px}
.ot-creator-reco-title{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ot-creator-reco-title b{font-size:14px}
.ot-creator-reco-fit{font-size:9.5px;line-height:18px;padding:0 7px;border-radius:999px;border:1px solid var(--ot-line);color:var(--ot-muted);background:var(--ot-card-2)}
.ot-creator-reco-fit[data-level="strong"]{color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 80%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 28%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,transparent)}
.ot-creator-reco-shop{font-size:10px;line-height:15px;color:var(--ot-muted);margin:0}
.ot-creator-reco-tags{display:flex;flex-wrap:wrap;gap:4px}
.ot-creator-reco-tags span{font-size:9px;line-height:17px;padding:0 6px;border-radius:999px;border:1px solid var(--ot-line);background:var(--ot-card-2);color:var(--ot-muted)}
.ot-creator-reco-reason{font-size:10px;line-height:15px;color:var(--ot-muted);margin:0}
.ot-creator-reco-risk{font-size:10px;line-height:15px;color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 84%,var(--dsw-alias-label-primary));margin:0}
.ot-creator-reco-note{font-size:9.5px;line-height:15px;color:var(--ot-faint);margin:0}
.ot-creator-reco-empty{border-style:dashed;align-items:flex-start}
.ot-creator-reco-empty b{font-size:12px}
.ot-creator-reco-empty p{font-size:10px;line-height:16px;color:var(--ot-muted);margin:0}
.ot-creator-reco-empty span{font-size:9.5px;color:var(--ot-faint)}
.ot-handoff-sent{border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,var(--ot-line));border-radius:11px;background:var(--ot-card);padding:10px;display:flex;flex-direction:column;gap:5px}
.ot-handoff-sent-head{display:flex;align-items:center;gap:6px;font-size:11.5px}
.ot-handoff-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-warn-primary);flex:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent)}
.ot-handoff-meta{font-size:10px;line-height:15px;color:var(--ot-faint);margin:0}
.ot-handoff-hint{font-size:10px;line-height:16px;color:var(--ot-muted);margin:0}
.ot-handoff-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px}
.ot-handoff-done{display:flex;align-items:flex-start;gap:9px;padding:11px;border-radius:12px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 32%,var(--ot-line));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,var(--ot-card))}
.ot-handoff-done-icon{width:32px;height:32px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-bg-base)}
.ot-handoff-done b{font-size:13px}
.ot-handoff-done p{font-size:10.5px;line-height:16px;color:var(--ot-muted);margin:2px 0}
.ot-handoff-modal{width:min(680px,96vw);max-height:88vh}
.ot-handoff-modal-body{display:flex;flex-direction:column;gap:9px}
.ot-handoff-modal-project{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start;padding:9px 10px;border:1px solid var(--ot-line);border-radius:11px;background:var(--ot-card-2)}
.ot-handoff-modal-project>div:first-child{min-width:0;flex:1}
.ot-handoff-modal-project b{display:block;font-size:13px}
.ot-handoff-modal-project p{font-size:10px;line-height:15px;color:var(--ot-muted);margin:2px 0 0}
.ot-handoff-modal-fit{display:flex;flex-direction:column;align-items:flex-end;flex:none}
.ot-handoff-modal-fit b{font-size:28px;line-height:1;font-weight:650}
.ot-handoff-modal-fit span{font-size:9.5px;color:var(--ot-faint);margin-top:2px}
.ot-handoff-modal-cols{display:grid;grid-template-columns:1.2fr .8fr;gap:9px}
.ot-handoff-modal-box{border:1px solid var(--ot-line);border-radius:10px;padding:8px 9px;background:var(--ot-card-2);min-width:0}
.ot-handoff-modal-box>b{display:block;font-size:10px;margin-bottom:4px}
.ot-handoff-modal-box ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.ot-handoff-modal-box li{font-size:10px;line-height:15px;color:var(--ot-muted)}
.ot-handoff-modal-box dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:4px 8px}
.ot-handoff-modal-box dl>div{min-width:0}
.ot-handoff-modal-box dt{font-size:9px;color:var(--ot-faint)}
.ot-handoff-modal-box dd{margin:0;font-size:10px;line-height:15px;color:var(--ot-muted);overflow-wrap:anywhere}
.ot-handoff-modal-fit-detail p{font-size:10.5px;line-height:17px;color:var(--ot-muted);margin:0 0 2px}
.ot-handoff-email-field{margin-top:2px}
.ot-handoff-modal-note{font-size:10px;line-height:16px;color:var(--ot-faint);margin:0}
.ot-handoff-error{font-size:10.5px;color:var(--dsw-alias-state-error-primary);margin:0}
.ot-preflight-modal{width:min(620px,96vw)}
.ot-preflight-body{display:flex;flex-direction:column;gap:9px}
.ot-preflight-head{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start}
.ot-preflight-head>div:first-child{min-width:0;flex:1}
.ot-preflight-head b{font-size:14px}
.ot-preflight-head p{font-size:10.5px;line-height:16px;color:var(--ot-muted);margin:3px 0 0}
.ot-preflight-score{display:flex;flex-direction:column;align-items:flex-end;flex:none}
.ot-preflight-score b{font-size:28px;line-height:1;font-weight:650}
.ot-preflight-score small{font-size:9px;color:var(--ot-faint)}
.ot-preflight-score span{font-size:10px;font-weight:600;margin-top:2px}
.ot-preflight-score[data-level="strong"] span{color:var(--dsw-alias-state-success-primary)}
.ot-preflight-score[data-level="fair"] span{color:var(--dsw-alias-state-warn-primary)}
.ot-preflight-score[data-level="weak"] span{color:var(--dsw-alias-state-error-primary)}
.ot-preflight-spec{display:flex;flex-wrap:wrap;gap:5px}
.ot-preflight-spec span{font-size:10px;line-height:20px;padding:0 8px;border-radius:999px;border:1px solid var(--ot-line);background:var(--ot-card-2);color:var(--ot-muted)}
.ot-preflight-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.ot-preflight-grid>div{border:1px solid var(--ot-line);border-radius:10px;padding:8px 9px;background:var(--ot-card-2)}
.ot-preflight-grid b{display:block;font-size:10px;margin-bottom:3px}
.ot-preflight-grid ul{margin:0;padding-left:14px;display:flex;flex-direction:column;gap:2px}
.ot-preflight-grid li{font-size:10px;line-height:15px;color:var(--ot-muted)}
.ot-preflight-warn{font-size:10.5px;line-height:16px;color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 84%,var(--dsw-alias-label-primary));margin:0}
.ot-preflight-ok{font-size:10.5px;line-height:16px;color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 80%,var(--dsw-alias-label-primary));margin:0}
@media (max-width: 820px){.ot-deliver-items{grid-template-columns:1fr}.ot-maker-spec-grid{grid-template-columns:1fr 1fr}.ot-handoff-modal-cols,.ot-preflight-grid{grid-template-columns:1fr}}
@media (max-width: 600px){.ot-creator-tile{flex-direction:column;align-items:flex-start;gap:12px;padding:18px}.ot-creator-avatar-wrap{width:104px;height:104px}.ot-creator-tile-title h3{font-size:24px}}
`

    /* ------------------------------------------------------------------ apply */

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICTS), 'org-talent: dictionaries')
        const translate = key => makeT(ctx.locale.getLocale().locale)(key)

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, () => h(Page, { ctx })))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 12,
          label: () => translate('panel.label'),
          locale: NS,
        }, props => h(PanelIcon, { size: props.size })))
      },
    }
  },
})
