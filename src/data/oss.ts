import type { OssFact, OssIndustry, OssProject, OssSource } from '@/types/oss';
import { SHOW_DRAFTS } from '@/data/drafts';

// 2026-10-16 起的结构（作者让 Claude 定）：用途是主分类，行业是视图。
// 起因：很多项目跨行业，比如 LiveKit 在教育里做直播课和远程实训互动、在电商里做直播带货，只按行业分装不下。
// 依据：有搜索量的分类词全是用途（open source lms / erp / pos / help desk），几乎没人按“某行业开源”搜；老板逛站时又会按行业看。
// 所以每个项目只属于一个用途（用途页 /oss/<用途>/，对着搜索词），同时可以出现在多个行业里（行业页 /for/<行业>/，给老板逛）。
// 原来的“AI”和“客服与工单”两个分类不是行业，拆成了“实时数字人”“在线客服”“工单”三个用途。

export interface UseCopy {
  id: string;
  label: string;               // 筛选按钮上的字
  labelEn: string;
  title: string;               // 用途页的大标题
  titleEn: string;
  description: string;         // 分类列表、搜索结果和分享卡片里的简介
  descriptionEn: string;
}

export interface IndustryCopy {
  id: OssIndustry;
  label: string;
  labelEn: string;
  title: string;               // 行业页的大标题
  titleEn: string;
  description: string;
  descriptionEn: string;
}

// 用途，按这里的顺序显示。英文名尽量用有搜索量的说法（LMS、POS、ERP、help desk）。
export const OSS_USES: UseCopy[] = [
  {
    id: 'lms',
    label: '在线课程与考试',
    labelEn: 'LMS',
    title: '能拿来用的开源学习平台（LMS）',
    titleEn: 'Open-source LMS platforms audited for commercial use',
    description: '开课、作业、测验和成绩放在一个平台里。',
    descriptionEn: 'Compare Moodle, Canvas LMS and Kolibri with primary-source license rules, RAM minimums, MoodleCloud vs self-hosting costs and caveats.',
  },
  {
    id: 'live-video',
    label: '直播与视频会议',
    labelEn: 'Live video & meetings',
    title: '能拿来用的开源直播和视频会议',
    titleEn: 'Open-source live video and WebRTC platforms',
    description: '装上就能开会的成品，和自己开发直播、会议用的组件。',
    descriptionEn: 'Primary-source comparison of BigBlueButton and LiveKit: LGPL vs Apache-2.0 licensing, outbound bandwidth limits, Egress CPU sizing and cloud costs.',
  },
  {
    id: 'coding',
    label: '编程教学环境',
    labelEn: 'Coding classrooms',
    title: '能拿来用的开源编程教学环境',
    titleEn: 'Open-source coding classroom platforms',
    description: '一个班的学生各有自己的编程环境。',
    descriptionEn: 'Self-hosted multi-user notebook and coding classroom audits, covering JupyterHub BSD-3-Clause terms, per-student RAM math and TLJH vs Z2JH.',
  },
  {
    id: 'store',
    label: '网店',
    labelEn: 'Online store',
    title: '能拿来用的开源网店系统',
    titleEn: 'Open-source ecommerce platforms audited',
    description: '带现成店面和后台的自建网店。',
    descriptionEn: 'Compare WooCommerce, PrestaShop, Bagisto and Shopware: GPL vs OSL-3.0 vs MIT licenses, revenue caps, hosting estimates and paid extension costs.',
  },
  {
    id: 'headless',
    label: '电商后端',
    labelEn: 'Headless commerce',
    title: '能拿来用的开源电商后端',
    titleEn: 'Open-source headless commerce backends',
    description: '给开发团队的电商后端，店面自己做。',
    descriptionEn: 'Primary-source audit of Medusa (MIT TypeScript) and Saleor (BSD-3-Clause Python/GraphQL): multi-service deployment overhead and Cloud pricing.',
  },
  {
    id: 'pos',
    label: '收银',
    labelEn: 'Point of sale',
    title: '能拿来用的开源收银系统',
    titleEn: 'Open-source POS software for retail shops',
    description: '网页版收银，带库存和报表。',
    descriptionEn: 'Self-hosted retail POS audit covering Open Source Point of Sale (OSPOS): MIT footer attribution rules, 512 MB RAM floor and hardware limits.',
  },
  {
    id: 'ordering',
    label: '点餐订座',
    labelEn: 'Ordering & reservations',
    title: '能拿来用的开源点餐订座系统',
    titleEn: 'Open-source restaurant ordering systems',
    description: '餐厅自己的在线点餐和订座网站。',
    descriptionEn: 'Commission-free self-hosted online ordering and table reservation review for restaurants, including TastyIgniter MIT terms and paid add-ons.',
  },
  {
    id: 'live-chat',
    label: '在线客服',
    labelEn: 'Live chat',
    title: '能拿来用的开源在线客服',
    titleEn: 'Open-source live chat and shared inboxes',
    description: '网站聊天、邮件和社交消息收进一个收件箱。',
    descriptionEn: 'Primary-source audit of open-source live chat and omnichannel support inboxes: Chatwoot MIT core vs $19-$99/agent enterprise paywalls and RAM.',
  },
  {
    id: 'help-desk',
    label: '工单',
    labelEn: 'Help desk',
    title: '能拿来用的开源工单系统',
    titleEn: 'Open-source help desk and ticketing tools',
    description: '各个渠道进来的问题都变成工单处理。',
    descriptionEn: 'Self-hosted help desk and email ticketing evaluation covering Zammad AGPL-3.0, zero per-agent seat walls and mandatory Elasticsearch 10 GB RAM.',
  },
  {
    id: 'erp',
    label: 'ERP',
    labelEn: 'ERP',
    title: '能拿来用的开源 ERP',
    titleEn: 'Open-source ERP software for small teams',
    description: '销售、采购、库存和生产放在一套系统里。',
    descriptionEn: 'Primary-source Odoo Community vs Enterprise ERP breakdown: LGPL-3.0 scope, missing accounting and warehouse modules, and $31-$61/user costs.',
  },
  {
    id: 'crm',
    label: '客户管理（CRM）',
    labelEn: 'CRM',
    title: '能拿来用的开源客户管理（CRM）',
    titleEn: 'Open-source CRM software audited',
    description: '客户线索、商机跟进和销售流程放在一套系统里。',
    descriptionEn: 'Primary-source open-source CRM evaluation covering Twenty CRM: AGPL-3.0 terms, 2 GB RAM Docker stack, $19/user row-level SSO and Cloud plans.',
  },
  {
    id: 'invoicing',
    label: '开票与收款',
    labelEn: 'Invoicing & billing',
    title: '能拿来用的开源开票与收款系统',
    titleEn: 'Open-source invoicing and billing software',
    description: '给客户发报价单和账单、在线收款、管周期扣款。',
    descriptionEn: 'Self-hosted invoicing and recurring billing review covering Invoice Ninja ELv2 restrictions, $40/year white-label fee and hosted pricing tiers.',
  },
  {
    id: 'automation',
    label: '工作流自动化',
    labelEn: 'Workflow automation',
    title: '能拿来用的开源工作流自动化',
    titleEn: 'Open-source workflow automation tools',
    description: '把不同系统的接口、定时任务和 AI 节点串成自动流程。',
    descriptionEn: 'Compare n8n, Activepieces and Windmill: Sustainable Use vs MIT vs AGPL-3.0 licenses, self-hosted RAM floors, SSO paywalls and Cloud TCO math.',
  },
  {
    id: 'scheduling',
    label: '预约排期',
    labelEn: 'Scheduling',
    title: '能拿来用的开源预约与日程排期',
    titleEn: 'Open-source scheduling software audited',
    description: '预约链接、多人轮询排班和日程同步放在一套系统里。',
    descriptionEn: 'Primary-source scheduling audit covering Cal.com Cloud ($0 solo / $12 Teams) vs the personal-use cal.diy MIT repo and Calendly seat crossover.',
  },
  {
    id: 'internal-tools',
    label: '内部工具与后台',
    labelEn: 'Internal tools',
    title: '能拿来用的开源内部工具与管理后台',
    titleEn: 'Open-source internal tool builders',
    description: '连接数据库和业务接口，快速搭出公司内部运营后台与审批面板。',
    descriptionEn: 'Low-code internal admin panels over SQL and REST APIs: Appsmith Apache-2.0 CE, 8 GB RAM Docker floor, $15/user Business and $2,500/mo SAML SSO.',
  },
  {
    id: 'data-room',
    label: '文档追踪与资料室',
    labelEn: 'Document sharing & data rooms',
    title: '能拿来用的开源文档追踪与资料室',
    titleEn: 'Open-source document sharing and data rooms',
    description: '带逐页阅读统计、自定义域名和权限控制的商业计划书与尽调资料室。',
    descriptionEn: 'Primary-source DocSend alternative audit: Papermark AGPLv3 + ee/ rules, Postgres/S3/Tinybird self-host stack and €24-€99/mo Cloud tiers.',
  },
  {
    id: 'avatars',
    label: '实时数字人',
    labelEn: 'AI avatars',
    title: '能拿来用的开源实时数字人',
    titleEn: 'Open-source real-time AI avatar pipelines',
    description: '能对口型说话、实时对话的数字人。',
    descriptionEn: 'Compare LiveTalking and OpenAvatarChat: Apache-2.0 repository terms, third-party model license risks, watermark obligations and GPU VRAM minimums.',
  },
  {
    id: 'feature-flags',
    label: '特性开关与灰度',
    labelEn: 'Feature flags',
    title: '能拿来用的开源特性开关与灰度发布',
    titleEn: 'Open-source feature flag tools audited',
    description: '功能开关、环境隔离、百分比灰度与远程配置放在一套系统里。',
    descriptionEn: 'Primary-source feature flag audit covering Flagsmith: BSD-3-Clause core vs closed Enterprise SAML/RBAC images, Docker stack and Cloud pricing.',
  },
  {
    id: 'monitoring',
    label: '拨测监控与状态页',
    labelEn: 'Uptime monitoring',
    title: '能拿来用的开源拨测监控与状态页',
    titleEn: 'Open-source uptime monitoring & status pages',
    description: 'HTTP/TCP 拨测、证书到期提醒、多渠道告警与公开状态页。',
    descriptionEn: 'Self-hosted uptime monitoring and status page audit covering Uptime Kuma: MIT license, SQLite/NFS caveats, single-node limits and paging TCO.',
  },
  {
    id: 'database-tables',
    label: '多维表与在线数据库',
    labelEn: 'Spreadsheet databases',
    title: '能拿来用的开源多维表格与在线数据库',
    titleEn: 'Open-source Airtable alternatives & spreadsheet databases',
    description: '像电子表格一样建表、切看板和日历，支持多人协作、表单收集与接口读写。',
    descriptionEn: 'Primary-source audits of NocoDB and Baserow: Sustainable Use vs MIT + ee/ licensing, Docker stacks, free view/workflow limits and per-seat TCO.',
  },
  {
    id: 'baas',
    label: '后端即服务（BaaS）',
    labelEn: 'Backend as a service',
    title: '能拿来用的开源后端即服务（BaaS）',
    titleEn: 'Open-source BaaS & Firebase alternatives audited',
    description: '在 PostgreSQL 之上提供现成的用户鉴权、自动 REST/实时订阅接口与对象存储。',
    descriptionEn: 'Primary-source Supabase self-hosting audit: Apache-2.0 terms, 11-service Docker Compose stack, 4 GB RAM floor, single-project Studio limit and Cloud add-ons.',
  },
];

// 行业，按这里的顺序显示。行业页列出这个行业里出现的项目，按用途分开筛。
// 作者 2026-10-13 定过：医疗诊所去掉；数字人不挂到教育和电商零售下面；Open Source Point of Sale 不挂到电商零售下面。
export const OSS_INDUSTRIES: IndustryCopy[] = [
  {
    id: 'education',
    label: '教育',
    labelEn: 'Education',
    title: '教育行业能拿来用的开源项目',
    titleEn: 'Open-source software for schools and training',
    description: '网校、考试、直播课和编程教学。',
    descriptionEn: 'Primary-source audits of Moodle, Canvas LMS, Kolibri, BigBlueButton, LiveKit and JupyterHub: licenses, RAM sizing and hosting costs for schools.',
  },
  {
    id: 'ecommerce',
    label: '电商零售',
    labelEn: 'E-commerce & retail',
    title: '电商零售能拿来用的开源项目',
    titleEn: 'Open-source software for online stores',
    description: '自建网店、电商后端和直播带货。',
    descriptionEn: 'Compare WooCommerce, PrestaShop, Bagisto, Shopware, Medusa and Saleor across commercial licenses, server sizing and extension costs.',
  },
  {
    id: 'restaurant',
    label: '餐饮门店',
    labelEn: 'Restaurants & shops',
    title: '餐饮门店能拿来用的开源项目',
    titleEn: 'Open-source software for restaurants and shops',
    description: '收银、点餐和订座。',
    descriptionEn: 'Self-hosted POS and commission-free online ordering reviews for restaurants and shops, covering Open Source Point of Sale and TastyIgniter.',
  },
  {
    id: 'manufacturing',
    label: '制造与仓储',
    labelEn: 'Manufacturing & warehousing',
    title: '制造与仓储能拿来用的开源项目',
    titleEn: 'Open-source ERP for factories and warehouses',
    description: 'ERP：销售、采购、库存和生产放在一套系统里。',
    descriptionEn: 'Primary-source manufacturing and warehouse ERP evaluation covering Odoo Community (LGPL-3.0 MRP/inventory) vs Enterprise module pricing.',
  },
];

const CHECKED_AT = '2026-10-09';
const GH = 'https://github.com/';

const src = (label: string, labelEn: string, url: string): OssSource => ({ label, labelEn, url });
const license = (url: string) => src('许可证', 'License', url);
const readme = (repo: string) => src('README', 'README', `${GH}${repo}#readme`);

// AGPL-3.0 且项目没有附加条款时的通用说法
function agpl(licenseUrl: string): OssFact {
  return {
    verdict: 'caution',
    label: '有条件',
    labelEn: 'With conditions',
    detail: 'AGPL-3.0。不改代码直接部署使用没有额外义务；改了代码又让学员通过网络使用，就要向这些用户提供改动后的源码。',
    detailEn: 'AGPL-3.0. Running it unmodified adds no obligations. If you change the code and let learners use it over a network, you must offer those users your modified source.',
    sources: [license(licenseUrl)],
  };
}

// 按最近一次推送距离核对日的天数给结论：90 天内算在更新，一年内算放缓，更久算停滞
function alive(lastPush: string, repo: string, archived = false, checkedAt = CHECKED_AT): OssFact {
  // 推送日期晚于核对日时按 0 天算，避免出现负天数
  const days = Math.max(0, Math.round((Date.parse(checkedAt) - Date.parse(lastPush)) / 86400000));
  const verdict = archived || days > 365 ? 'bad' : days <= 90 ? 'good' : 'caution';
  return {
    verdict,
    label: archived ? '已归档' : days <= 90 ? '在更新' : days <= 365 ? '更新放缓' : '基本停更',
    labelEn: archived ? 'Archived' : days <= 90 ? 'Active' : days <= 365 ? 'Slowing down' : 'Mostly stalled',
    detail: `最近一次推送是 ${lastPush}，${archived ? '仓库已经归档，不再维护' : '仓库没有归档'}。`,
    detailEn: `Last push on ${lastPush}. ${archived ? 'The repository is archived and no longer maintained.' : 'The repository is not archived.'}`,
    sources: [src('提交记录', 'Commits', `${GH}${repo}/commits`)],
  };
}


// 候选名单和推送日期来自 2026-10-09 调 GitHub 公开接口的结果。
// 其余各项的依据是仓库里的许可证和 README、各项目的官方文档，没有亲自部署。标“待核对”的是没读到出处的。
// 教育行业原来有 14 条，作者 2026-10-09 确认上线。之后他去掉了 6 条：EduSoho、青岛大学 OnlineJudge（10-11），
// PlayEdu、MeEdu、学之思、Hydro（10-12，质量不够、不够国际化）。这 6 条 2026-10-13 按他的要求从文件里彻底删除，不要再加回来。
// 英文是照中文译的。新加的条目先写 confirmed: false，确认后再改。
const ALL_PROJECTS: OssProject[] = [
  // ---------- 在线课程 ----------
  {
    id: 'moodle',
    logo: '/oss/logos/moodle.png',
    name: 'Moodle',
    use: 'lms',
    industries: [{ id: 'education' }],
    what: '老牌的开源学习平台，课程、作业、测验、成绩都有。',
    whatEn: 'The long-established open-source learning platform: courses, assignments, quizzes and grades.',
    repoUrl: `${GH}moodle/moodle`,
    homepage: 'https://moodle.org/',
    facts: {
      commercial: {
        verdict: 'good',
        label: '可以商用',
        labelEn: 'Yes',
        detail: 'GPL-3.0。自己部署来开课、收学费没有限制；把改过的版本分发给别人时，要同样以 GPL 开源。',
        detailEn: 'GPL-3.0. You can host it and charge for courses without restriction. If you distribute a modified version, it must stay under the GPL.',
        sources: [license(`${GH}moodle/moodle/blob/main/COPYING.txt`)],
      },
      alive: alive('2026-10-03', 'moodle/moodle'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '要自己准备 Web 服务器、PHP 和数据库（PostgreSQL、MySQL 或 MariaDB），官方安装文档分八步。PHP 的具体版本要看对应版本的发布说明。',
        detailEn: 'You set up the web server, PHP and a database (PostgreSQL, MySQL or MariaDB) yourself. The official guide has eight steps. The exact PHP version is in the release notes for each version.',
        sources: [src('安装文档', 'Install guide', 'https://docs.moodle.org/en/Installing_Moodle')],
      },
      cost: {
        verdict: 'good',
        label: '低',
        labelEn: 'Low',
        detail: '软件免费。官方给的最低配置是 1GHz 处理器、512MB 内存，建议双核、1GB 以上；磁盘按 5GB 起算，另加课程内容。不想自己部署，可以用官方托管的 MoodleCloud：按年付，50 人约 170 美元，200 人约 500 美元（从这一档起能用 Stripe 卖课），750 人约 2,110 美元；实际按澳元结算，不能装插件。',
        detailEn: 'The software is free. The stated minimum is a 1 GHz CPU and 512 MB of RAM; dual core and 1 GB or more is recommended. Plan for 5 GB of disk plus your course content. Moodle’s own hosting, MoodleCloud, is billed yearly: about $170 for 50 users, $500 for 200 (the first plan that can sell courses via Stripe), up to $2,110 for 750. It is charged in AUD, and you cannot install plugins.',
        sources: [
          src('安装文档', 'Install guide', 'https://docs.moodle.org/en/Installing_Moodle'),
          src('MoodleCloud 价格页', 'MoodleCloud pricing', 'https://www.moodlecloud.com/standard-plans/'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '名字不能随便用',
        labelEn: 'The name is a trademark',
        detail: '“Moodle”是注册商标。没有官方书面许可，不能用这个名字对外卖托管、培训、技术支持、定制这类服务，通常只有官方合作伙伴有这个许可。自己机构内部说“我们用的是 Moodle”不受限制。',
        detailEn: '"Moodle" is a registered trademark. Without written permission you cannot use the name to sell hosting, training, support or customization; that permission usually goes to official partners only. Saying your own organization runs Moodle is fine.',
        sources: [src('商标政策', 'Trademark policy', 'https://moodle.com/trademarks/')],
      },
    },
    checkedAt: CHECKED_AT,
    confirmed: true,
  },
  {
    id: 'canvas-lms',
    logo: '/oss/logos/canvas-lms.jpg',
    name: 'Canvas LMS',
    use: 'lms',
    industries: [{ id: 'education' }],
    what: 'Instructure 公司开源的学习管理系统，海外高校用得多。',
    whatEn: 'The learning management system open-sourced by Instructure, widely used by universities.',
    repoUrl: `${GH}instructure/canvas-lms`,
    homepage: `${GH}instructure/canvas-lms/wiki`,
    facts: {
      commercial: agpl(`${GH}instructure/canvas-lms/blob/master/LICENSE`),
      alive: {
        verdict: 'caution',
        label: '主分支放缓，但仓库仍有推送',
        labelEn: 'Master slowed; repo still receives pushes',
        short: '主分支放缓',
        shortEn: 'Master slowed',
        detail: '默认主分支（master）自 2026-04-30 后未见常规公开提交，仓库近期推送活动截至 2026-11-10（GitHub pushed_at，可能包含非默认分支或自动化/发布标签活动）。部署前请核对稳定发布分支状态。',
        detailEn: 'The default master branch has had no new public commits since 2026-04-30, while GitHub repo metadata still shows push activity through 2026-11-10 (pushed_at across non-default branches, releases or maintenance refs). Verify the active release branch before deploying.',
        sources: [
          src('master 提交记录', 'master commits', `${GH}instructure/canvas-lms/commits/master/`),
          src('仓库推送元数据', 'GitHub Repo API', 'https://api.github.com/repos/instructure/canvas-lms'),
        ],
      },
      deploy: {
        verdict: 'bad',
        label: '门槛高',
        labelEn: 'Hard',
        detail: '官方的生产环境安装指南有十九节，要自己装 Ruby 3.4.1 以上、Node 20、PostgreSQL 14 以上、Redis 6 以上，再配 Apache 和 Passenger。指南是按 Ubuntu 22.04 写的。',
        detailEn: 'The official production guide has nineteen sections. You install Ruby 3.4.1 or later, Node 20, PostgreSQL 14 or later and Redis 6 or later, then configure Apache and Passenger. The guide is written for Ubuntu 22.04.',
        sources: [src('生产环境安装指南', 'Production Start guide', `${GH}instructure/canvas-lms/wiki/Production-Start`)],
      },
      cost: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '软件免费。官方建议单机部署至少 8GB 内存。',
        detailEn: 'The software is free. The guide recommends at least 8 GB of RAM when everything runs on one server.',
        sources: [src('生产环境安装指南', 'Production Start guide', `${GH}instructure/canvas-lms/wiki/Production-Start`)],
      },
      caveats: {
        verdict: 'caution',
        label: '还要另起一个编辑器服务',
        labelEn: 'A separate editor service is required',
        detail: '富文本编辑器是一个要单独部署的服务，安装指南里写明生产分支需要它。公开默认 master 主分支自 2026-04-30 后未见新常规提交，而仓库整体推送元数据截至 2026-11-10 仍有更新，使用前请确认稳定的目标发布分支。',
        detailEn: 'The rich content editor is a separate service you deploy yourself, and the guide says the production branch requires it. The public default master branch has seen no new regular commits since 2026-04-30, while repo-wide push metadata shows activity through 2026-11-10; verify the release branch before deploying.',
        sources: [src('生产环境安装指南', 'Production Start guide', `${GH}instructure/canvas-lms/wiki/Production-Start`)],
      },
    },
    checkedAt: '2026-11-17',
    confirmed: true,
  },
  {
    id: 'kolibri',
    logo: '/oss/logos/kolibri.png',
    name: 'Kolibri',
    use: 'lms',
    industries: [{ id: 'education' }],
    what: '为没有稳定网络的地方做的离线学习平台。',
    whatEn: 'An offline-first learning platform for places without reliable internet.',
    repoUrl: `${GH}learningequality/kolibri`,
    homepage: 'https://learningequality.org/kolibri/',
    facts: {
      commercial: {
        verdict: 'good',
        label: '可以商用',
        labelEn: 'Yes',
        detail: 'MIT。可以商用、修改、闭源，保留版权声明即可。',
        detailEn: 'MIT. Commercial use, modification and closed-source use are all allowed; keep the copyright notice.',
        sources: [license(`${GH}learningequality/kolibri/blob/develop/LICENSE`)],
      },
      alive: alive('2026-10-07', 'learningequality/kolibri'),
      deploy: {
        verdict: 'good',
        label: '容易',
        labelEn: 'Easy',
        detail: '官方有 Windows、Debian/Ubuntu、树莓派、macOS、安卓的安装包，也可以用 Python 的 pip 装。',
        detailEn: 'There are official installers for Windows, Debian/Ubuntu, Raspberry Pi, macOS and Android, and it can also be installed with pip.',
        sources: [src('安装文档', 'Install guide', 'https://kolibri.readthedocs.io/en/latest/install/index.html')],
      },
      cost: {
        verdict: 'good',
        label: '低',
        labelEn: 'Low',
        detail: '软件免费。做服务器的那台机器，官方建议 Linux 下 1GB 内存、Windows 下 2GB 以上，1GHz 处理器。',
        detailEn: 'The software is free. For the machine acting as server, the docs recommend 1 GB of RAM on Linux or 2 GB or more on Windows, and a 1 GHz CPU.',
        sources: [src('硬件要求', 'Hardware requirements', 'https://kolibri.readthedocs.io/en/latest/install/system_requirements.html')],
      },
      caveats: {
        verdict: 'caution',
        label: '是给离线教室用的',
        labelEn: 'Built for offline classrooms',
        detail: '它解决的是没有稳定网络时怎么上课，不是对外卖课的网校。硬盘要多大，取决于导入多少课程内容。',
        detailEn: 'It solves teaching without reliable internet; it is not a storefront for selling courses. Disk space depends on how much content you import.',
        sources: [readme('learningequality/kolibri'), src('硬件要求', 'Hardware requirements', 'https://kolibri.readthedocs.io/en/latest/install/system_requirements.html')],
      },
    },
    checkedAt: CHECKED_AT,
    confirmed: true,
  },

  // ---------- 直播课堂 ----------
  {
    id: 'bigbluebutton',
    logo: '/oss/logos/bigbluebutton.png',
    name: 'BigBlueButton',
    use: 'live-video',
    industries: [{ id: 'education' }],
    what: '为上课设计的网页会议系统，有白板、分组讨论和录制。',
    whatEn: 'A web conferencing system designed for classes, with a whiteboard, breakout rooms and recording.',
    repoUrl: `${GH}bigbluebutton/bigbluebutton`,
    homepage: 'https://bigbluebutton.org',
    facts: {
      commercial: {
        verdict: 'good',
        label: '可以商用',
        labelEn: 'Yes',
        detail: 'LGPL-3.0。自己部署来上课、收费没有限制；改了它本身的代码再分发时，改动部分要开源。',
        detailEn: 'LGPL-3.0. You can host it for paid classes without restriction. If you modify its own code and distribute it, those changes must be open.',
        sources: [license(`${GH}bigbluebutton/bigbluebutton/blob/v3.0.x-develop/LICENSE`)],
      },
      alive: alive('2026-10-08', 'bigbluebutton/bigbluebutton'),
      deploy: {
        verdict: 'bad',
        label: '门槛高',
        labelEn: 'Hard',
        detail: '要一台干净的 Ubuntu 22.04 专用服务器，不能和别的网站共用 80、443 端口；要有域名和有效的 SSL 证书，否则浏览器不给摄像头和麦克风权限；还要放开 UDP 16384 到 32768。官方用 bbb-install.sh 脚本安装。',
        detailEn: 'It needs a clean, dedicated Ubuntu 22.04 server that does not share ports 80 and 443 with another site, a domain with a valid SSL certificate (browsers will not grant camera and microphone access without one), and UDP ports 16384 to 32768 open. Installation is through the official bbb-install.sh script.',
        sources: [src('安装文档（3.0）', 'Install guide (3.0)', 'https://docs.bigbluebutton.org/3.0/administration/install/')],
      },
      cost: {
        verdict: 'bad',
        label: '高',
        labelEn: 'High',
        detail: '软件免费，钱花在服务器上。官方的生产环境最低要求是 8 核、16GB 内存、250Mbps 上下行对等带宽；要录课的话磁盘 500GB，不录是 50GB。',
        detailEn: 'The software is free; the server is the cost. The stated production minimum is 8 cores, 16 GB RAM and 250 Mbps symmetrical bandwidth, with 500 GB of disk if you record sessions or 50 GB if you do not.',
        sources: [src('安装文档（3.0）', 'Install guide (3.0)', 'https://docs.bigbluebutton.org/3.0/administration/install/')],
      },
      caveats: {
        verdict: 'caution',
        label: '带宽是大头',
        labelEn: 'Bandwidth is the big item',
        detail: '250Mbps 对等带宽在国内云上的价格还没有核对，下结论之前要先问一下云厂商的报价。官方文档还要求服务器同时有 IPv4 和 IPv6 地址。',
        detailEn: 'What 250 Mbps of symmetrical bandwidth costs on a Chinese cloud has not been checked here; get a quote before deciding. The docs also ask for both an IPv4 and an IPv6 address.',
        sources: [src('安装文档（3.0）', 'Install guide (3.0)', 'https://docs.bigbluebutton.org/3.0/administration/install/')],
      },
    },
    checkedAt: CHECKED_AT,
    confirmed: true,
  },

  // ---------- 编程教学 ----------
  {
    id: 'jupyterhub',
    logo: '/oss/logos/jupyterhub.png',
    name: 'JupyterHub',
    use: 'coding',
    industries: [{ id: 'education' }],
    what: '开源的多人共用 Jupyter 笔记本服务器：不用每个学生在本机装环境，一台 Linux 服务器就能让全班各自在浏览器里用上独立的 Notebook 环境（负责登录认证、转发和按人启动环境）。',
    whatEn: 'An open-source multi-user server for Jupyter notebooks: instead of having each student install Python locally, one Linux server gives every user an isolated notebook environment in the browser (handling login, routing and spawning per-user environments).',
    repoUrl: `${GH}jupyterhub/jupyterhub`,
    homepage: 'https://jupyterhub.readthedocs.io',
    facts: {
      commercial: {
        verdict: 'good',
        label: '可以商用',
        labelEn: 'Yes',
        detail: 'BSD-3-Clause。可以商用、修改、闭源，保留版权声明即可。',
        detailEn: 'BSD-3-Clause. Commercial use, modification and closed-source use are all allowed; keep the copyright notice.',
        sources: [license(`${GH}jupyterhub/jupyterhub/blob/main/LICENSE`)],
      },
      alive: alive('2026-10-08', 'jupyterhub/jupyterhub'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '要一台 Linux 服务器、Python 3.10 以上、Node.js，还要域名和 TLS 证书。官方的 Docker 镜像只有 Hub 本身，不带配置，登录方式和怎么给每个学生起环境要自己配。',
        detailEn: 'It needs a Linux server, Python 3.10 or later, Node.js, a domain and a TLS certificate. The official Docker image contains only the Hub with no configuration; you set up login and how each student’s environment is started.',
        sources: [readme('jupyterhub/jupyterhub')],
      },
      cost: {
        verdict: 'caution',
        label: '看同时上课的人数',
        labelEn: 'Depends on concurrent users',
        short: '看人数',
        shortEn: 'Per user',
        detail: '软件免费。官方的小型发行版给了估算公式：内存 = 同时在线人数 × 每人内存上限 + 128MB，同时在线人数建议先按班级人数的 40% 到 60% 算；服务器至少 1GB 内存才能装上。',
        detailEn: 'The software is free. The small official distribution gives a formula: memory = concurrent users × memory limit per user + 128 MB, starting from 40% to 60% of class size as concurrent users. The server needs at least 1 GB of RAM to install.',
        sources: [src('资源估算', 'Resource estimation', 'https://tljh.jupyter.org/en/latest/howto/admin/resource-estimation.html')],
      },
      caveats: {
        verdict: 'caution',
        label: '默认用系统账号登录',
        labelEn: 'Logs in with system accounts by default',
        detail: '默认的登录方式是服务器上的系统账号，要让多个人登录，默认得用 root 权限运行，换成别的方式需要更多配置。',
        detailEn: 'By default users log in with system accounts on the server, and allowing several users means running it with root privileges. Anything else takes more configuration.',
        sources: [readme('jupyterhub/jupyterhub')],
      },
    },
    checkedAt: CHECKED_AT,
    confirmed: true,
  },

  // ---------- 教育以外的分类 ----------

  // 电商零售
  // 作者 2026-10-13 看过草稿后去掉了 CRMEB 和 mall（还有 AI 分类里的 Fay），三条候选已从这里删除，不要再加回来。
  // 同一天他定了一条标准：知名度不高的不放。看过星标和安装量的数据后，电商零售留 6 个：
  // WooCommerce、PrestaShop、Bagisto、Medusa、Saleor、Shopware。Vendure 和 Sylius 评估过但按这条标准删除了，不要再加回来；
  // 收银系统 Open Source Point of Sale 不再同时出现在电商零售下面，只留在餐饮门店。
  // 下面五条是 2026-10-13 评估的：许可证、README、官方文档和价格页都是当天读的，没有亲自部署。
  // 价格是当天页面上的数字，会变。全部 confirmed: false，等作者逐条确认。
  {
    id: 'woocommerce',
    name: 'WooCommerce',
    logo: '/oss/logos/woocommerce.png',
    use: 'store',
    industries: [{ id: 'ecommerce' }],
    what: '装在 WordPress 上的网店插件，带商品、订单、支付和后台，其余功能靠扩展加。',
    whatEn: 'A store plugin for WordPress with products, orders, payments and an admin; further features come as extensions.',
    repoUrl: `${GH}woocommerce/woocommerce`,
    homepage: 'https://woocommerce.com',
    facts: {
      commercial: {
        verdict: 'good',
        label: '可以商用',
        labelEn: 'Yes',
        detail: 'GPL。仓库的许可证文件写的是 GPL 第 2 版或更高版本，插件说明里标的是 GPLv3。自己建站卖货没有额外义务；把改过的版本分发给别人时，要同样以 GPL 开源。',
        detailEn: 'GPL. The repository license file says GPL version 2 or later, while the plugin readme lists GPLv3. Running your own store adds no obligations. If you distribute a modified version, it must stay under the GPL.',
        sources: [
          license(`${GH}woocommerce/woocommerce/blob/trunk/license.txt`),
          src('插件说明', 'Plugin readme', `${GH}woocommerce/woocommerce/blob/trunk/plugins/woocommerce/readme.txt`),
        ],
      },
      alive: alive('2026-10-13', 'woocommerce/woocommerce', false, '2026-10-13'),
      deploy: {
        verdict: 'good',
        label: '容易',
        labelEn: 'Easy',
        detail: '先要有一个 WordPress 站，在后台的插件页搜 WooCommerce，点安装、启用，然后跟着设置向导填店铺信息。官方的环境要求是 PHP 8.3 以上、MySQL 8.0 或 MariaDB 10.6 以上、支持 HTTPS、WordPress 内存上限 256MB 以上。WordPress 的版本，环境要求页写的是 6.9 以上，插件说明里写的是 7.0 以上，以插件说明为准。',
        detailEn: 'You need a WordPress site first. In its admin, search for WooCommerce on the plugins page, install and activate it, then follow the setup wizard. The stated requirements are PHP 8.3 or later, MySQL 8.0 or MariaDB 10.6 or later, HTTPS, and a WordPress memory limit of 256 MB or more. The requirements page says WordPress 6.9 or later while the plugin readme says 7.0 or later; go by the plugin readme.',
        sources: [
          src('安装文档', 'Install guide', 'https://woocommerce.com/document/installing-uninstalling-woocommerce/'),
          src('环境要求', 'Server requirements', 'https://woocommerce.com/document/server-requirements/'),
          src('插件说明', 'Plugin readme', `${GH}woocommerce/woocommerce/blob/trunk/plugins/woocommerce/readme.txt`),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '核心免费，主机和扩展另算',
        labelEn: 'Free core; hosting and extensions are extra',
        short: '扩展另买',
        shortEn: 'Paid add-ons',
        detail: '插件免费，没有平台月费，也不按成交额抽成。官方价格页自己估的数：多数店铺的主机费每月 25 到 350 美元，扩展每个每年 29 到 299 美元。2026 年 10 月官方市场的标价：按周期扣款的 Subscriptions 每年 279 美元，预约用的 Bookings 每年 249 美元。刷卡手续费由你选的支付服务商另收。',
        detailEn: 'The plugin is free, with no platform fee and no revenue share. Woo’s own pricing page estimates hosting at $25 to $350 a month for most stores and extensions at $29 to $299 a year each. Marketplace prices in October 2026: Subscriptions for recurring billing $279 a year, Bookings $249 a year. Card processing fees are charged by whichever payment provider you choose.',
        sources: [
          src('价格', 'Pricing', 'https://woocommerce.com/pricing/'),
          src('Subscriptions 扩展', 'Subscriptions extension', 'https://woocommerce.com/products/woocommerce-subscriptions/'),
          src('Bookings 扩展', 'Bookings extension', 'https://woocommerce.com/products/woocommerce-bookings/'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '它是 WordPress 的插件，不能单独运行',
        labelEn: 'It is a WordPress plugin, not a standalone system',
        detail: '用它就要一并维护 WordPress、主题和装上的各个插件。按周期扣款、预约这类功能不在免费的核心里，要到官方市场按年买扩展。README 写明 GitHub 仓库不受理使用上的问题：买了扩展的走官网的付费支持，其余到 WordPress.org 的社区论坛去问。',
        detailEn: 'Running it means maintaining WordPress, your theme and every plugin you add. Features such as recurring billing and bookings are not in the free core; you buy them as yearly extensions from the official marketplace. The README says the GitHub repository does not handle support requests: extension customers use the paid support portal, everyone else the community forum on WordPress.org.',
        sources: [readme('woocommerce/woocommerce'), src('价格', 'Pricing', 'https://woocommerce.com/pricing/')],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },
  {
    id: 'prestashop',
    name: 'PrestaShop',
    logo: '/oss/logos/prestashop.jpg',
    use: 'store',
    industries: [{ id: 'ecommerce' }],
    what: '老牌的开源网店系统，带现成的店面和后台，功能靠模块和主题扩展。',
    whatEn: 'A long-established open-source online store with a ready storefront and back office, extended through modules and themes.',
    repoUrl: `${GH}PrestaShop/PrestaShop`,
    homepage: 'https://www.prestashop-project.org/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: '有条件',
        labelEn: 'With conditions',
        detail: '核心是 OSL-3.0，自带的模块和默认主题是 AFL-3.0。不改代码直接开店没有额外义务。OSL 第 5 条把“做成网络应用给别人用”也算作分发：改了核心又拿来对外开店，改过的版本要同样以 OSL-3.0 授权。许可证不包含商标的使用权，不能拿 PrestaShop 的名字给自己改出来的产品做宣传。',
        detailEn: 'The core is OSL-3.0; the bundled modules and default theme are AFL-3.0. Running a store on unmodified code adds no obligations. Section 5 of the OSL treats making the software available as a network application as distribution, so if you modify the core and run a public store on it, your modified version must be licensed under OSL-3.0 as well. The license grants no trademark rights: you cannot use the PrestaShop name to promote a product derived from it.',
        sources: [
          license(`${GH}PrestaShop/PrestaShop/blob/develop/docs/licenses/LICENSE.txt`),
          src('项目的许可说明', 'Project license guideline', 'https://www.prestashop-project.org/maintainers-guide/general-guidelines/license/'),
        ],
      },
      alive: alive('2026-10-12', 'PrestaShop/PrestaShop', false, '2026-10-13'),
      deploy: {
        verdict: 'good',
        label: '容易',
        labelEn: 'Easy',
        detail: '从官方发布页下载压缩包传到服务器，建一个数据库，浏览器里跟着安装程序走；8 版的用户文档说，文件传完后多数情况五分钟左右就能开始配置。README 写明 GitHub 仓库里的源码只用于开发和预览，正式开店要用发布页的版本。环境是 Apache 2.4 或 Nginx、PHP 8.1 以上、MySQL 5.7 或 MariaDB 10.2 以上；官方说 Windows 也许能跑，但不在支持范围内。',
        detailEn: 'Download the zip from the official releases page, upload it, create a database and follow the installer in your browser; the version 8 user guide says most people can start configuring about five minutes after the upload. The README states that the source in the GitHub repository is for development and preview only, and a production shop should use the release package. It needs Apache 2.4 or Nginx, PHP 8.1 or later, and MySQL 5.7 or MariaDB 10.2 or later. Windows “might work” but is not actively supported.',
        sources: [
          src('系统要求', 'System requirements', 'https://devdocs.prestashop-project.org/9/basics/installation/system-requirements/'),
          src('安装指南（8 版用户文档）', 'Install guide (version 8 user docs)', 'https://docs.prestashop-project.org/v.8-documentation/getting-started/installing-prestashop'),
          readme('PrestaShop/PrestaShop'),
        ],
      },
      cost: {
        verdict: 'good',
        label: '低',
        labelEn: 'Low',
        detail: '软件免费。服务器要多大的内存，官方只说越多越好，没给具体数字，建议把每个脚本的内存上限设到 512M 以上。不想自己装，PrestaShop 公司有托管版：按年付每月 24 欧元，按月付每月 29 欧元，都不含税。页面写明托管版基于 PrestaShop 8，开源版已经出到 9。',
        detailEn: 'The software is free. On server RAM the docs only say “the more the merrier” and give no figure; they recommend a per-script memory limit of at least 512M. If you would rather not self-host, PrestaShop SA sells a hosted plan: €24 a month billed annually or €29 month to month, both excluding VAT. The page says the hosted plan is based on PrestaShop 8, while the open-source release is already at 9.',
        sources: [
          src('系统要求', 'System requirements', 'https://devdocs.prestashop-project.org/9/basics/installation/system-requirements/'),
          src('官方套餐', 'Official plans', 'https://prestashop.com/prestashop-offers/'),
          src('托管版', 'Hosted plan', 'https://prestashop.com/prestashop-offers/hosted/'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '跨大版本升级等于重新建店',
        labelEn: 'A major-version upgrade means rebuilding the store',
        detail: '同一个大版本内（比如 9.0 到 9.1）用官方的更新模块升级，主题和模块照常能用。跨大版本，官方建议的做法是迁移：新装一个店，把商品、客户、订单这些数据搬过去，员工账号和权限要手工重建，模块一律先当作不兼容，逐个核对后再重装、重新配置。',
        detailEn: 'Within one major version (9.0 to 9.1, say) you update with the official Update Assistant module, and your theme and modules keep working. Across major versions the recommended route is migration: install a new store, move products, customers and orders over, recreate employee accounts and permissions by hand, and treat every module as incompatible until checked, then reinstall and reconfigure it.',
        sources: [src('更新与迁移', 'Updating and migrating', 'https://devdocs.prestashop-project.org/9/basics/keeping-up-to-date/')],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },
  {
    id: 'bagisto',
    name: 'Bagisto',
    logo: '/oss/logos/bagisto.png',
    use: 'store',
    industries: [{ id: 'ecommerce' }],
    what: '基于 Laravel 的开源网店系统，带现成的店面和管理后台。',
    whatEn: 'An open-source online store built with Laravel, with a ready storefront and admin panel.',
    repoUrl: `${GH}bagisto/bagisto`,
    homepage: 'https://bagisto.com',
    facts: {
      commercial: {
        verdict: 'good',
        label: '可以商用',
        labelEn: 'Yes',
        detail: 'MIT。可以商用、修改、闭源，保留版权声明即可。',
        detailEn: 'MIT. Commercial use, modification and closed-source use are all allowed; keep the copyright notice.',
        sources: [license(`${GH}bagisto/bagisto/blob/2.5/LICENSE`)],
      },
      alive: alive('2026-10-12', 'bagisto/bagisto', false, '2026-10-13'),
      deploy: {
        verdict: 'good',
        label: '容易',
        labelEn: 'Easy',
        detail: '两条路。一条 Docker 命令起一个装好的店，官方镜像里数据库和初始数据都配好了；或者用 Composer 建项目，再跑一条安装命令，回答店铺地址、数据库、管理员账号几个问题。2.5 版要 PHP 8.4、Composer 2，数据库用 MySQL 8.0、MariaDB 10.11 或 PostgreSQL 16。官网下载页上写的 PHP 8.3 是旧的，以文档和代码为准。',
        detailEn: 'Two routes. A single Docker command starts a fully installed store, with the database and seed data baked into the official image; or create the project with Composer and run one install command that asks for the store URL, database and admin account. Version 2.5 needs PHP 8.4 and Composer 2, with MySQL 8.0, MariaDB 10.11 or PostgreSQL 16. The download page still says PHP 8.3; go by the docs and the code.',
        sources: [
          src('安装文档', 'Install guide', 'https://devdocs.bagisto.com/getting-started/installation.html'),
          src('环境要求', 'System requirements', 'https://devdocs.bagisto.com/getting-started/before-you-start.html'),
          readme('bagisto/bagisto'),
        ],
      },
      cost: {
        verdict: 'good',
        label: '低',
        labelEn: 'Low',
        detail: '软件免费。官网下载页写的配置是 4GB 内存以上；开发文档没有对内存提要求，只给了官方镜像里的 PHP 设置，内存上限是 512M。不想自己装，官方的云托管每月 25 美元起。',
        detailEn: 'The software is free. The download page lists 4 GB of RAM or more; the developer docs set no RAM requirement and only show the PHP settings shipped in the official image, with a 512M memory limit. If you would rather not self-host, the official cloud hosting starts at $25 a month.',
        sources: [
          src('下载页', 'Download page', 'https://bagisto.com/en/download/'),
          src('环境要求', 'System requirements', 'https://devdocs.bagisto.com/getting-started/before-you-start.html'),
          src('云托管', 'Cloud hosting', 'https://bagisto.com/en/cloud-hosting/'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '多商户不在开源仓库里，要另买',
        labelEn: 'Multi-vendor is a paid extension, not in the repository',
        detail: 'README 把它介绍成“电商和多商户平台”，但多商户是开发商 Webkul 另卖的扩展：2026 年 10 月官方商店标价 449 美元，带 3 个月支持，延长支持另加钱。开源仓库的模块目录里没有这一块。README 里列的收银、多租户等也都链到官网的产品页，是不是都要付费，没有逐个核对。',
        detailEn: 'The README introduces it as an “eCommerce and multi-vendor marketplace platform”, but multi-vendor is an extension sold separately by Webkul, the company behind it: $449 in the official store in October 2026, with three months of support and longer support at extra cost. The repository’s package directory does not contain it. The POS, multi-tenant and other items in the README also link to product pages; whether each is paid has not been checked.',
        sources: [
          readme('bagisto/bagisto'),
          src('多商户扩展', 'Multi-vendor extension', 'https://store.webkul.com/laravel-multi-vendor-marketplace.html'),
          src('仓库的模块目录', 'Packages in the repository', `${GH}bagisto/bagisto/tree/2.5/packages/Webkul`),
        ],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },
  {
    id: 'medusa',
    name: 'Medusa',
    logo: '/oss/logos/medusa.jpg',
    use: 'headless',
    industries: [{ id: 'ecommerce' }],
    what: '面向开发者的电商后端和管理后台，用 TypeScript 写，店面自己接或者用官方的 Next.js 模板。',
    whatEn: 'A commerce backend and admin for developers, written in TypeScript; you build the storefront or start from the official Next.js starter.',
    repoUrl: `${GH}medusajs/medusa`,
    homepage: 'https://medusajs.com',
    facts: {
      commercial: {
        verdict: 'good',
        label: '核心可以商用',
        labelEn: 'Yes, for the core',
        detail: 'MIT。可以商用、修改、闭源，保留版权声明即可。例外是仓库里标明的企业版部分（角色权限和单点登录），那些不在 MIT 范围内，见下面的注意事项。',
        detailEn: 'MIT. Commercial use, modification and closed-source use are all allowed; keep the copyright notice. The exception is the Enterprise Edition material identified in the repository (role-based access control and single sign-on), which is not under MIT; see the caveat below.',
        sources: [
          license(`${GH}medusajs/medusa/blob/develop/LICENSE`),
          src('企业版许可', 'Enterprise license', `${GH}medusajs/medusa/blob/develop/ENTERPRISE-LICENSE.md`),
        ],
      },
      alive: alive('2026-10-10', 'medusajs/medusa', false, '2026-10-13'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '用 create-medusa-app 这条命令建项目，过程中可以顺带装官方的 Next.js 店面模板。本机要 Node.js 20.19 或 22.12 以上的长期支持版、Git，和一个在运行的 PostgreSQL。上线时要部署四样：PostgreSQL、Redis、处理请求的服务进程、跑后台任务的进程。',
        detailEn: 'You scaffold a project with the create-medusa-app command, which can also install the official Next.js storefront starter. Locally it needs an LTS Node.js at 20.19 or 22.12 or later, Git and a running PostgreSQL. In production you deploy four things: PostgreSQL, Redis, the application in server mode and the application in worker mode.',
        sources: [
          src('安装文档', 'Install guide', 'https://docs.medusajs.com/learn/installation'),
          src('部署文档', 'Deployment guide', 'https://docs.medusajs.com/learn/deployment/general'),
        ],
      },
      cost: {
        verdict: 'good',
        label: '低',
        labelEn: 'Low',
        detail: '软件免费。官方的部署文档要求主机至少 2GB 内存，另外要有 PostgreSQL 和 Redis。官方托管 Medusa Cloud 分每月 29、99、299 美元起三档，不按成交额抽成。',
        detailEn: 'The software is free. The deployment guide asks for a host with at least 2 GB of RAM, plus PostgreSQL and Redis. The managed Medusa Cloud has plans from $29, $99 and $299 a month, with no fee on sales volume.',
        sources: [
          src('部署文档', 'Deployment guide', 'https://docs.medusajs.com/learn/deployment/general'),
          src('价格', 'Pricing', 'https://medusajs.com/pricing/'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '员工分权限和单点登录要买企业版',
        labelEn: 'Staff roles and single sign-on need the Enterprise license',
        detail: '项目是开放核心的做法：角色权限（RBAC）和单点登录（SSO）的代码虽然在同一个仓库里，但另有一份企业版许可，没有和 Medusa 公司签商业协议就不能用。许可里写明，打开企业功能的开关就等于声明自己持有协议。价格页上这两项只在“企业版”一档，价格面议。另外它是给开发者的引擎，店面要自己接。',
        detailEn: 'The project is open core: the code for role-based access control (RBAC) and single sign-on (SSO) sits in the same repository but under a separate Enterprise license, and cannot be used without a commercial agreement with MedusaJS, Inc. The license states that enabling an Enterprise feature flag is a representation that you hold such an agreement. On the pricing page both appear only in the Enterprise tier, priced on request. It is also a developer’s engine: the storefront is yours to build.',
        sources: [
          src('企业版许可', 'Enterprise license', `${GH}medusajs/medusa/blob/develop/ENTERPRISE-LICENSE.md`),
          readme('medusajs/medusa'),
          src('价格', 'Pricing', 'https://medusajs.com/pricing/'),
        ],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },
  {
    id: 'saleor',
    name: 'Saleor',
    logo: '/oss/logos/saleor.png',
    use: 'headless',
    industries: [{ id: 'ecommerce' }],
    what: '只提供 GraphQL 接口的电商后端，用 Python 写；管理后台和店面是另外两个仓库。',
    whatEn: 'An API-only commerce backend with a GraphQL interface, written in Python; the dashboard and storefront live in two separate repositories.',
    repoUrl: `${GH}saleor/saleor`,
    homepage: 'https://saleor.io',
    facts: {
      commercial: {
        verdict: 'good',
        label: '可以商用',
        labelEn: 'Yes',
        detail: 'BSD-3-Clause。可以商用、修改、闭源，保留版权声明；不能用项目或贡献者的名字给自己的产品背书。README 写明只有一个版本，没有功能上的区分和商业限制。',
        detailEn: 'BSD-3-Clause. Commercial use, modification and closed-source use are all allowed; keep the copyright notice, and do not use the project’s or contributors’ names to endorse your product. The README says there is a single version, with no feature fragmentation or commercial limitations.',
        sources: [license(`${GH}saleor/saleor/blob/main/LICENSE`), readme('saleor/saleor')],
      },
      alive: alive('2026-10-12', 'saleor/saleor', false, '2026-10-13'),
      deploy: {
        verdict: 'bad',
        label: '门槛高',
        labelEn: 'Hard',
        detail: '本机试用：克隆 saleor-platform，用 Docker Compose 起整套，文档要求给 Docker 至少 5GB 内存；这个仓库写明只用于本地开发，不能拿去上线。正式部署官方推荐用 Docker 镜像，要自己搭起接口服务、后台任务进程、定时任务进程、PostgreSQL、Redis 和对象存储，管理后台和店面另外部署。不用 Docker 装到 Linux 上只有社区维护的脚本，官方不保证质量。',
        detailEn: 'To try it locally you clone saleor-platform and start everything with Docker Compose, giving Docker at least 5 GB of memory; that repository is stated to be for local development only, not for production. For production the recommended route is the official Docker image, and you assemble the API service, background workers, a task scheduler, PostgreSQL, Redis and object storage yourself, then deploy the dashboard and storefront separately. Installing on Linux without Docker relies on community-maintained scripts that Saleor does not vouch for.',
        sources: [
          src('Docker 安装', 'Docker Compose setup', 'https://docs.saleor.io/setup/docker-compose'),
          src('架构', 'Architecture', 'https://docs.saleor.io/setup/architecture'),
          src('Docker 镜像', 'Docker images', 'https://docs.saleor.io/setup/docker-images'),
          src('装到 Linux', 'Deploying to Linux', 'https://docs.saleor.io/setup/deploy-linux'),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '自建没给配置，托管每月 1,599 美元起',
        labelEn: 'No sizing for self-hosting; hosted from $1,599 a month',
        short: '看托管',
        shortEn: 'Depends',
        detail: '软件免费。正式环境要多大的服务器，官方文档没有给数字，只有本机跑整套时“给 Docker 至少 5GB 内存”这一条可以参考。官方托管 Saleor Cloud：沙盒免费，但只限非商业用途；商用最低一档每月 1,599 美元，含每月 20 万美元成交额，超出的部分抽 0.8%；再上一档每月 3,999 美元。',
        detailEn: 'The software is free. The docs give no server sizing for production; the only figure is the 5 GB of memory Docker needs to run the full stack locally. On the managed Saleor Cloud, sandboxes are free but for non-commercial use only; the lowest commercial plan is $1,599 a month covering $200,000 in monthly sales, with 0.8% on orders beyond that, and the next plan is $3,999 a month.',
        sources: [
          src('Docker 安装', 'Docker Compose setup', 'https://docs.saleor.io/setup/docker-compose'),
          src('价格', 'Pricing', 'https://saleor.io/pricing'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '官方自己说，小团队用会偏复杂',
        labelEn: 'By its own account, heavier than a small team may want',
        detail: 'README 里有一段“代价是什么”：如果你是一个开发者，服务一家流量不大、不要求全天不停机的小生意，这种拆成多个服务的做法会比 WordPress 那一类方案复杂。它只有接口，加功能靠另外部署的应用和 webhook，不是装插件。另外，自建的实例默认会向官方发送匿名的使用统计（版本、商品等的数量、币种列表），设 SEND_USAGE_TELEMETRY=false 可以关掉。',
        detailEn: 'The README has a section on tradeoffs: if you are a single developer working with a small business without high traffic or a need for round-the-clock availability, this service-oriented approach may feel more complex than the WordPress style. It is API-only, so you extend it with separately deployed apps and webhooks rather than plugins. Self-hosted instances also send anonymous usage telemetry by default (version, counts of products and similar entities, configured currencies); set SEND_USAGE_TELEMETRY=false to turn it off.',
        sources: [readme('saleor/saleor'), src('使用统计', 'Usage telemetry', 'https://docs.saleor.io/setup/usage-telemetry')],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },

  // 下面这条是作者 2026-10-13 点名要查的，当天读了许可证、README、官方文档和价格页，没有亲自部署。
  // 价格是当天页面上的数字，会变。全部 confirmed: false，等作者逐条确认。
  {
    id: 'shopware',
    name: 'Shopware',
    logo: '/oss/logos/shopware.png',
    use: 'store',
    industries: [{ id: 'ecommerce' }],
    what: '德国的开源网店系统，带现成的店面和后台，官方商店里有三千多个扩展。',
    whatEn: 'An open-source online store platform from Germany with a ready storefront and admin, and more than 3,100 extensions in its store.',
    repoUrl: `${GH}shopware/shopware`,
    homepage: 'https://www.shopware.com/en/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: '可以商用，年成交额过 100 万欧元要转付费',
        labelEn: 'Yes, until €1M a year in sales',
        detail: '代码是 MIT。但 2025 年 3 月起官方加了一条“公平使用政策”：用免费版、年成交额超过 100 万欧元的商家，要订付费套餐才能继续用 Shopware 账号和官方商店，否则买不了新扩展，已有扩展也收不到更新。官方说 MIT 许可本身不受影响。',
        detailEn: 'The code is MIT. Since March 2025 a Fair Usage Policy applies on top: Community Edition merchants with more than €1 million in annual gross merchandise value must take a paid plan to keep access to the Shopware Account and Store; without it they cannot buy new extensions or receive updates for existing ones. Shopware says the MIT license itself is unaffected.',
        sources: [
          license(`${GH}shopware/shopware/blob/trunk/LICENSE`),
          src('公平使用政策', 'Fair Usage Policy', 'https://www.shopware.com/en/news/fair-usage-policy-community-edition/'),
        ],
      },
      alive: alive('2026-10-12', 'shopware/shopware', false, '2026-10-13'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '官方推荐用 Docker 装，只支持 Unix 类系统（Windows 要走 WSL 2 或 Docker Desktop）。环境是 PHP 8.2 以上（推荐 8.4）、内存上限至少 512M，加 MariaDB 或 MySQL。README 说另有网页安装程序，也有预装好的主机商。',
        detailEn: 'The recommended install is Docker-based and only Unix-like systems are supported (Windows via WSL 2 or Docker Desktop). It needs PHP 8.2 or later (8.4 recommended) with a memory limit of at least 512M, plus MariaDB or MySQL. The README also mentions a web-based installer and hosting partners offering it pre-installed.',
        sources: [
          src('推荐环境', 'Recommended stack', 'https://developer.shopware.com/docs/guides/hosting/'),
          src('系统要求', 'System requirements', 'https://developer.shopware.com/docs/guides/installation/system-requirements.html'),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '机器要求高，付费版每月 600 欧元起',
        labelEn: 'Heavier on hardware; paid plans from €600 a month',
        short: '偏高',
        shortEn: 'Higher',
        detail: '免费版软件不花钱。官方的系统要求页写的是四核、8GB 内存起、推荐 16GB、约 10GB 磁盘。付费套餐 Rise 每月 600 欧元起、Evolve 每月 2,400 欧元起（不含税），按成交额定价。免费版不能用官方的云托管，安装和维护自己负责。',
        detailEn: 'The Community Edition is free. The system requirements page lists a quad-core CPU, 8 GB of RAM minimum with 16 GB recommended, and about 10 GB of disk. Paid plans start at €600 a month for Rise and €2,400 a month for Evolve, excluding VAT, priced on gross merchandise value. The free edition is not offered on Shopware Cloud, so setup and maintenance are yours.',
        sources: [
          src('系统要求', 'System requirements', 'https://developer.shopware.com/docs/guides/installation/system-requirements.html'),
          src('价格', 'Pricing', 'https://www.shopware.com/en/pricing/'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '用免费版也要每年上报成交额',
        labelEn: 'Even free users must report sales yearly',
        detail: '公平使用政策要求所有免费版用户上报成交额，没到 100 万欧元的也要报：装官方的上报扩展，或者每年至少填一次表。成交额按不含税算，运费计入，折扣扣除，退货不扣。',
        detailEn: 'The Fair Usage Policy requires every Community Edition user to report gross merchandise value, including those under €1 million: install the official reporting extension, or submit a form at least once a year. The figure is net of tax, includes shipping, subtracts discounts and does not subtract returns.',
        sources: [src('公平使用政策', 'Fair Usage Policy', 'https://www.shopware.com/en/news/fair-usage-policy-community-edition/')],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },

  // 餐饮门店
  // 下面两条是 2026-10-13 评估的：许可证、README、安装文档和价格页都是当天读的，没有亲自部署。
  // 同一天还评估过 NexoPOS 和 URY，作者看过后要求去掉，条目已从这里删除，不要再加回来。
  // 价格是当天页面上的数字，会变。两条作者 2026-10-13 都确认了。
  // 两条都只在餐饮门店。Open Source Point of Sale 原来同时出现在电商零售下面，作者 2026-10-13 按知名度标准去掉了那份显示。
  {
    id: 'opensourcepos',
    name: 'Open Source Point of Sale',
    use: 'pos',
    industries: [{ id: 'restaurant' }],
    what: '网页版的收银系统，带库存、进货、客户、报表和小票打印。',
    whatEn: 'A web-based point of sale with inventory, receivings, customers, reports and receipt printing.',
    repoUrl: `${GH}opensourcepos/opensourcepos`,
    homepage: 'https://opensourcepos.org',
    logo: '/oss/logos/opensourcepos.png',
    facts: {
      commercial: {
        verdict: 'caution',
        label: '可以商用，页脚不能动',
        labelEn: 'Yes, but the footer stays',
        detail: 'MIT 之外加了一条：每个页面底部带版本号、提交号和 opensourcepos.org 链接的署名必须保留、必须看得见、不能改，也不能声称软件归自己所有。开店自己用没有限制；想换成自己的牌子卖给别人，这一条过不去。',
        detailEn: 'MIT terms with an addition: the footer signature carrying the version, commit hash and a link to opensourcepos.org must be kept, must be visible on every page and cannot be modified, and you cannot claim ownership of the software. Running it in your own shop is unrestricted. Reselling it under your own brand is ruled out by that clause.',
        sources: [license(`${GH}opensourcepos/opensourcepos/blob/master/LICENSE`), src('README 的许可说明', 'License section of the README', `${GH}opensourcepos/opensourcepos#-license`)],
      },
      alive: alive('2026-10-12', 'opensourcepos/opensourcepos', false, '2026-10-13'),
      deploy: {
        verdict: 'good',
        label: '容易',
        labelEn: 'Easy',
        detail: '下载发布包、建一个 MySQL 数据库、把文件传到服务器、在 .env 里填数据库账号，浏览器打开后表结构自动建好。环境是 PHP 8.2 到 8.4、MySQL 5.7 或 MariaDB 10.x、Apache 2.4（Nginx 也行）。正式使用必须在 .env 里写上允许访问的域名，不写程序起不来。官方说自带的 Docker 配置不适合直接用于生产。',
        detailEn: 'Download a release, create a MySQL database, upload the files, put the database credentials in .env, and open it in a browser; the schema is created on first access. It needs PHP 8.2 to 8.4, MySQL 5.7 or MariaDB 10.x, and Apache 2.4 (Nginx works too). For production you must list the allowed hostnames in .env or the app will not start. The bundled Docker Compose setup is described as not suited for production.',
        sources: [src('README（安装说明）', 'README (installation)', `${GH}opensourcepos/opensourcepos#readme`)],
      },
      cost: {
        verdict: 'good',
        label: '低',
        labelEn: 'Low',
        detail: '软件免费。官方给的最低配置是 512MB 内存、建议 1GB 以上，程序本身占 1GB 磁盘，树莓派 3 和 4 也能跑。另外要买扫码枪和小票打印机。',
        detailEn: 'The software is free. The stated minimum is 512 MB of RAM with 1 GB or more recommended, plus 1 GB of disk for the application; Raspberry Pi 3 and 4 are supported. You also buy a barcode scanner and a receipt printer.',
        sources: [src('README（运行要求）', 'README (requirements)', `${GH}opensourcepos/opensourcepos#readme`)],
      },
      caveats: {
        verdict: 'caution',
        label: '不支持刷卡机',
        labelEn: 'No card reader support',
        detail: '官方的硬件清单写明不支持刷卡机；钱箱不在支持范围内，只能靠部分打印机带动；用手机摄像头扫码还不支持。打印走浏览器，效果取决于浏览器和操作系统。',
        detailEn: 'The official hardware list says credit card readers are not supported. Cash drawers are out of scope and only open if your printer can trigger them, and scanning barcodes with a phone camera is not supported yet. Printing goes through the browser, so results depend on the browser and operating system.',
        sources: [src('支持的硬件', 'Supported hardware', `${GH}opensourcepos/opensourcepos/wiki/Supported-hardware-datasheet`)],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },
  {
    id: 'tastyigniter',
    name: 'TastyIgniter',
    use: 'ordering',
    industries: [{ id: 'restaurant' }],
    what: '餐厅自己的在线点餐和订座网站，带后台管理，支持多家分店。',
    whatEn: 'A restaurant’s own online ordering and table reservation site, with an admin back office and multi-location support.',
    repoUrl: `${GH}tastyigniter/TastyIgniter`,
    homepage: 'https://tastyigniter.com',
    logo: '/oss/logos/tastyigniter.png',
    facts: {
      commercial: {
        verdict: 'good',
        label: '可以商用',
        labelEn: 'Yes',
        detail: 'MIT。可以商用、修改、闭源，保留版权声明即可。',
        detailEn: 'MIT. Commercial use, modification and closed-source use are all allowed; keep the copyright notice.',
        sources: [license(`${GH}tastyigniter/TastyIgniter/blob/4.x/LICENSE.md`)],
      },
      alive: alive('2026-10-12', 'tastyigniter/TastyIgniter', false, '2026-10-13'),
      deploy: {
        verdict: 'good',
        label: '容易',
        labelEn: 'Easy',
        detail: '有安装向导：下载压缩包传到网站根目录，浏览器打开 setup.php 跟着走。环境是 PHP 8.3 以上、MySQL 8.0 或 MariaDB 10.6 以上、Apache 或 Nginx。装完要加一条定时任务；以后装扩展要用 Composer。',
        detailEn: 'There is a setup wizard: upload the zip to your web root and open setup.php in a browser. It needs PHP 8.3 or later, MySQL 8.0 or MariaDB 10.6 or later, and Apache or Nginx. Afterwards you add one cron entry, and installing extensions later requires Composer.',
        sources: [src('安装文档', 'Install guide', 'https://tastyigniter.com/docs/installation')],
      },
      cost: {
        verdict: 'caution',
        label: '核心免费，部分扩展按年付费',
        labelEn: 'Free core; some extensions are billed yearly',
        short: '扩展另买',
        shortEn: 'Paid add-ons',
        detail: '核心免费，在线点餐、订座、多分店都在里面，Stripe、PayPal、Mollie、Authorize.net、Square 这几种支付官方说开箱就支持。2026 年 10 月官方市场的标价：桌边扫码点餐每年 49 美元，堂食桌台管理每年 49 美元，Star 云打印每年 50 美元，自动打单每年 75 美元；厨房屏是免费的。服务器要多大，文档没有给数字。',
        detailEn: 'The core is free and includes online ordering, reservations and multiple locations; Stripe, PayPal, Mollie, Authorize.net and Square are described as supported out of the box. Marketplace prices in October 2026: Table Ordering $49 a year, Dine-In Management $49 a year, Star CloudPRNT printing $50 a year, DocketPrint automatic order printing $75 a year; Kitchen Display is free. The docs give no figure for server size.',
        sources: [src('功能介绍', 'Features', 'https://tastyigniter.com/features'), src('官方市场', 'Marketplace', 'https://tastyigniter.com/marketplace')],
      },
      caveats: {
        verdict: 'caution',
        label: '它不是收银系统',
        labelEn: 'It is not a point of sale',
        detail: '它做的是顾客在网上下单和订座，不是店里柜台的收银。官方的功能页把收银写成要从扩展市场另外加的对接，桌边点餐和堂食桌台管理也是付费扩展。店里要收银，得另配一套。',
        detailEn: 'It handles customers ordering and booking online, not the till at your counter. The features page describes POS as an integration you add from the extension marketplace, and table ordering and dine-in management are paid extensions. For in-store checkout you need a separate system.',
        sources: [src('功能介绍', 'Features', 'https://tastyigniter.com/features'), src('官方市场', 'Marketplace', 'https://tastyigniter.com/marketplace')],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },

  // 客服与工单。作者 2026-10-13 提出加这个分类，并把候选从五个压到两个：一个管聊天（Chatwoot），一个管工单（Zammad）。
  // 两条都是 Claude 2026-10-13 按许可证原文、官方文档和价格页起草的，作者当天在本地预览里看过，确认。
  {
    id: 'chatwoot',
    name: 'Chatwoot',
    use: 'live-chat',
    industries: [],
    what: '把网站在线聊天、邮件和社交消息收进同一个收件箱的客服系统，自带帮助中心。自建社区版免费，两个付费版分别为每坐席每月 19 和 99 美元，按年计费。报价核验于 2026 年 11 月 9 日。',
    whatEn: 'A customer support inbox that brings website live chat, email and social messaging into one place, with a built-in help center.',
    repoUrl: `${GH}chatwoot/chatwoot`,
    homepage: 'https://www.chatwoot.com',
    logo: '/oss/logos/chatwoot.png',
    facts: {
      commercial: {
        verdict: 'good',
        label: '核心可以商用',
        labelEn: 'Yes, for the core',
        detail: 'MIT。可以商用、修改、闭源，保留版权声明即可。例外是仓库里 enterprise/ 目录下的代码：那是另一份企业版协议，在生产环境使用要有对应坐席数的付费订阅，见下面的注意事项。',
        detailEn: 'MIT. Commercial use, modification and closed-source use are all allowed; keep the copyright notice. The exception is the code under the enterprise/ directory of the repository, which has its own Enterprise license: production use requires a paid subscription for the right number of seats. See the caveat below.',
        sources: [license(`${GH}chatwoot/chatwoot/blob/develop/LICENSE`), src('企业版协议', 'Enterprise license', `${GH}chatwoot/chatwoot/blob/develop/enterprise/LICENSE`)],
      },
      alive: alive('2026-11-09', 'chatwoot/chatwoot', false, '2026-11-09'),
      deploy: {
        verdict: 'good',
        label: '容易',
        labelEn: 'Easy',
        detail: '有官方安装脚本，文档按 Ubuntu 24.04 写：下载脚本，运行一条安装命令；要用域名的话先把 A 记录指向服务器，脚本会配好 Nginx 和 Let’s Encrypt 证书。也可以用 Docker Compose：下载官方的 .env 和 compose 模板，改掉 Postgres 和 Redis 的密码，初始化数据库后启动。发通知邮件要自己准备 SMTP 服务。',
        detailEn: 'There is an official install script, documented for Ubuntu 24.04: download it and run one install command. If you want a domain, point its A record at the server first and the script sets up Nginx and a Let’s Encrypt certificate. Docker Compose also works: download the official .env and compose templates, change the Postgres and Redis passwords, prepare the database and start. You bring your own SMTP server for notification emails.',
        sources: [src('Linux 安装', 'Linux VM guide', 'https://developers.chatwoot.com/self-hosted/deployment/linux-vm'), src('Docker 安装', 'Docker guide', 'https://developers.chatwoot.com/self-hosted/deployment/docker')],
      },
      cost: {
        verdict: 'caution',
        label: '社区版免费，高级功能按坐席收费',
        labelEn: 'Free Community edition; paid features are per agent',
        short: '高级功能收费',
        shortEn: 'Paid tiers',
        detail: '社区版免费。文档写的最低配置是 2 核、4 GB 内存、20 GB SSD，生产环境建议 4 核以上、8 GB 以上、50 GB 以上，另要 PostgreSQL 12 以上和 Redis 6 以上。2026 年 11 月核对官网，自建 Premium Support 每坐席每月 19 美元，企业版 99 美元，均按年计费。官方云有免费档（最多 2 个坐席），付费档每坐席每月 19、39、99 美元。',
        detailEn: 'The Community edition is free. The docs list a minimum of 2 cores, 4 GB of RAM and a 20 GB SSD, and recommend 4 or more cores, 8 GB or more and 50 GB or more for production, plus PostgreSQL 12 or later and Redis 6 or later. In November 2026, the official self-hosted prices were US$19 per agent per month for Premium Support and US$99 for Enterprise, both billed annually. Chatwoot Cloud is free for up to 2 agents, with paid plans at US$19, US$39 and US$99 per agent per month.',
        sources: [src('自托管说明', 'Self-hosted overview', 'https://developers.chatwoot.com/self-hosted'), src('自托管价格', 'Self-hosted pricing', 'https://www.chatwoot.com/pricing/self-hosted-plans'), src('云服务价格', 'Cloud pricing', 'https://www.chatwoot.com/pricing')],
      },
      caveats: {
        verdict: 'caution',
        label: '角色权限、SLA、去品牌都不在社区版里',
        labelEn: 'Roles, SLAs and custom branding are not in the Community edition',
        detail: '官方的自托管价格页列出社区版不包含的功能：Captain AI、语音通话、自定义品牌、坐席接待上限、角色与权限、SSO / SAML、SLA。前五项要买 Premium Support，SSO 和 SLA 要买企业版。这些功能的代码在仓库的 enterprise/ 目录里，受企业版协议约束。只想跑 MIT 许可的部分，文档说把 Docker 镜像换成带 -ce 后缀的版本。',
        detailEn: 'The self-hosted pricing page lists what the Community edition leaves out: Captain AI, voice calls, custom branding, agent capacity, roles and permissions, SSO / SAML and SLA policies. The first five come with Premium Support; SSO and SLAs need Enterprise. The code for these sits in the enterprise/ directory of the repository under the Enterprise license. To run only the MIT-licensed part, the docs say to switch to the Docker image tags ending in -ce.',
        sources: [src('自托管价格', 'Self-hosted pricing', 'https://www.chatwoot.com/pricing/self-hosted-plans'), src('企业版协议', 'Enterprise license', `${GH}chatwoot/chatwoot/blob/develop/enterprise/LICENSE`), src('Docker 安装', 'Docker guide', 'https://developers.chatwoot.com/self-hosted/deployment/docker')],
      },
    },
    checkedAt: '2026-11-09',
    confirmed: true,             // 作者 2026-10-13 确认
  },
  {
    id: 'zammad',
    name: 'Zammad',
    use: 'help-desk',
    industries: [],
    what: '网页版的工单系统：邮件、在线聊天、电话和社交消息进来都变成工单，在一个界面里处理。',
    whatEn: 'A web-based helpdesk and ticketing system: email, chat, phone and social media messages all become tickets handled in one interface.',
    repoUrl: `${GH}zammad/zammad`,
    homepage: 'https://zammad.org',
    logo: '/oss/logos/zammad.png',
    facts: {
      commercial: {
        verdict: 'caution',
        label: '有条件',
        labelEn: 'With conditions',
        detail: 'AGPL-3.0。不改代码直接部署使用没有额外义务；改了代码又让客户或员工通过网络使用，就要向这些用户提供改动后的源码。README 写明代码归 Zammad 基金会所有，基金会独立于做商业服务的 Zammad GmbH。',
        detailEn: 'AGPL-3.0. Running it unmodified adds no obligations. If you change the code and let customers or staff use it over a network, you must offer those users your modified source. The README states that the code is owned by the Zammad Foundation, which is independent of the commercial provider Zammad GmbH.',
        sources: [license(`${GH}zammad/zammad/blob/develop/LICENSE`), readme('zammad/zammad')],
      },
      alive: alive('2026-10-13', 'zammad/zammad', false, '2026-10-13'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '可以用软件包装（CentOS / RHEL 9 和 10、Debian 11 到 13、Ubuntu 22.04 到 26.04、openSUSE Leap / SLES 15 和 16），也可以用 Docker Compose 或 Kubernetes。要 PostgreSQL 15 以上和 Redis 7 以上，用软件包安装时会自动装上。用 Docker Compose 至少要 4 GB 内存，并且要先把主机的 vm.max_map_count 调到 262144，Elasticsearch 才能正常运行。',
        detailEn: 'You can install from packages (CentOS / RHEL 9 and 10, Debian 11 to 13, Ubuntu 22.04 to 26.04, openSUSE Leap / SLES 15 and 16), or use Docker Compose or Kubernetes. It needs PostgreSQL 15 or newer and Redis 7 or newer; the package install sets both up automatically. Docker Compose needs at least 4 GB of RAM, and you first raise the host’s vm.max_map_count to 262144 so Elasticsearch runs properly.',
        sources: [src('软件要求', 'Software requirements', 'https://docs.zammad.org/en/latest/prerequisites/software.html'), src('Docker Compose 安装', 'Docker Compose guide', 'https://docs.zammad.org/en/latest/install/docker-compose.html')],
      },
      cost: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '软件免费。官方给的最低配置是 2 核、6 GB 内存，Elasticsearch 装在同一台机器上再加 4 GB；40 个坐席以内的参考配置是 6 核、6 GB，同机装 Elasticsearch 再加 6 GB。磁盘官方没有给建议。免费自建版不按坐席锁功能：管理文档里的 SAML 2.0 与 OpenID Connect 单点登录、SLA 规则都直接可用，不限人数。不想自己部署，官方托管版 2026 年 10 月的标价（按年付、不含增值税）：每坐席每月 7 欧元（最多 5 个坐席）、16 欧元（最多 35 个）、25 欧元（不限）。',
        detailEn: 'The software is free. The stated minimum is 2 cores and 6 GB of RAM, plus 4 GB if Elasticsearch runs on the same server; the example for up to 40 agents is 6 cores and 6 GB, plus 6 GB for Elasticsearch. The docs make no disk recommendation. The free self-hosted edition has no per-seat feature locks: the admin docs cover SAML 2.0 and OpenID Connect single sign-on and SLA rules, all available with no user cap. If you would rather not self-host, the hosted plans in October 2026, billed annually and excluding VAT, are €7 per agent a month (up to 5 agents), €16 (up to 35) and €25 (unlimited).',
        sources: [
          src('硬件要求', 'Hardware requirements', 'https://docs.zammad.org/en/latest/prerequisites/hardware.html'),
          src('价格', 'Pricing', 'https://zammad.com/en/pricing'),
          src('SAML 单点登录', 'SAML SSO', 'https://admin-docs.zammad.org/en/latest/settings/security/third-party/saml.html'),
          src('OpenID Connect 单点登录', 'OpenID Connect SSO', 'https://admin-docs.zammad.org/en/latest/settings/security/third-party/openid-connect.html'),
          src('SLA 设置', 'SLAs', 'https://admin-docs.zammad.org/en/latest/manage/slas.html'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '搜索和报表要靠 Elasticsearch',
        labelEn: 'Search and reports depend on Elasticsearch',
        detail: 'Elasticsearch 官方写的是“可选但强烈建议”：不装也能运行，但搜索会变慢而且很受限，报表、搜索邮件附件内容这些功能要靠它。自己部署，更新、备份和可用性都由自己负责；官方的自托管支持合同每年 2,999 欧元起（不含增值税）。用 Docker 部署，官方只支持 Zammad 应用本身，不管 Docker 的问题。',
        detailEn: 'The docs call Elasticsearch “optional but strongly recommended”: Zammad runs without it, but search is slower and very limited, and features such as reports and searching inside email attachments rely on it. When you self-host, updates, backups and availability are yours; official support contracts for self-hosted installs start at €2,999 a year excluding VAT. If you deploy with Docker, support covers only the Zammad application, not Docker itself.',
        sources: [src('软件要求', 'Software requirements', 'https://docs.zammad.org/en/latest/prerequisites/software.html'), src('价格', 'Pricing', 'https://zammad.com/en/pricing'), src('Docker Compose 安装', 'Docker Compose guide', 'https://docs.zammad.org/en/latest/install/docker-compose.html')],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },

  // 制造与仓储。作者 2026-10-13 定：这个分类只放一个 ERP。选 Odoo 是 Claude 按星标和搜索量提的，作者当天看过预览，确认。
  // 原来的五个候选（ERPNext、Odoo、Dolibarr、管伊佳 ERP、InvenTree）只有许可证和推送日期，已删除。
  {
    id: 'odoo',
    name: 'Odoo',
    use: 'erp',
    industries: [{ id: 'manufacturing' }],
    what: '一整套企业应用：销售、采购、库存、生产、开票，按模块安装。社区版开源，企业版收费。',
    whatEn: 'A suite of business apps (sales, purchasing, inventory, manufacturing, invoicing) installed module by module. The Community edition is open source; Enterprise is paid.',
    repoUrl: `${GH}odoo/odoo`,
    homepage: 'https://www.odoo.com',
    logo: '/oss/logos/odoo.png',
    facts: {
      commercial: {
        verdict: 'good',
        label: '社区版可以商用',
        labelEn: 'Yes, for the Community edition',
        detail: '社区版是 LGPL-3.0。自己部署、商用不受限制；改了它本身的代码再分发，改动部分要开源。企业版是另一份协议：只有持有有效的企业版订阅、用户数相符时才能使用，也不能分发。',
        detailEn: 'The Community edition is LGPL-3.0. You can host it and use it commercially without restriction; if you modify its own code and distribute it, those changes must be open. Enterprise is under a separate license: it can only be used with a valid Enterprise subscription for the correct number of users, and cannot be redistributed.',
        sources: [license(`${GH}odoo/odoo/blob/20.0/LICENSE`), src('许可证说明', 'Licenses', 'https://www.odoo.com/documentation/20.0/legal/licenses.html')],
      },
      alive: alive('2026-10-13', 'odoo/odoo', false, '2026-10-13'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '官方提供安装包：Odoo 20 的 deb 包目前支持 Ubuntu 24.04，rpm 包支持 Fedora 42，先装好 PostgreSQL 再装；也可以从源码装。Windows 安装包官方说只适合测试或单人本机使用，不建议用于生产。正式上线，文档要求用多进程模式，并在前面架反向代理配 HTTPS。',
        detailEn: 'There are official packages: the Odoo 20 deb package currently supports Ubuntu 24.04 and the rpm package supports Fedora 42, with PostgreSQL installed first; a source install is also documented. The Windows installer is described as suitable for testing or single-user local use, and production deployment on Windows is discouraged. For production the docs call for the multi-processing server behind a reverse proxy with HTTPS.',
        sources: [src('安装包', 'Packaged installers', 'https://www.odoo.com/documentation/20.0/administration/on_premise/packages.html'), src('部署文档', 'Deployment guide', 'https://www.odoo.com/documentation/20.0/administration/on_premise/deploy.html')],
      },
      cost: {
        verdict: 'caution',
        label: '社区版免费，企业版按用户收费',
        labelEn: 'Community is free; Enterprise is per user',
        short: '企业版收费',
        shortEn: 'Paid tiers',
        detail: '社区版免费。服务器多大，官方给的是算法：一个工作进程大约支撑 6 个同时在线的用户，进程数上限是 CPU 数 × 2 + 1；文档的例子是 60 人同时在线、4 核 8 线程，Odoo 本身约需 3 GB 内存。企业版 2026 年 10 月官网的美元标价（按年付）：Standard 每用户每月 31.10 美元，只能用官方托管；Custom 每用户每月 61.00 美元，自己部署企业版要买这一档。新订单头 12 个月有折扣，分别是 24.90 和 49.00 美元。另有 Light User，每人每月 8.90 美元，只能用请假、报销、考勤、排班这类自助功能，以及收银、车间、仓库扫码；人事应用里没有关联正式账号的员工记录也算 Light User，要先约官方顾问报价。只用一个应用，官方托管免费、不限用户数。',
        detailEn: 'The Community edition is free. For server size the docs give a formula: one worker handles about 6 concurrent users, and the maximum number of workers is CPUs × 2 + 1. Their example is 60 concurrent users on 4 CPUs with 8 threads, needing about 3 GB of RAM for Odoo itself. Enterprise list prices in US dollars in October 2026, billed yearly: Standard at $31.10 per user a month, on Odoo’s own hosting only; Custom at $61.00 per user a month, the plan required to run Enterprise on your own server. New orders get a 12-month discount, to $24.90 and $49.00. Light Users are $8.90 per user a month and limited to self-service (time off, expenses, attendance, planning) plus point of sale, shop floor and barcode operations. Every active employee record in the HR app that is not linked to a full user account also counts as a Light User, and the license is quoted through an Odoo advisor. Using a single app on Odoo’s hosting is free for unlimited users.',
        sources: [src('部署文档', 'Deployment guide', 'https://www.odoo.com/documentation/20.0/administration/on_premise/deploy.html'), src('价格', 'Pricing', 'https://www.odoo.com/pricing')],
      },
      caveats: {
        verdict: 'caution',
        label: '社区版没有完整财务和车间功能',
        labelEn: 'Community lacks full accounting and shop-floor tools',
        detail: '官方的版本对比表里，社区版有库存、采购、生产（MRP）和设备维护，但这些标的是没有：完整的财务（社区版只有开票）、条码、车间看板和排程、PLM、质量管理、手机 App、Studio 定制工具。版本升级服务也只给企业版：文档写的是有企业版订阅才免费把数据库升到最新版本。',
        detailEn: 'In the official editions comparison, Community includes Inventory, Purchase, Manufacturing (MRP) and Maintenance, but these are marked as not included: full accounting (Community has invoicing only), barcode, shop floor, control panel and scheduling, PLM, Quality, the mobile apps and Studio. Version upgrades are also an Enterprise service: the docs say upgrading a database to the latest version is free with Odoo Enterprise.',
        sources: [src('版本对比', 'Editions comparison', 'https://www.odoo.com/page/editions'), src('升级文档', 'Upgrade guide', 'https://www.odoo.com/documentation/20.0/administration/upgrade.html')],
      },
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },

  // AI：实时数字人。2026-10-10 第一批读者（教育行业的老板和领导）提出的需求：教育和电商都要用数字人，只按行业分会漏掉。
  // 所以单独设了 AI 分类。起初还让它们同时出现在教育和电商零售下面，作者 2026-10-13 看过后去掉了：数字人只留在 AI 分类，不要再挂到别的行业下。
  // 作者 2026-10-13 定：只有许可证和推送日期、其余“待核对”“待评估”的五个候选（Duix Mobile、Linly-Talker、VideoChat、
  // Open-LLM-VTuber、awesome-digital-human-live2d）从这里删除；“作者实践过”的标签也去掉，不要再给条目标 handsOn。
  // 下面两条的内容是 Claude 2026-10-10 从 README 和官方文档里查的，不是作者的实测记录。作者 2026-10-13 确认，当天复核了推送日期和出处链接。
  {
    id: 'livetalking',
    name: 'LiveTalking',
    use: 'avatars',
    industries: [],
    what: '实时交互的流式数字人引擎：输入文字或音频，数字人对口型说话，画面推到浏览器或直播平台。',
    whatEn: 'A real-time streaming digital human engine: feed it text or audio and the avatar lip-syncs, streamed to a browser or a live platform.',
    repoUrl: `${GH}lipku/LiveTalking`,
    homepage: 'https://www.livetalking.ai',
    logo: '/oss/logos/livetalking.png',
    facts: {
      commercial: {
        verdict: 'caution',
        label: '可以商用，视频要带水印',
        labelEn: 'Yes, with a watermark on videos',
        detail: 'Apache-2.0，可以商用和二次开发。README 另有一条声明：基于它做的视频发到 B 站、视频号、抖音这些平台，要带上 LiveTalking 的水印和标识。',
        detailEn: 'Apache-2.0, so commercial use and modification are allowed. The README adds a statement: videos made with it and published on platforms such as Bilibili, WeChat Channels or Douyin must carry the LiveTalking watermark and logo.',
        sources: [license(`${GH}lipku/LiveTalking/blob/main/LICENSE`), src('README 声明', 'Statement in the README', `${GH}lipku/LiveTalking#readme`)],
      },
      alive: alive('2026-10-09', 'lipku/LiveTalking', false, '2026-10-13'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '官方测试环境是 Ubuntu 22.04、Python 3.12、CUDA 12.8。步骤是装依赖、从网盘下载模型、一条命令启动。官方的常见问题页列了十二条安装报错，多数是依赖版本冲突。另有 Windows 整合包和云上的现成镜像。',
        detailEn: 'Tested by the authors on Ubuntu 22.04, Python 3.12 and CUDA 12.8. You install dependencies, download models from a cloud drive, and start it with one command. The official FAQ lists twelve install errors, mostly dependency version conflicts. A Windows bundle and ready-made cloud images also exist.',
        sources: [readme('lipku/LiveTalking'), src('常见问题', 'FAQ (Chinese)', 'https://doc.livetalking.ai/docs/faq/')],
      },
      cost: {
        verdict: 'caution',
        label: '要一块显卡',
        labelEn: 'Needs a GPU',
        short: '要显卡',
        shortEn: 'Needs a GPU',
        detail: '软件免费，钱花在显卡上。官方给的数字：wav2lip 模型推荐 RTX 3060 以上，musetalk 模型推荐 RTX 3080Ti 以上。同时说话的路数取决于显卡，不说话时的路数取决于 CPU。',
        detailEn: 'The software is free; the GPU is the cost. The authors recommend an RTX 3060 or better for the wav2lip model and an RTX 3080 Ti or better for musetalk. How many avatars can speak at once depends on the GPU; idle sessions depend on the CPU.',
        sources: [src('README 性能指标', 'Performance section of the README', `${GH}lipku/LiveTalking#readme`)],
      },
      caveats: {
        verdict: 'caution',
        label: '语音输入要自己搭识别服务',
        labelEn: 'Voice input needs your own recognition service',
        detail: '开源版带语音输入的页面，但识别要自己解决：搭一个 FunASR 服务，或者用浏览器自带的语音识别。唤醒词打断、全双工对话，以及现成的云端语音识别接入在付费的商用版里，价格文档没写，要联系作者。',
        detailEn: 'The open edition ships a voice-input page, but recognition is on you: run a FunASR service, or use the browser’s built-in speech recognition. Wake-word interruption, full-duplex conversation and ready-made cloud speech recognition are in the paid commercial edition; the docs give no price and say to contact the author.',
        sources: [
          src('使用说明 3.7 语音输入', 'Usage guide, voice input (Chinese)', 'https://doc.livetalking.ai/docs/usage/'),
          src('商用版说明', 'Commercial edition page (Chinese)', 'https://doc.livetalking.ai/docs/service/'),
        ],
      },
    },
    needs: {
      verdict: 'caution',
      label: '显卡、语音合成，对话还要大模型和语音识别',
      labelEn: 'A GPU and text-to-speech; conversation also needs an LLM and speech recognition',
      detail: '显卡必须有。语音合成可以用免费的 EdgeTTS，也可以自己搭 GPT-SoVITS 或 CosyVoice，或者用腾讯云的接口（要 API key）。要让它自己对话，再接一个大模型，支持通义千问和 OpenAI 兼容的接口（要 API key）。要用语音提问，还得有一个 FunASR 识别服务，或者用浏览器自带的识别。服务器要开放 TCP 8010 端口和 UDP 端口。',
      detailEn: 'A GPU is required. For speech you can use the free EdgeTTS, host GPT-SoVITS or CosyVoice yourself, or call Tencent Cloud (needs an API key). For it to hold a conversation, add an LLM: Qwen and OpenAI-compatible endpoints are supported (needs an API key). For spoken questions you also need a FunASR recognition service, or the browser’s built-in recognition. The server must expose TCP port 8010 and UDP ports.',
      sources: [readme('lipku/LiveTalking'), src('使用说明', 'Usage guide (Chinese)', 'https://doc.livetalking.ai/docs/usage/')],
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },
  {
    id: 'openavatarchat',
    name: 'OpenAvatarChat',
    use: 'avatars',
    industries: [],
    what: '模块化的数字人对话系统：语音识别、大模型、语音合成、数字人形象四块都可以换。',
    whatEn: 'A modular digital human chat system: speech recognition, the LLM, text-to-speech and the avatar can each be swapped.',
    repoUrl: `${GH}HumanAIGC-Engineering/OpenAvatarChat`,
    homepage: 'https://humanaigc-engineering.github.io/OpenAvatarChat/',
    logo: '/oss/logos/openavatarchat.jpg',
    facts: {
      commercial: {
        // 2026-10-12 逐个核对了所用模型的许可。SenseVoice 一项是照 issue 里的原话写的，许可方的最终确认出来后要回来改。
        // 2026-10-13 复核：issue 还开着，没有新的确认；协议第 3 条“仅供参考和学习”原来没写进来，补上了。
        verdict: 'caution',
        label: '可以商用，有两个模型要留意',
        labelEn: 'Yes, with two models to watch',
        detail: '项目本身是 Apache-2.0。它用到的模型里，LiteAvatar 是 MIT，LAM 和 CosyVoice 是 Apache-2.0，MuseTalk 的代码是 MIT、README 写明训练好的模型可以商用。两处要留意：语音识别用的 SenseVoice，权重走的是 FunASR 模型协议，要求注明出处并保留模型名；协议第 3 条（责任与风险）写着模型“仅供参考和学习”，没有说这算不算限制商用。有人为这句话提了 issue：维护者答复过第 3 条是免责条款、可以商用，但 2026 年 9 月又注明这还不是许可方的最终确认，issue 到 2026-10-13 还开着。FlashHead 的模型包里有一个 Open-RAIL-M 许可的组件，只用 Pro 版本的话整套是 Apache-2.0。',
        detailEn: 'The project itself is Apache-2.0. Of the models it uses, LiteAvatar is MIT, LAM and CosyVoice are Apache-2.0, and MuseTalk has MIT code with a README stating that the trained model may be used commercially. Two need care. SenseVoice, used for speech recognition, ships its weights under the FunASR model license, which requires attribution and keeping the model name. Its section 3 (Responsibility and Risk) says the model is “provided for reference and learning purposes only” and does not say whether that limits commercial use. An issue asks exactly that: a maintainer answered that section 3 is a disclaimer and commercial use is permitted, and in September 2026 that answer was marked as not yet the license owner’s final confirmation. The issue was still open on 2026-10-13. The FlashHead model archive includes one component under Open-RAIL-M; with the Pro variant alone, the whole workflow is Apache-2.0.',
        sources: [
          license(`${GH}HumanAIGC-Engineering/OpenAvatarChat/blob/main/LICENSE`),
          src('MuseTalk 的许可说明', 'MuseTalk license notes', `${GH}TMElyralab/MuseTalk#disclaimerlicense`),
          src('FunASR 模型协议', 'FunASR model license', `${GH}modelscope/FunASR/blob/main/MODEL_LICENSE`),
          src('SenseVoice 许可的讨论', 'SenseVoice license discussion', `${GH}QwenAudio/SenseVoice/issues/334`),
          src('FlashHead 各组件的许可', 'FlashHead component licenses', 'https://huggingface.co/Soul-AILab/SoulX-FlashHead-1_3B'),
        ],
      },
      alive: alive('2026-07-31', 'HumanAIGC-Engineering/OpenAvatarChat', false, '2026-10-13'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '要 Python 3.11，显卡驱动要支持 CUDA 12.8。用 uv 分三步：装依赖、下载模型、启动。也可以用 Docker，要先装 NVIDIA 的容器工具，启动后访问 https://localhost:8282 。',
        detailEn: 'It needs Python 3.11 and an NVIDIA driver that supports CUDA 12.8. With uv it is three steps: install dependencies, download models, start. Docker also works once the NVIDIA Container Toolkit is installed; the app is then served at https://localhost:8282.',
        sources: [
          src('快速开始', 'Getting started (Chinese)', 'https://humanaigc-engineering.github.io/OpenAvatarChat/getting-started/'),
          src('Docker 部署', 'Docker guide (Chinese)', 'https://humanaigc-engineering.github.io/OpenAvatarChat/getting-started/docker.html'),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '显卡，或者按接口用量付费',
        labelEn: 'A GPU, or pay per API call',
        short: '看配法',
        shortEn: 'Depends',
        detail: '软件免费。官方说 2D 形象对设备要求较低，数字人推理在 i9-13980HX 的 CPU 上能到 30 帧。语音识别、大模型、语音合成改走云端接口，可以大幅降低对机器的要求，换成按接口用量付费。具体要多少显存，文档没有给数字。',
        detailEn: 'The software is free. The docs say the 2D avatar is light on hardware and that avatar inference reaches 30 FPS on an i9-13980HX CPU. Moving speech recognition, the LLM and text-to-speech to cloud APIs lowers the hardware needs a lot, in exchange for paying per call. The docs give no figure for GPU memory.',
        sources: [
          src('项目介绍', 'Introduction (Chinese)', 'https://humanaigc-engineering.github.io/OpenAvatarChat/guide/introduction.html'),
          src('LiteAvatar 模式', 'LiteAvatar mode (Chinese)', 'https://humanaigc-engineering.github.io/OpenAvatarChat/getting-started/liteavatar.html'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '并发的说法文档前后不一',
        labelEn: 'The docs disagree on concurrency',
        detail: 'README 的更新记录说 LiteAvatar 已经支持单机多路会话，常见问题页却写它不支持多路并发，以哪个为准要实测。官方给的平均响应时间是 2.2 秒。常见问题还提到，AutoDL 的个人用户开不了自定义端口，没法远程访问。',
        detailEn: 'The release notes in the README say LiteAvatar supports multiple sessions on one machine, while the FAQ says it does not support concurrency; test it to find out. The stated average response time is 2.2 seconds. The FAQ also notes that personal AutoDL accounts cannot open custom ports, so remote access does not work there.',
        sources: [readme('HumanAIGC-Engineering/OpenAvatarChat'), src('常见问题', 'FAQ (Chinese)', 'https://humanaigc-engineering.github.io/OpenAvatarChat/community/faq')],
      },
    },
    needs: {
      verdict: 'caution',
      label: '阿里云百炼的 API key，或者本地大模型',
      labelEn: 'An Alibaba Cloud Bailian API key, or a local model',
      detail: '默认配置用阿里云百炼的接口做大模型和语音合成，要一个 DASHSCOPE_API_KEY；语音识别用本地的 SenseVoice。不想走云端，文档说也支持本地的多模态模型。要远程访问，可以用它自带的 coturn 一起启动。',
      detailEn: 'The default preset uses Alibaba Cloud Bailian for the LLM and text-to-speech, which needs a DASHSCOPE_API_KEY; speech recognition runs locally with SenseVoice. If you would rather stay off the cloud, the docs say local multimodal models are supported too. For remote access, the bundled coturn can be started alongside it.',
      sources: [src('LiteAvatar 模式', 'LiteAvatar mode (Chinese)', 'https://humanaigc-engineering.github.io/OpenAvatarChat/getting-started/liteavatar.html'), readme('HumanAIGC-Engineering/OpenAvatarChat')],
    },
    checkedAt: '2026-10-13',
    confirmed: true,             // 作者 2026-10-13 确认
  },

  // 直播与视频会议。作者 2026-10-16 提出要收 LiveKit（他自己部署过，用来做视频会议）。起初放在 AI 分类，作者觉得勉强，
  // 当天改成用途为主的结构后归到“直播与视频会议”。两个行业的场景是作者自己的说法：教育做直播课和远程实训互动，电商做直播带货。
  // 下面的内容是 Claude 2026-10-16 从许可证、官方文档和价格页查的，不是作者的实测记录。作者要求 Server 和 Egress 都写上，补完后当天确认。
  {
    id: 'livekit',
    name: 'LiveKit',
    use: 'live-video',
    industries: [
      { id: 'education', scenario: '直播课、远程实训互动', scenarioEn: 'Live classes and remote hands-on training' },
      { id: 'ecommerce', scenario: '直播带货', scenarioEn: 'Live selling' },
    ],
    what: '一套实时音视频的开源组件：LiveKit Server 转发音视频，Egress 负责录制和推流直播。可以拿来自己做视频会议、直播间，也能做 AI 语音客服和数字人实时对话的底座。',
    whatEn: 'A set of open-source real-time audio and video components: LiveKit Server routes the media, Egress records and live-streams it. Build your own video meetings or live rooms with it, or use it under AI voice agents and digital humans.',
    repoUrl: `${GH}livekit/livekit`,
    homepage: 'https://livekit.com/',
    logo: '/oss/logos/livekit.png',
    facts: {
      commercial: {
        verdict: 'good',
        label: '可以商用',
        labelEn: 'Yes',
        detail: 'LiveKit Server、Egress 和做 AI 语音对话的 Agents 框架都是 Apache-2.0，可以商用和二次开发，改了代码也不用开源。',
        detailEn: 'LiveKit Server, Egress and the Agents framework for voice AI are all Apache-2.0: commercial use and modification are allowed, and you do not have to publish your changes.',
        sources: [
          license(`${GH}livekit/livekit/blob/master/LICENSE`),
          src('Egress 的许可证', 'Egress license', `${GH}livekit/egress/blob/main/LICENSE`),
          src('Agents 的许可证', 'Agents license', `${GH}livekit/agents/blob/main/LICENSE`),
        ],
      },
      alive: alive('2026-10-15', 'livekit/livekit', false, '2026-10-16'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: 'LiveKit Server：官方有配置生成器（livekit/generate 镜像），一次生成 Caddy、Redis、docker compose 和启动脚本，在一台 Linux 云主机上跑这个脚本就能起来。前提是有自己的域名：主域名和 TURN 用的域名都要指到这台机器，证书不能自签（Caddy 会自动申请）。防火墙要开 80、443、7881（TCP）、3478（UDP）和 50000 到 60000 一整段 UDP 端口。Egress：生成器不管它，要另起一个 Docker 服务（livekit/egress），配上 Server 的地址和 API 密钥，连到和 Server 同一个 Redis。录整间会议靠容器里的 Chrome，容器要加 SYS_ADMIN 权限，否则 Chrome 起不来。录好的文件存到 S3、Azure 或谷歌云存储。两样都有官方的 Helm 包，可以部署到 Kubernetes。',
        detailEn: 'LiveKit Server: an official config generator (the livekit/generate image) produces Caddy, Redis, docker compose and a startup script in one go; run the script on a Linux VM and it is up. You need your own domain: the main domain and the TURN domain must both point at the machine, and self-signed certificates do not work (Caddy obtains them automatically). Open ports 80, 443, 7881 (TCP), 3478 (UDP) and the whole UDP range 50000 to 60000. Egress: the generator does not cover it. Run it as a separate Docker service (livekit/egress) with the server’s URL and API key, connected to the same Redis as the server. Full-room recording runs Chrome inside the container, which needs the SYS_ADMIN capability or Chrome fails to start. Recordings go to S3, Azure or Google Cloud Storage. Both have official Helm charts for Kubernetes.',
        sources: [
          src('云主机部署', 'Deploying to a VM', 'https://docs.livekit.io/transport/self-hosting/vm'),
          src('Server 部署说明', 'Server deployment guide', 'https://docs.livekit.io/transport/self-hosting/deployment'),
          src('Egress 的部署', 'Self-hosting Egress', 'https://docs.livekit.io/transport/self-hosting/egress'),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '软件免费，钱花在服务器和带宽',
        labelEn: 'Free software; you pay for servers and bandwidth',
        short: '看规模',
        shortEn: 'Varies',
        detail: '自己部署不收费，钱花在两类机器上。LiveKit Server 的瓶颈是 CPU 和带宽：官方压测里，一台 16 核的谷歌云 c2-standard-16 撑 150 人互相看视频的大会议，CPU 到 85%；官方建议生产环境用计算优化型的机器和万兆网卡。Egress 每个实例建议至少 4 核 4 GB，录整间会议要占 2 到 6 核，一个实例同时只录一间，要同时录几间就得开几个实例。不想自己运维可以用官方的 LiveKit Cloud：免费档每月 5,000 参会人分钟、50 GB 流量；付费档每月 50 美元起，超出部分每参会人分钟 0.0005 美元，流量每 GB 0.12 美元。',
        detailEn: 'Self-hosting is free; the money goes on two kinds of machines. LiveKit Server is bound by CPU and bandwidth: in the official benchmark, one 16-core Google Cloud c2-standard-16 handled a 150-person video meeting where everyone sees everyone, at 85% CPU, and the docs recommend compute-optimized machines and 10 Gbps networking for production. Each Egress instance should have at least 4 CPUs and 4 GB; a full-room recording takes 2 to 6 CPUs, and one instance records one room at a time, so you need as many instances as rooms you record at once. If you would rather not run it all, LiveKit Cloud has a free tier with 5,000 participant minutes and 50 GB of transfer a month; paid plans start at $50 a month, with overage at $0.0005 per participant minute and $0.12 per GB.',
        sources: [
          src('官方压测', 'Benchmarks', 'https://docs.livekit.io/transport/self-hosting/benchmark'),
          src('LiveKit Cloud 价格', 'LiveKit Cloud pricing', 'https://livekit.com/pricing'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '是开发包，不是装上就能开会的软件',
        labelEn: 'A toolkit, not a ready-made meeting app',
        detail: '会议界面、登录和权限要自己的开发团队做。官方的会议示例 LiveKit Meet 是开源的，但 README 只讲了本地开发，没讲生产部署。Egress 里的 Chrome 默认关着沙箱，要打开得自己加配置和 seccomp 规则。',
        detailEn: 'The meeting interface, login and permissions are for your own developers to build. The official sample app, LiveKit Meet, is open source, but its README only covers local development, not production. The Chrome inside Egress runs with its sandbox off by default; turning it on takes an extra setting and a seccomp profile.',
        sources: [
          src('LiveKit Meet', 'LiveKit Meet', `${GH}livekit-examples/meet#readme`),
          src('Egress 的部署', 'Self-hosting Egress', 'https://docs.livekit.io/transport/self-hosting/egress'),
        ],
      },
    },
    needs: {
      verdict: 'caution',
      label: '至少 LiveKit Server 和 Redis；要录制或直播再加 Egress',
      labelEn: 'At least LiveKit Server and Redis; add Egress to record or live-stream',
      detail: 'LiveKit Server 必装，负责房间和音视频转发。Redis 生产环境推荐，装 Egress 就必须有，两边要连同一个。Egress 负责把会议录成 MP4 或 HLS，或者用 RTMP 推到 YouTube Live、Twitch 这类平台直播，录好的文件要一个 S3、Azure 或谷歌云的存储桶。另外还要一个自己的域名。Ingress（把外面的 RTMP 推流接进房间）和 Agents（AI 语音对话）按需要再装，只开会用不上。',
      detailEn: 'LiveKit Server is required: it runs the rooms and routes the media. Redis is recommended for production and required once you add Egress; both must use the same one. Egress records meetings to MP4 or HLS, or live-streams them over RTMP to platforms like YouTube Live and Twitch; recordings need an S3, Azure or Google Cloud bucket. You also need a domain of your own. Ingress (bringing outside RTMP streams into a room) and Agents (voice AI) are optional and not needed for meetings alone.',
      sources: [
        src('Server 部署说明', 'Server deployment guide', 'https://docs.livekit.io/transport/self-hosting/deployment'),
        src('Egress 介绍', 'Egress overview', 'https://docs.livekit.io/transport/media/ingress-egress/egress'),
        src('Egress 的部署', 'Self-hosting Egress', 'https://docs.livekit.io/transport/self-hosting/egress'),
      ],
    },
    checkedAt: '2026-10-16',
    confirmed: true,             // 作者 2026-10-16 确认
  },

  // 通用业务软件（工作流自动化、CRM、开票收款）。2026-11-04 按仓库许可证原文、提交记录、官方部署文档和价格页起草，没有亲自部署；作者当天确认上线。
  {
    id: 'n8n',
    name: 'n8n',
    logo: '/oss/logos/n8n.png',
    use: 'automation',
    industries: [],
    what: '把软件接口、定时任务和 AI 步骤连成自动流程的工具。社区版可免费自建供内部使用，Business 每月 667 欧元，按年计费。报价核验于 2026 年 11 月 19 日。',
    whatEn: 'A node-based workflow automation platform that chains app APIs, webhooks, schedules and AI steps into automated flows. Source-available (fair-code) rather than OSI open source, with a free self-hosted Community edition.',
    repoUrl: `${GH}n8n-io/n8n`,
    homepage: 'https://n8n.io/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: '内部自用可以，不能做成付费服务卖给别人',
        labelEn: 'Internal business use only; no paid hosting or resale',
        short: '限内部用',
        shortEn: 'Internal only',
        detail: '主仓库采用 Sustainable Use License 1.0，带 .ee 后缀的目录另有企业版协议。机构可在自己的实例里替客户搭建并运行流程。客户可以接收结果或连接自己的账户，只有机构成员能编辑流程。外部客户能通过网页、API 或 AI 代理配置流程时，需要商业许可，托管和贴牌服务也需要商业许可。须保留版权声明。',
        detailEn: 'The Sustainable Use License 1.0 covers the core, with a separate Enterprise license for .ee code. An agency may build and run workflows on its own instance for clients. Clients can receive outputs or connect their accounts while the agency alone edits the workflow logic. A commercial license is required when external clients can configure workflows through any interface, API, or agent, or when the agency offers hosting or white-labels n8n. Keep copyright notices intact.',
        sources: [license(`${GH}n8n-io/n8n/blob/master/LICENSE.md`), src('官方许可问答', 'Official license FAQ', 'https://support.n8n.io/article/can-i-use-your-license-for-my-use-case')],
      },
      alive: alive('2026-11-19', 'n8n-io/n8n', false, '2026-11-19'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '单容器一条 Docker 命令就能在 5678 端口跑起来（默认用 SQLite）；正式上线官方提供 Docker Compose 模板，建议换用 PostgreSQL 并配好反向代理和 HTTPS。官方 Docker Compose 部署指南写的 2 核 CPU、4 GB 内存，针对的是包含 AI Assistant sandbox-runner-1（Docker-in-Docker，开发/测试用途）容器的整套栈；即便不跑这个容器，我们仍建议生产环境给 4 GB，为 Node.js + Postgres + Queue Mode 留余量。我们在 2026-11-19 于本地 Windows 主机实跑 n8n 2.35.0（2026-08-11 发布，截至 2026 年 11 月已有更新的 2.48.x 稳定版；Node.js v22.23.1 + 内置 JS Task Runner 双进程，读取 Windows 内存计数器）测得：空载工作集 395 MB，跑完 6 次共 22,500 条 JSON Webhook 批处理后升至 491 MB（+96 MB；私有提交口径为 413 → 505 MB，+92 MB），SQLite 迅速涨至 5.3 MB。',
        detailEn: 'A single Docker command starts n8nio/n8n on port 5678 using SQLite by default. For production, official Docker Compose templates pair it with PostgreSQL behind a reverse proxy and HTTPS. The official Docker Compose guide lists 2 vCPUs and 4 GB of RAM for a stack that includes the AI Assistant sandbox-runner-1 Docker-in-Docker container (dev/test); even without it we still recommend 4 GB in production for Node.js + Postgres + Queue Mode headroom. In our 2026-11-19 hands-on run of n8n 2.35.0 (released 2026-08-11; newer 2.48.x stable releases exist as of Nov 2026) on a local Windows host (Node.js v22.23.1 + internal JS Task Runner, Windows memory counters), idle working set sat at 395 MB before any database or reverse proxy and rose to 491 MB (+96 MB) after six webhook batches totaling 22,500 JSON items; on the private-commit counter the same climb was 413 → 505 MB (+92 MB). SQLite grew to 5.3 MB.',
        sources: [
          src('Docker Compose 安装', 'Docker Compose guide', 'https://docs.n8n.io/deploy/host-n8n/install-options/install-using-docker-compose'),
          src('Docker 安装', 'Docker guide', 'https://docs.n8n.io/deploy/host-n8n/install-options/install-with-docker'),
          src('PostgreSQL 模板', 'Docker Compose with Postgres', `${GH}n8n-io/n8n-hosting/tree/main/docker-compose/withPostgres`),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '社区版自建免费，Business 每月 667 欧元（按年计费）',
        labelEn: 'Free Community edition. Business is €667/month billed annually',
        short: '团队版贵',
        shortEn: 'Paid tiers',
        detail: '自己部署社区版免费，不限工作流数量、执行次数和用户数，生产环境建议至少 2 核、4 GB 内存。2026 年 11 月 19 日核对的官网欧元报价，自建 Business 每月 667 欧元，适用于 100 人以下公司，含每月 40,000 次执行；员工少于 20 人的公司可申请 Startup Plan，自建 Business 五折（约每月 333.50 欧元）。官方云 Starter 和 Pro 分别每月 20 和 50 欧元，含 2,500 和 10,000 次工作流执行。以上均按年计费，Enterprise 另行报价。注意：S3 等外部二进制存储属于付费授权功能，社区版 Queue Mode 应使用默认的 database 存储或共享 NFS 卷。',
        detailEn: 'Self-hosting Community is free with unlimited workflows, executions and users; we recommend at least 2 vCPUs and 4 GB of RAM in production. The official euro prices checked on November 19, 2026 were €667 per month for self-hosted Business (under 100 employees, 40,000 monthly workflow executions) — companies under 20 staff can apply for the Startup Plan at 50% off self-hosted Business (about €333.50/month) — and €20 or €50 per month for Cloud Starter and Pro (2,500 or 10,000 monthly executions). Those rates are billed annually. Enterprise is quoted separately. Note that S3/external binary storage is a paid-license feature; Community Queue Mode should keep the default database binary storage or a shared NFS volume.',
        sources: [
          src('价格', 'Pricing', 'https://n8n.io/pricing/'),
          src('Docker Compose 安装', 'Docker Compose guide', 'https://docs.n8n.io/deploy/host-n8n/install-options/install-using-docker-compose'),
          src('外部二进制存储', 'External binary storage', 'https://docs.n8n.io/deploy/host-n8n/configure-n8n/scaling/use-external-storage'),
          src('队列模式', 'Queue mode', 'https://docs.n8n.io/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '社区版不能在成员间共享流程和凭据，也没有 SSO 和 Git',
        labelEn: 'Community omits workflow sharing, SSO and Git version control',
        detail: '官方的社区版功能说明写明：社区版没有项目（Projects）和跨人共享——一条工作流或一套账号凭据只有实例所有者和创建者本人能看能改，多人协作很不方便。单点登录（SAML / LDAP）、多环境隔离、Git 版本控制与全局变量需升级 Business（€667/月按年计费）；外部密钥库（External secrets）、日志流推送和多主节点高可用则仅限联系销售报价的 Enterprise 企业版（多 Worker 队列模式社区版可用）。另外，文件夹整理、编辑器里固定调试数据等三项免费功能，要先在后台填邮箱领一个免费的社区版激活码才打开。',
        detailEn: 'According to the official Community edition feature list, Community leaves out Projects and workflow or credential sharing: only the instance owner and the person who created a workflow or credential can access it. SSO (SAML / LDAP), environments, Git version control and custom variables require paid Business (€667/mo annual); external secrets, log streaming and multi-main high availability are Enterprise-only (contact sales; queue mode with workers is included in Community). Folders, debug data pinning and custom execution data are free, but require registering an email address for a free Community license key.',
        sources: [
          src('社区版功能范围', 'Community edition features', 'https://docs.n8n.io/deploy/host-n8n/community-edition-features'),
          src('价格', 'Pricing', 'https://n8n.io/pricing/'),
        ],
      },
    },
    handsOn: true,
    checkedAt: '2026-11-19',
    confirmed: true,             // 作者 2026-11-04 确认；2026-11-19 完成 n8n 2.35.0 实跑核验与截图点亮 handsOn
  },
  {
    id: 'twenty',
    name: 'Twenty',
    logo: '/oss/logos/twenty.png',
    use: 'crm',
    industries: [],
    what: '开源的客户管理（CRM）系统：管联系人、公司和商机，支持自定义字段和数据对象。',
    whatEn: 'An open-source CRM for contacts, companies and deals, with custom fields and data objects.',
    repoUrl: `${GH}twentyhq/twenty`,
    homepage: 'https://twenty.com/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: '可以商用，改了代码对外提供要开源',
        labelEn: 'Yes, but changes served over a network must be shared',
        detail: '核心代码是 AGPL-3.0，带 @license Enterprise 标记的文件归官方商业协议（要买付费订阅），SDK 和界面组件包是 MIT。许可证里专门加了一条“应用例外”：通过 REST / GraphQL 接口、Webhook 或 SDK 开发自己的闭源扩展和外部集成，不触发 AGPL 传染；但直接修改 Twenty 本身的代码并通过网络给员工或客户使用，仍要按 AGPL-3.0 提供修改后的源码。',
        detailEn: 'The core is AGPL-3.0, while files marked @license Enterprise fall under Twenty’s commercial license (requiring a paid subscription) and SDK/UI packages are MIT. An explicit Twenty Application Exception under AGPLv3 Section 7 lets you build proprietary apps and integrations over Twenty’s REST/GraphQL APIs, webhooks and SDKs without triggering copyleft; modifying Twenty itself and serving users over a network still requires offering your modified source.',
        sources: [license(`${GH}twentyhq/twenty/blob/main/LICENSE`)],
      },
      alive: alive('2026-11-04', 'twentyhq/twenty', false, '2026-11-04'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '官方有一键安装脚本，也可以直接跑 Docker Compose，一套拉起 4 个服务：主服务（server）、后台任务（worker）、PostgreSQL 和 Redis。官方文档写明机器内存至少要 2 GB，低于 2 GB 进程会崩溃。上线前要配好 SERVER_URL、生成随机的 ENCRYPTION_KEY，并且数据库密码不能带 @、/、#、% 这类特殊字符，否则连接串解析会报错。',
        detailEn: 'There is a one-line install script as well as an official Docker Compose stack running four services: server, worker, PostgreSQL and Redis. The docs state a hard minimum of 2 GB of RAM (processes crash below that). Before going live you set SERVER_URL, generate a random ENCRYPTION_KEY, and keep special URL characters (@, /, #, %) out of PG_DATABASE_PASSWORD so the unencoded database URL parses cleanly.',
        sources: [
          src('Docker Compose 安装', 'Docker Compose guide', 'https://docs.twenty.com/developers/self-host/capabilities/docker-compose'),
          src('Compose 配置文件', 'docker-compose.yml', `${GH}twentyhq/twenty/blob/main/packages/twenty-docker/docker-compose.yml`),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '基础版自建免费，行级权限和 SSO 按人收费',
        labelEn: 'Free Pro tier when self-hosted; SSO and row permissions are per user',
        short: '高级功能收费',
        shortEn: 'Paid tiers',
        detail: '自己部署的基础档（Pro）免费，不限用户数、数据对象和记录条数，最多建 5 个工作区，带字段级的自定义角色权限，钱只花在至少 2 GB 内存的服务器上。2026 年 11 月官网标价：自托管要行级权限和单点登录，需订 Organization 档，按年付每用户每月 19 美元（月付 25 美元）；大型企业版每年 50,000 美元起。不想自己运维，官方托管的 Twenty Cloud 按年付是 Pro 每用户每月 9 美元（月付 12 美元）、Organization 每用户每月 39 美元（月付 51 美元）。',
        detailEn: 'Self-hosting the Pro tier is free for unlimited users, objects and records (up to 5 workspaces, with field-level custom roles); you only pay for a 2 GB+ RAM server. List prices in November 2026: adding row-level permissions and SSO on a self-hosted install requires the Organization plan at $19 per user a month billed yearly ($25 monthly), with Enterprise starting at $50,000 a year. Official Twenty Cloud hosting is $9 per user a month billed yearly ($12 monthly) for Pro and $39 per user a month billed yearly ($51 monthly) for Organization.',
        sources: [
          src('价格', 'Pricing', 'https://twenty.com/pricing'),
          src('Docker Compose 安装', 'Docker Compose guide', 'https://docs.twenty.com/developers/self-host/capabilities/docker-compose'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '免费自建管不到“销售只看自己的客户”，丢了密钥没法恢复',
        labelEn: 'Free self-hosting lacks row-level permissions; losing ENCRYPTION_KEY breaks stored secrets',
        detail: '免费自建档的权限只到“字段级”（比如不让某角色改某个字段），做不到“行级权限”（比如销售甲看不见销售乙跟进的商机和客户）——这在多人销售团队里往往是刚需，和 SAML / OIDC 单点登录、自定义 AI 模型一样锁在每用户每月 19 美元的付费档里。另外，部署时设的 ENCRYPTION_KEY 必须自己备份好，一旦丢失，数据库里加密存的邮箱授权和密钥就全部作废。',
        detailEn: 'The free self-hosted tier stops at field-level permissions: hiding specific deals or contacts between sales reps requires row-level permissions, which — along with SAML / OIDC SSO and custom AI models — sits in the paid $19/user/month Organization plan. Back up your ENCRYPTION_KEY safely as well: losing it permanently breaks encrypted OAuth tokens and secrets stored in the database.',
        sources: [
          src('价格', 'Pricing', 'https://twenty.com/pricing'),
          src('Docker Compose 安装', 'Docker Compose guide', 'https://docs.twenty.com/developers/self-host/capabilities/docker-compose'),
        ],
      },
    },
    checkedAt: '2026-11-04',
    confirmed: true,             // 作者 2026-11-04 确认
  },
  {
    id: 'invoiceninja',
    name: 'Invoice Ninja',
    logo: '/oss/logos/invoiceninja.png',
    use: 'invoicing',
    industries: [],
    what: '给小团队和自由职业者用的开票与收款系统：发报价单和账单、周期扣款，客户在自己的付款页上查账付款。源码公开（ELv2），不是标准开源。',
    whatEn: 'Invoicing and billing for small businesses and freelancers: quotes, invoices, recurring billing and a client payment portal. Source-available under ELv2 rather than OSI open source.',
    repoUrl: `${GH}invoiceninja/invoiceninja`,
    homepage: 'https://invoiceninja.com/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: '自己公司用可以，不能做成托管服务卖给别人',
        labelEn: 'Yes for your own business; no competing SaaS hosting',
        short: '禁做托管',
        shortEn: 'No SaaS',
        detail: '采用 Elastic License 2.0（ELv2，源码开放协议，不是 OSI 标准开源协议）。自己公司部署来给客户开票收款、修改代码内部使用都免费允许；官方的许可说明还明确允许主机商或 IT 服务商替客户安装独立的实例。不能做的是：把它包装成托管 SaaS 服务对外售卖、作为付费 SaaS 的附加功能提供、绕过许可证密钥校验，或者不买去品牌授权就删改界面和账单上的版权标识。',
        detailEn: 'Licensed under Elastic License 2.0 (ELv2, source-available rather than OSI open source). Running and modifying it for your own business is free, and the official license FAQ explicitly allows web hosts and IT providers to install isolated instances for clients. You cannot offer it as a managed SaaS, bundle it into a commercial SaaS product, circumvent license-key checks, or strip Invoice Ninja branding without a white-label license.',
        sources: [
          license(`${GH}invoiceninja/invoiceninja/blob/v5-stable/LICENSE`),
          src('许可说明', 'License FAQ', 'https://invoiceninja.github.io/docs/legal/license'),
        ],
      },
      alive: alive('2026-11-02', 'invoiceninja/invoiceninja', false, '2026-11-04'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '官方维护了 Docker Compose 仓库（含应用、Nginx 和 MySQL / MariaDB），也有命令行安装工具 INmanage。裸机安装要 PHP 8.2、MySQL 5.7+ 或 MariaDB 10.3+、Nginx 或 Apache，并配一条每分钟跑一次的 Laravel 定时任务（schedule:run）来发周期账单和催款邮件。两个容易踩的安装坑：它必须装在域名或子域名的根目录下，不支持 /ninja 这样的子目录；直接 git clone 下来没有编译好的前端界面，正式安装要用官方发布的压缩包或 Docker 镜像。',
        detailEn: 'Official Dockerfiles and a Docker Compose stack (app, Nginx and MySQL / MariaDB) are maintained alongside the INmanage CLI installer. Bare-metal setup needs PHP 8.2, MySQL 5.7+ or MariaDB 10.3+, Nginx or Apache, and a per-minute Laravel cron job (schedule:run) for recurring invoices and reminders. Watch two install traps: it must sit at the root of a domain or subdomain (subdirectories like /ninja are unsupported), and git clone lacks the prebuilt React admin UI — use the release tarball or Docker image instead.',
        sources: [
          src('安装文档', 'Self-host installation', 'https://invoiceninja.github.io/docs/self-host/self-host-installation'),
          src('官方 Docker 仓库', 'Official Dockerfiles', `${GH}invoiceninja/dockerfiles`),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '自建基础开票全免，白标授权每年 40 美元（去品牌 + 电子发票）',
        labelEn: 'Core invoicing free when self-hosted; $40/yr white-label key removes branding and enables e-invoicing',
        short: '白标年付',
        shortEn: '$40/yr WL',
        detail: '自己部署基础开票功能 100% 免费，官方托管版里的 Pro 和企业版功能在自建包里开放，不限客户数、账单数和员工账号数，也自带不限人数的通用 OIDC 单点登录。官方收费项是白标（White Label）LICENSE_KEY：每套自建实例每年 40 美元（2026 年 1 月 1 日起从 30 美元上调至 40 美元），去掉发给客户的 PDF 账单和付款门户上的“Created by Invoice Ninja”标识，同时也是开启电子发票（e-invoicing）所需的授权。不想自己管服务器，官方托管版最多 5 个客户免费；Ninja Pro 每月 14 美元（年付 140 美元，1 个用户、不限客户数），Enterprise 按人数从每月 18 美元（1–2 人，年付 180 美元）到每月 300 美元（51–100 人）。',
        detailEn: 'Basic invoicing is 100% free when self-hosted: Pro and Enterprise hosted features are unlocked with unlimited clients, invoices and team users, plus built-in generic OIDC sign-in with no user cap. The paid add-on is a $40-a-year White-Label LICENSE_KEY per self-hosted install (raised from $30 on January 1, 2026): it removes “Created by Invoice Ninja” from client-facing PDFs and payment portals and is also the license that enables e-invoicing. Official hosted plans are free up to 5 clients, $14 a month ($140 a year) for 1-user Ninja Pro with unlimited clients, and $18 to $300 a month ($180 to $3,000 a year) for multi-user Enterprise tiers.',
        sources: [
          readme('invoiceninja/invoiceninja'),
          src('去品牌说明', 'White-labeling docs', 'https://invoiceninja.github.io/docs/self-host/self-host-white-labeling'),
          src('托管版价格', 'Hosted pricing', 'https://invoiceninja.com/pricing-plans/'),
          src('2026 价格调整公告', 'Jan 2026 pricing update', 'https://invoiceninja.com/pricing-update-january-1-2026/'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '买了去品牌授权，员工后台和内部通知邮件仍带官方名字',
        labelEn: 'Even with a white-label key, the admin app keeps Invoice Ninja branding',
        detail: '官方的去品牌文档专门提醒：每年 40 美元的 White Label 只去掉面向客户看的 PDF 账单、邮件和付款门户上的标识，员工自己登录的管理后台和发给管理员的通知邮件里仍然保留 Invoice Ninja 标志（为防未授权贴牌转售）。另外，如果你以前用过老的 v4 版本，v5 是重写的架构，不能原地升级，必须装新实例再迁数据。',
        detailEn: 'The official white-label docs note that the $40/year license only removes branding on client-facing PDFs, client emails and the payment portal — the staff admin interface and admin notification emails still carry Invoice Ninja branding by design. Also note that v5 is a ground-up rewrite and cannot be upgraded in place from v4.x.',
        sources: [
          src('去品牌说明', 'White-labeling docs', 'https://invoiceninja.github.io/docs/self-host/self-host-white-labeling'),
          src('安装文档', 'Self-host installation', 'https://invoiceninja.github.io/docs/self-host/self-host-installation'),
        ],
      },
    },
    checkedAt: '2026-11-04',
    confirmed: true,             // 作者 2026-11-04 确认
  },
  {
    id: 'cal-com',
    name: 'Cal.com',
    logo: '/oss/logos/cal-com.png',
    use: 'scheduling',
    industries: [],
    what: '面向个人和团队的预约与日程排期平台。主商业仓库已闭源，公开 MIT 仓库 cal.diy 仅建议个人非生产使用；Teams 托管版年付每用户每月 12 美元。',
    whatEn: 'Appointment scheduling for solo operators and teams. Main commercial codebase moved closed-source; public MIT repo cal.diy is strictly recommended for personal use while Cal.com Cloud Teams lists at $12/user/mo.',
    repoUrl: `${GH}calcom/cal.diy`,
    homepage: 'https://cal.com/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: 'MIT 仅剩个人自建仓库，团队功能闭源',
        labelEn: 'MIT cal.diy is personal only; team features are closed',
        short: '社区版受限',
        shortEn: 'Split repo',
        detail: '公开仓库 calcom/cal.diy 采用 MIT 许可（允许个人与企业使用或修改），但官方 README 明文警告“严格建议用于个人、非生产用途”，Teams 多人轮询、Routing Forms、Workflows 和 SAML SSO 已从公开分支拆出并在闭源商业产品 Cal.com Cloud / Enterprise 中提供。',
        detailEn: 'The public repository calcom/cal.diy carries an MIT License, allowing modification and deployment. However, its official README warns that cal.diy is “strictly recommended for personal, non-production use,” while commercial Teams, Organizations, Routing Forms, Workflows and SAML SSO sit in the closed-source Cal.com platform.',
        sources: [
          license(`${GH}calcom/cal.diy/blob/main/LICENSE`),
          readme('calcom/cal.diy'),
        ],
      },
      alive: alive('2026-11-13', 'calcom/cal.diy', false, '2026-11-15'),
      deploy: {
        verdict: 'caution',
        label: '中等',
        labelEn: 'Moderate',
        detail: '自建 cal.diy 需 Node.js >=18、PostgreSQL >=13 和 Yarn（可用 yarn dx 或 Docker 起库），配置 NEXTAUTH_SECRET 与 CALENDSO_ENCRYPTION_KEY，并逐一申请 Google/Microsoft 日历、Zoom 和 Stripe 的 OAuth 凭据。',
        detailEn: 'Self-hosting cal.diy requires Node.js >=18, PostgreSQL >=13, Yarn (or Docker for local database), random NEXTAUTH_SECRET and CALENDSO_ENCRYPTION_KEY secrets, plus manual OAuth app credentials for Google/Microsoft calendars, Zoom and Stripe.',
        sources: [
          readme('calcom/cal.diy'),
          src('自托管安装文档', 'Self-hosting installation', 'https://cal.com/docs/self-hosting/installation'),
        ],
      },
      cost: {
        verdict: 'good',
        label: '云端个人版 0 美元，Teams 年付每用户每月 12 美元',
        labelEn: 'Free solo Cloud plan; Teams $12/user/month billed annually',
        short: '个人免费',
        shortEn: '$0 solo',
        detail: '自建 cal.diy 软件免费（仅付 VPS 与数据库成本）。2026 年 11 月 Cal.com Cloud 官网标价：Individuals 个人版 0 美元/月（不限预约类型、多日历、Workflows 与 Stripe 收款）；Teams 按年付每用户每月 12 美元（月付 15 美元）；Organizations 按年付每用户每月 28 美元（月付 37 美元，含 SAML SSO 与 SCIM）。',
        detailEn: 'Self-hosting cal.diy has zero license fees beyond your Linux VPS and Postgres database. Cal.com Cloud pricing (checked November 15, 2026): Individuals $0/month (unlimited event types, multiple calendars, workflows, Stripe), Teams $12/user/month billed annually ($15 monthly), and Organizations $28/user/month billed annually ($37 monthly, adding SAML SSO and SCIM).',
        sources: [
          src('官方定价', 'Pricing', 'https://cal.com/pricing'),
          readme('calcom/cal.diy'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '不要指望靠自建 MIT 版免费跑多人轮询排班和 SSO',
        labelEn: 'Do not plan a production team rollout around self-hosted cal.diy',
        detail: '很多旧帖子仍以为自建 Cal.com 就能免费拿到 Teams 轮询和企业排班。实际上自建 cal.diy 缺少团队管理、路由表单与 SSO 且官方不建议上生产；需要多人轮询排班、合规 SLA 或 SAML SSO 时，通常更划算的做法是直接上每用户 12–28 美元的官方云或谈企业私有化授权。',
        detailEn: 'Many older guides assume self-hosting Cal.com unlocks free team scheduling. Today cal.diy omits multi-team routing, enterprise SSO and managed workflows, and the README explicitly advises using hosted Cal.com or licensed on-prem access for commercial workloads.',
        sources: [
          readme('calcom/cal.diy'),
          src('官方定价', 'Pricing', 'https://cal.com/pricing'),
        ],
      },
    },
    checkedAt: '2026-11-15',
    confirmed: true,
  },
  {
    id: 'appsmith',
    name: 'Appsmith',
    logo: '/oss/logos/appsmith.png',
    use: 'internal-tools',
    industries: [],
    what: '连接 PostgreSQL、MongoDB、REST 与 GraphQL 接口的低代码内部后台搭建工具。社区版采用 Apache-2.0，不限自建内部人数。',
    whatEn: 'Low-code builder for internal admin panels and dashboards over SQL databases and REST/GraphQL APIs. Community edition is Apache-2.0 with unlimited self-hosted users.',
    repoUrl: `${GH}appsmithorg/appsmith`,
    homepage: 'https://www.appsmith.com/',
    facts: {
      commercial: {
        verdict: 'good',
        label: '核心可以商用',
        labelEn: 'Yes, Apache-2.0 CE',
        short: '可以',
        shortEn: 'Yes',
        detail: '核心社区版镜像 appsmith-ce 基于 Apache-2.0 协议，允许商业使用、内部修改与闭源二次封装，无传染性开源义务。注意官方 Docker 文档默认镜像拉取的是商业免费档 appsmith-ee（含后续升级付费能力），如需纯粹 Apache-2.0 需在 compose 中改成 appsmith-ce。',
        detailEn: 'The Community edition (appsmith-ce) is Apache-2.0 licensed, permitting internal commercial use, modification and white-labeling without copyleft duties. Note that official Docker docs default to the Commercial image (appsmith-ee, which starts free); switch the image tag to appsmith-ce if you want strictly Apache-2.0 code.',
        sources: [
          license(`${GH}appsmithorg/appsmith/blob/release/LICENSE`),
          src('Docker 安装文档', 'Docker guide', 'https://docs.appsmith.com/getting-started/setup/installation-guides/docker'),
        ],
      },
      alive: alive('2026-11-14', 'appsmithorg/appsmith', false, '2026-11-15'),
      deploy: {
        verdict: 'caution',
        label: '中等（需 8 GB 内存）',
        labelEn: 'Moderate (8 GB RAM)',
        detail: '官方 Docker Compose 单容器内打包了 Appsmith、MongoDB、Redis 和 PostgreSQL，部署步骤简单，但文档明确要求宿主机至少预留 8 GB 内存，且防火墙出站需放行 cs.appsmith.com。外部拆库可降低单容器内存占用。',
        detailEn: 'Official Docker Compose bundles Appsmith, MongoDB, Redis and PostgreSQL inside one container for quick startup, but requires at least 8 GB of host RAM and outbound firewall access to cs.appsmith.com. Externalizing MongoDB, Redis and Postgres reduces single-container memory demand.',
        sources: [
          src('Docker 安装文档', 'Docker guide', 'https://docs.appsmith.com/getting-started/setup/installation-guides/docker'),
        ],
      },
      cost: {
        verdict: 'good',
        label: '自建基础版免费，Business 每用户每月 15 美元',
        labelEn: 'Free self-hosted CE; Business $15/user/month',
        short: '自建免费',
        shortEn: 'Free CE',
        detail: '自建 Free / 社区版软件免费、不限用户数（花销为 8 GB 内存服务器）；Cloud Free 限 5 用户、5 工作区和 3 个 Git 仓库。2026 年 11 月官方标价：Business 每用户每月 15 美元（最多 99 用户，解锁自定义角色、审计日志、无限 Git 与去品牌）；Enterprise 每月 2,500 美元（100 用户，含 SAML/OIDC SSO 与 SCIM）。',
        detailEn: 'Self-hosting the Free/Community tier costs $0 in license fees for unlimited users (you pay for an 8 GB+ RAM VM); Cloud Free caps at 5 users, 5 workspaces and 3 Git repos. Paid plans checked November 15, 2026: Business is $15/user/month (up to 99 users, adding custom roles, audit logs and branding removal); Enterprise is $2,500/month for 100 users (adding SAML/OIDC SSO and SCIM).',
        sources: [
          src('官方定价', 'Pricing', 'https://www.appsmith.com/pricing'),
          src('Docker 安装文档', 'Docker guide', 'https://docs.appsmith.com/getting-started/setup/installation-guides/docker'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: 'SAML 单点登录与 SCIM 锁在每月 2,500 美元企业版',
        labelEn: 'SAML/OIDC SSO and SCIM sit in the $2,500/mo Enterprise tier',
        detail: '两个常被忽略的硬门槛：1) 默认一体镜像吃 8 GB 内存，小机器直接起容器易卡死；2) 免费版自带 Google SSO，但企业合规常要的 SAML / OIDC 单点登录和自动成员同步（SCIM）不在 Business（15 美元/人）里，而是只在每月 2,500 美元起（100 用户）的企业版中提供。',
        detailEn: 'Two practical constraints: (1) all-in-one Docker requires 8 GB RAM unless supporting databases are externalized; (2) while Google OAuth ships in Free, enterprise SAML / OIDC SSO and SCIM group sync are absent from the $15/user Business tier and only unlock in the $2,500/month (100-user) Enterprise plan.',
        sources: [
          src('官方定价', 'Pricing', 'https://www.appsmith.com/pricing'),
          src('Docker 安装文档', 'Docker guide', 'https://docs.appsmith.com/getting-started/setup/installation-guides/docker'),
        ],
      },
    },
    checkedAt: '2026-11-15',
    confirmed: true,
  },
  {
    id: 'papermark',
    name: 'Papermark',
    logo: '/oss/logos/papermark.png',
    use: 'data-room',
    industries: [],
    what: '带逐页阅读分析、密码保护和自定义域名的文档分享与虚拟资料室（VDR），主打替代 DocSend。核心 AGPLv3 搭配 ee 商业目录。',
    whatEn: 'Open-source document sharing and virtual data room platform with page-by-page viewer analytics and custom domains, built as a DocSend alternative under AGPLv3 + commercial ee/.',
    repoUrl: `${GH}papermark/papermark`,
    homepage: 'https://www.papermark.com/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: 'AGPLv3 + ee 商业目录双协议',
        labelEn: 'AGPLv3 core + commercial ee/ directory',
        short: 'AGPL+商业',
        shortEn: 'AGPL + ee/',
        detail: '仓库根目录 LICENSE 声明双轨制：ee/ 与 app/(ee) 目录受商业协议 ee/LICENSE.md 约束；其余部分采用 AGPLv3。未修改核心代码直接部署内部使用可行，但若修改 AGPL 部分代码并对外部访客提供网络访问，需向用户公开改动源码。',
        detailEn: 'The repository LICENSE sets a dual split: everything under ee/ and app/(ee) is governed by the commercial ee/LICENSE.md, while the remaining codebase is under AGPLv3. Running unmodified code avoids extra sharing duties, whereas modifying AGPL code served to external viewers triggers AGPL source disclosure.',
        sources: [
          license(`${GH}papermark/papermark/blob/main/LICENSE`),
          src('企业目录许可', 'Enterprise LICENSE', `${GH}papermark/papermark/blob/main/ee/LICENSE.md`),
          readme('papermark/papermark'),
        ],
      },
      alive: alive('2026-08-28', 'papermark/papermark', false, '2026-11-15'),
      deploy: {
        verdict: 'bad',
        label: '门槛高',
        labelEn: 'Hard',
        detail: '官方 README 没有一键打包的轻量自建脚本：除 Node.js >=18.17 和 PostgreSQL 外，还依赖外部对象存储（AWS S3 或 Vercel Blob）、Resend 邮件服务，以及通过 Python pipenv 和 tinybird-cli 推送数据源的 Tinybird 实时分析环境。',
        detailEn: 'README lists a multi-vendor architecture rather than a standalone single container: alongside Node.js >=18.17 and PostgreSQL, self-hosting depends on AWS S3 or Vercel Blob storage, Resend for emails, and provisioning Tinybird analytics pipelines via Python pipenv and tinybird-cli.',
        sources: [
          readme('papermark/papermark'),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '云端 24–99 欧元起；自建需承担多项云服务与 Tinybird',
        labelEn: 'Cloud €24–€99/mo; self-hosting adds external cloud dependencies',
        short: '云端更省心',
        shortEn: 'Cloud deps',
        detail: '自建 AGPL 核心免软件授权费，但仍需支付数据库、对象存储、Resend 和 Tinybird 用量；自建要合法启用 ee/ 目录里的白标与企业功能，需向官方单独申请 Enterprise 报价。2026 年 11 月官网云端报价（欧元，按年计费）：Free 0 欧元（1 人/50 份文档）；Pro 24 欧元/月（1 人/去官方标）；Business 59 欧元/月（含 3 人，加席 20 欧元/人，含自定义域名与防截屏）；Data Rooms Base Plus 99 欧元/月（含 3 人，加席 33 欧元/人，含动态水印、NDA 与精细权限）。',
        detailEn: 'Self-hosting avoids license fees on the AGPL core while still requiring paid/managed PostgreSQL, S3/Vercel Blob, Resend and Tinybird capacity; legally enabling the ee/ white-label and enterprise modules on your own server requires a separate Enterprise quote. Official Papermark Cloud pricing (checked November 15, 2026; annual billing): Free €0/mo (1 user, 50 docs), Pro €24/mo (1 user, custom branding), Business €59/mo (3 seats included, +€20/extra seat, custom domain & API/webhooks), and Data Rooms Base Plus €99/mo (3 seats, +€33/extra seat, NDA gating & dynamic watermarks).',
        sources: [
          src('官方定价', 'Pricing', 'https://www.papermark.com/pricing'),
          readme('papermark/papermark'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '自建拆件多，纯为省 DocSend 订阅费往往直接用托管更划算',
        labelEn: 'Heavy self-host stack vs affordable €59–€99/mo hosted plans',
        detail: '逐页停留时长统计完全建立在 Tinybird 数据管线之上，且白标与企业高级功能位于 ee/ 商业目录。小团队如果只是融资阶段想替代按人头收费的 DocSend，直接用每月 59 或 99 欧元的 Papermark Cloud 通常比自建维护 S3 + Tinybird 更省总成本。',
        detailEn: 'Page-by-page viewer analytics depend on Tinybird pipelines, and full enterprise white-labeling/SSO sits inside the commercial ee/ directory. Small fundraising or sales teams looking strictly to cut DocSend bills often save more time on Papermark Cloud (€59–€99/mo) than managing four external SaaS backends themselves.',
        sources: [
          readme('papermark/papermark'),
          src('官方定价', 'Pricing', 'https://www.papermark.com/pricing'),
        ],
      },
    },
    checkedAt: '2026-11-15',
    confirmed: true,
  },
  {
    id: 'activepieces',
    name: 'Activepieces',
    logo: '/oss/logos/activepieces.png',
    use: 'automation',
    industries: [],
    what: 'MIT 开源核心的流程与 AI 自动化工具，用 TypeScript 写插件生态，主打低门槛替代 Zapier，团队版 200 美元/月（每月 5 万积分封顶）。',
    whatEn: 'MIT-core workflow and AI automation builder with TypeScript pieces, positioned as a lower-cost team alternative to Zapier and n8n ($200/mo Team, capped at 50,000 credits/mo).',
    repoUrl: `${GH}activepieces/activepieces`,
    homepage: 'https://www.activepieces.com/',
    facts: {
      commercial: {
        verdict: 'good',
        label: '核心 MIT 可自由商用；ee 目录另有企业协议',
        labelEn: 'MIT core; commercial Enterprise license for ee/ directories',
        short: 'MIT 核心',
        shortEn: 'MIT core',
        detail: '仓库根目录 LICENSE 明确划分：packages/ee/ 与 packages/server/api/src/app/ee 目录受商业企业协议（packages/ee/LICENSE）约束，须签约生产授权；其余全部核心代码与官方社区组件采用宽松的 MIT Expat 协议，允许内部商用与修改。',
        detailEn: 'The root LICENSE cleanly separates the repo: files under packages/ee/ and packages/server/api/src/app/ee require a commercial Activepieces Enterprise subscription in production, while everything outside those directories is licensed under permissive MIT Expat terms.',
        sources: [
          license(`${GH}activepieces/activepieces/blob/main/LICENSE`),
          src('企业目录许可', 'Enterprise LICENSE', `${GH}activepieces/activepieces/blob/main/packages/ee/LICENSE`),
          src('官方许可说明', 'License docs', 'https://www.activepieces.com/docs/about/license'),
        ],
      },
      alive: alive('2026-11-19', 'activepieces/activepieces', false, '2026-11-19'),
      deploy: {
        verdict: 'caution',
        label: '中等（生产需 PG + Redis + S3）',
        labelEn: 'Moderate (PG + Redis + S3 for production)',
        detail: '个人体验可用单容器内嵌库一键启动；但官方 Production Setup 文档明确推荐拆分架构：每个并发流配 1 个 Worker（0.5 vCPU / 1 GB RAM）、每 10 个 Worker 配 1 个 App（1 vCPU / 1 GB），后端配 PostgreSQL（2 vCPU / 4 GB）、Redis（1 vCPU / 1 GB）以及强依赖同区 S3 对象存储（存放流程包与运行日志）。',
        detailEn: 'A single hobbyist Docker container with an embedded database boots quickly for testing, but the official Production Setup guide specifies dedicated Workers (0.5 vCPU / 1 GB each, concurrency 1), App nodes (1 vCPU / 1 GB per 10 workers), managed PostgreSQL (2 vCPU / 4 GB), Redis (1 vCPU / 1 GB) and mandatory same-region S3 object storage.',
        sources: [
          src('生产部署架构', 'Production Setup', 'https://www.activepieces.com/docs/install/configure-operate/production-setup'),
          src('Docker Compose 安装', 'Docker Compose guide', 'https://www.activepieces.com/docs/install/options/docker-compose'),
        ],
      },
      cost: {
        verdict: 'good',
        label: '社区版自建 0 美元；Team 200 美元/月含 25 人与 SSO（每月 5 万积分封顶）',
        labelEn: '$0 self-hosted CE; $200/mo Team tier (25 users + SSO, 50k credits/mo cap)',
        short: '团队价封顶',
        shortEn: 'Capped team tier',
        detail: '自建开源 MIT 社区版免软件许可费（无运行次数限制，仅承担服务器开销；生产环境另需 S3 对象存储）。2026 年 11 月官方定价：Cloud Free 免费（1,000 credits/月，最多 5 人）；Plus 20 美元/月（10,000 credits，最多 5 人，可自带 AI Key）；Team 200 美元/月，云端或自建（on-prem）同价（年付相当于省 2 个月，约 166.67 美元/月），含 25 个用户席位、无限项目、SSO 与标准角色权限，但每月封顶 50,000 credits，超出按每 credit 0.007 美元计费，并非无限扁平价；Ultimate 定制报价，才包含审计日志、自定义 RBAC、SCIM 与 Git Sync；白标 Embed 约 36,000 美元/年。',
        detailEn: 'Self-hosting the MIT Community edition carries $0 software license fees (only VPS/database costs, plus mandatory S3 object storage in production). Official pricing checked November 19, 2026: Cloud Free $0 (1,000 credits/mo, up to 5 users), Plus $20/mo (10,000 credits, up to 5 users, BYO AI keys), Team $200/mo on Cloud or on-prem (save 2 months billed annually ≈ $166.67/mo; 25 users, unlimited projects, SSO and standard roles) capped at 50,000 credits/mo with $0.007/credit overage — not unlimited flat. Audit logs, custom RBAC, SCIM and Git Sync need custom-quoted Ultimate, and white-label Embed runs about $36k/yr.',
        sources: [
          src('官方定价', 'Pricing', 'https://www.activepieces.com/pricing'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '多项目协作、SSO、白标嵌入位于 ee 商业目录，生产强依赖 S3',
        labelEn: 'Multi-project RBAC, SSO and white-label embed live under ee/; production requires S3',
        detail: '两项实操边界：1) 免费 MIT 社区版不含多项目隔离、SSO、审计日志与白标 Embed SDK，需要商业授权（Team $200/月覆盖 25 人标准角色与 SSO，每月 5 万积分封顶；审计日志、自定义 RBAC、SCIM 与 Git Sync 需 Ultimate 定制报价；Embed 白标约 $36k/年）；2) 生产环境 S3 对象存储是硬性依赖而非可选项，缺失会导致流程包和日志堆积在应用容器里。',
        detailEn: 'Two practical boundaries: (1) multi-project isolation, SSO, audit logs and white-label Embed SDK live under proprietary ee/ paths (Team $200/mo covers standard roles and SSO for 25 users with a 50,000-credit monthly cap; audit logs, custom RBAC, SCIM and Git Sync need custom-quoted Ultimate; Embed is about $36k/yr); (2) S3-compatible object storage is a documented hard requirement in production rather than optional.',
        sources: [
          src('企业目录许可', 'Enterprise LICENSE', `${GH}activepieces/activepieces/blob/main/packages/ee/LICENSE`),
          src('生产部署架构', 'Production Setup', 'https://www.activepieces.com/docs/install/configure-operate/production-setup'),
          src('官方定价', 'Pricing', 'https://www.activepieces.com/pricing'),
        ],
      },
    },
    checkedAt: '2026-11-19',
    confirmed: true,
  },
  {
    id: 'windmill',
    name: 'Windmill',
    logo: '/oss/logos/windmill.png',
    use: 'automation',
    industries: [],
    what: '面向工程团队的开源工作流与脚本引擎，把 Python、TypeScript、Go、Bash 与 SQL 脚本一键变成定时流、接口与内部后台。',
    whatEn: 'Developer-first workflow engine and internal app platform that turns Python, TypeScript, Go, Bash and SQL scripts into production flows and UIs.',
    repoUrl: `${GH}windmill-labs/windmill`,
    homepage: 'https://www.windmill.dev/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: 'AGPLv3 源码 + 专有企业代码；官方 CE 镜像含非公开代码',
        labelEn: 'AGPLv3 source + proprietary enterprise code; official CE builds bundle non-public code',
        short: 'AGPL+专有构建',
        shortEn: 'AGPL + proprietary',
        detail: '仓库根目录 LICENSE 声明：backend/ 与 frontend/ 源码默认采用 AGPLv3（不改代码直接运行无开源义务；修改源码并对外提供网络访问须以 AGPLv3 公开改动），各语言客户端 SDK 与 OpenFlow 规范为 Apache-2.0；凡需编译标志 enterprise 或正版许可校验触发的企业代码受专有商业许可约束。关键细节：官方发布的 ghcr.io/windmill-labs/windmill 社区版 Docker 镜像与 GitHub 二进制包含非公开的专有代码，LICENSE 对其附加了禁止转售、禁止包装再分发、禁止修改等条款；想要纯 AGPLv3 的构建，必须自己从源码编译且不开启 enterprise 开关。',
        detailEn: 'Root LICENSE defines a three-part split: backend/ and frontend/ source is AGPLv3 (no source sharing when run unmodified; network copyleft if modified), client SDKs and the OpenFlow spec are Apache-2.0, and code gated by the "enterprise" compile flag or license check is proprietary. Crucially, the official ghcr.io/windmill-labs/windmill Community Edition Docker images and GitHub release binaries contain proprietary non-public code, and the LICENSE attaches no-resale, no-wrapping and no-modification terms to them; a pure AGPLv3 build requires compiling from source without the enterprise flag.',
        sources: [
          license(`${GH}windmill-labs/windmill/blob/main/LICENSE`),
        ],
      },
      alive: alive('2026-11-19', 'windmill-labs/windmill', false, '2026-11-19'),
      deploy: {
        verdict: 'caution',
        label: '中等（仅强依赖 PostgreSQL，单 Worker 限 2 GB）',
        labelEn: 'Moderate (PostgreSQL only; 2 GB RAM per worker)',
        detail: '架构比同类简洁：核心只需 PostgreSQL（同时承担状态库与任务队列，无需另装 Redis）、Windmill Server 和 Worker 容器；官方 docker-compose.yml 为 Postgres 配置 1 GB shm_size，每个标准 Worker 容器上限设为 2048 MB（2 GB）内存，小团队推荐至少 2 核 4 GB 起步。',
        detailEn: 'Cleaner stack than Redis-based alternatives: core requires only PostgreSQL (handling both state and job queues), Windmill Server and Worker containers. Official docker-compose.yml sets shm_size: 1g on Postgres and a 2,048 MB (2 GB) memory limit per worker container; budget 2+ vCPUs and 4 GB+ RAM for small teams.',
        sources: [
          src('自托管文档', 'Self-host docs', 'https://www.windmill.dev/docs/advanced/self_host'),
          src('官方 Compose 模板', 'docker-compose.yml', `${GH}windmill-labs/windmill/blob/main/docker-compose.yml`),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '社区版 0 美元但有用量上限（内置 OAuth SSO 限 10 人，无 SAML）；自建企业版 120 美元/月起',
        labelEn: '$0 CE with caps (built-in OAuth SSO for 10 users, no SAML); Self-Hosted Enterprise from $120/mo',
        short: '免费有上限',
        shortEn: 'Free with caps',
        detail: '2026 年 11 月官网定价：Free and Open-Source 自建 0 美元/月，不限执行次数，但社区版有硬上限：最多 3 个工作区、共 50 名用户、4 个用户组、10 GiB 存储、每天 100 次邮件触发、日志最多保留 30 天；内置 OAuth SSO 最多 10 名用户，且不含 SAML、SCIM 与自定义 OAuth（需企业版）。自建 Enterprise 120 美元/月起，即 1 名 Builder（20 美元/月）+ 2 个 Worker 计算单元（100 美元/月）；10 名工程师的团队按 Builder 人头计算实际为每月 300 美元以上。企业版解锁 SAML/SCIM、无上限 SSO、审计日志、S3 分布式依赖缓存与商业授权。',
        detailEn: 'Official pricing checked November 19, 2026: Free and Open-Source self-hosting is $0/month with unlimited executions, but CE has hard caps: max 3 workspaces, 50 total users, 4 groups, 10 GiB storage, 100 email triggers/day and ≤30-day log retention; built-in OAuth SSO is capped at 10 users, with no SAML, SCIM or custom OAuth (Enterprise only). Self-Hosted Enterprise starts at $120/month = 1 builder ($20) + 2 worker compute units ($100); a 10-engineer team lands at $300+/month once every builder seat is counted. Enterprise unlocks SAML/SCIM, uncapped SSO, audit logs, S3 distributed dependency cache and a commercial license.',
        sources: [
          src('官方定价', 'Pricing', 'https://www.windmill.dev/pricing'),
          src('套餐细则', 'Plan details', 'https://www.windmill.dev/docs/misc/plans_details/'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '偏代码工程师向；SAML、SCIM、审计日志与多人协同在企业版',
        labelEn: 'Code-first learning curve; SAML, SCIM, audit logs and multiplayer IDE require EE',
        detail: '与 n8n / Activepieces 的无代码连线思路不同，Windmill 核心优势在于写真实 Python / TypeScript / SQL 脚本，非技术运营人员上手门槛更高。另外免费版的内置 OAuth SSO 只覆盖 10 名用户，SAML、SCIM、自定义 OAuth、完整审计日志、S3 依赖缓存和多人实时协同编辑（Multiplayer）仍锁定在自建企业版（$120/月起）；官方 CE 镜像本身也含专有代码。',
        detailEn: 'Unlike no-code node builders such as n8n or Activepieces, Windmill shines when engineers write real Python, TypeScript and SQL—making it steeper for non-technical ops staff. Free CE includes built-in OAuth SSO for only up to 10 users; SAML, SCIM, custom OAuth, audit logs, S3 dependency caching and multiplayer editing require Enterprise ($120+/mo), and the official CE images themselves bundle proprietary code.',
        sources: [
          src('官方定价', 'Pricing', 'https://www.windmill.dev/pricing'),
          src('自托管文档', 'Self-host docs', 'https://www.windmill.dev/docs/advanced/self_host'),
        ],
      },
    },
    checkedAt: '2026-11-19',
    confirmed: true,
  },
  // Batch-3 Open-Core 扩词包（2026-11-29 经一线核对与红队审核确认上线）
  {
    id: 'flagsmith',
    name: 'Flagsmith',
    logo: '/oss/logos/flagsmith.png',
    use: 'feature-flags',
    industries: [],
    what: '开源的特性开关（Feature Flags）、百分比灰度与远程配置平台：MIT 之外少见的 BSD-3-Clause 核心，支持无限请求自建，但 SAML SSO、RBAC 与审批流锁在私有商业 Docker 镜像中。',
    whatEn: 'Open-source feature flag and remote config platform: permissive BSD-3-Clause core with unlimited self-hosted flags, while SAML SSO, RBAC and Change Requests sit in closed Enterprise images.',
    repoUrl: `${GH}Flagsmith/flagsmith`,
    homepage: 'https://www.flagsmith.com/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: 'BSD-3-Clause 核心可自由商用；SSO / RBAC / 审计在私有商业镜像',
        labelEn: 'BSD-3-Clause core; SAML SSO, RBAC & audit logs in closed Enterprise images',
        short: 'BSD-3 + 私有镜像',
        shortEn: 'BSD-3 + private EE',
        detail: '仓库根目录 LICENSE.md 采用宽松的 BSD-3-Clause 协议，允许商业自建、修改与集成而无传染义务。但官方自建企业版文档明确：SAML 2.0、LDAP、Okta/ADFS、角色分级（RBAC）、变更审批（Change Requests）、审计日志（Audit Logs）以及 MySQL/Oracle 支持均为闭源专有代码，通过私有 Docker Hub 商业镜像（flagsmith-private-cloud / flagsmith-api-ee）交付，需采购企业授权。',
        detailEn: 'The root LICENSE.md places the core under permissive BSD-3-Clause terms with no copyleft obligation. However, official self-hosting docs specify that SAML 2.0, LDAP, Okta/ADFS, role-based access control (RBAC), Change Requests, Audit Logs and MySQL/Oracle support are proprietary closed-source modules distributed only via private Docker Hub images (flagsmith-private-cloud / flagsmith-api-ee) under a commercial Enterprise license.',
        sources: [
          license(`${GH}Flagsmith/flagsmith/blob/main/LICENSE.md`),
          src('企业版差异说明', 'Enterprise Edition docs', 'https://docs.flagsmith.com/deployment-self-hosting/enterprise-edition'),
        ],
      },
      alive: alive('2026-11-29', 'Flagsmith/flagsmith', false, '2026-11-29'),
      deploy: {
        verdict: 'caution',
        label: '中等（Docker Compose 含 PG 与 Task Processor）',
        labelEn: 'Moderate (Docker Compose: Postgres, API & Task Processor)',
        detail: '官方根目录 docker-compose.yml 拉起 4 个核心服务：postgres 数据库、migrate-db 迁移、flagsmith 主 API/控制台容器，以及后台任务 flagsmith-task-processor（高并发 SDK 轮询或分析可选加挂 Redis 与 InfluxDB）。生产小团队建议 2 核 2–4 GB 内存 Linux 主机并配 HTTPS 反向代理。',
        detailEn: 'Official root docker-compose.yml runs four services: postgres, migrate-db, the main flagsmith API/UI container, and flagsmith-task-processor (optional Redis caching or InfluxDB/Postgres analytics at high SDK polling rates). Budget 2+ vCPUs and 2–4 GB RAM behind HTTPS.',
        sources: [
          src('Docker 部署文档', 'Docker deployment docs', 'https://docs.flagsmith.com/deployment-self-hosting/hosting-guides/docker'),
          src('Compose 配置模板', 'docker-compose.yml', `${GH}Flagsmith/flagsmith/blob/main/docker-compose.yml`),
        ],
      },
      cost: {
        verdict: 'caution',
        label: 'BSD-3 自建 $0 不限调用；自建企业版需询价（Cloud $40 / $250）',
        labelEn: '$0 BSD-3 self-host; on-prem EE is Contact Sales (Cloud $40 Start-Up / $250 Scale-Up)',
        short: '云 $40/$250·自建询价',
        shortEn: 'Cloud $40/$250 · EE quote',
        detail: '开源 BSD-3-Clause 核心自建 $0/月，不限功能开关、环境与 API 请求量，仅自担云主机费用；自建私有部署如要 SAML/LDAP SSO、RBAC、变更审批与审计日志必须采购 Enterprise（Contact Sales 单独报价），官网并不存在 $250/月的自建自助授权档。2026 年 11 月官方 Flagsmith Cloud 报价：Free $0/月（5 万次/月，1 人）；Start-Up 年付 $40/月（月付 $45，含 100 万次请求、3 人、定时开关 Scheduled Flags 与 2FA）；Scale-Up 年付 $250/月（月付 $300，含 500 万+请求、5 人起至 20 人，超员 +$50/人/月年付或 +$60 月付，仅 Cloud 端解锁 SAML/SSO、RBAC、变更审批与审计日志），超额请求按每百万次 $50/月起加购。',
        detailEn: 'Self-hosting the BSD-3-Clause core is $0/month with unlimited flags, environments and API requests. On-prem Enterprise (for SAML/LDAP SSO, RBAC, Change Requests and Audit Logs) is Contact Sales only — there is no $250/month self-hosted self-serve tier. Official Flagsmith Cloud pricing checked November 29, 2026: Free $0/mo (50,000 requests, 1 member); Start-Up $40/mo billed yearly ($45/mo monthly; 1M requests, 3 members, includes Scheduled Flags & 2FA); Scale-Up $250/mo billed yearly ($300/mo monthly; 5M+ requests, 5 members up to 20 at +$50/member/mo yearly / +$60 monthly, unlocking SAML/SSO, RBAC, Change Requests & Audit Logs on Cloud only). Extra API calls start at $50 per million/mo.',
        sources: [
          src('官方定价', 'Pricing', 'https://www.flagsmith.com/pricing'),
          src('自建企业版说明', 'Self-hosted EE', 'https://docs.flagsmith.com/deployment-self-hosting/enterprise-edition'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '$250/月 Scale-Up 仅限官方云，自建合规 SSO 须签约；前端高轮询易耗尽云配额',
        labelEn: '$250/mo Scale-Up is Cloud-only; on-prem SSO requires Enterprise contract',
        detail: '两项实操踩坑点：1) 切勿误把 Cloud Scale-Up（年付 $250/月）当成自建私有化价格——在自有 K8s/Docker 上开启 SAML SSO、RBAC 与审批审计，只能签 Contact Sales 企业授权使用私有镜像；2) 前台高日活业务若直接拉 Flagsmith Cloud REST 接口评估开关，可能迅速烧光 5 万/100 万月调用包，建议改用 Server-side Local Evaluation 模式或把 BSD-3-Clause 开源引擎自建在应用内网中。',
        detailEn: 'Two practical boundaries: (1) Scale-Up ($250/mo annual) applies solely to Flagsmith Cloud — unlocking SAML SSO, RBAC and Audit Logs on self-hosted infrastructure requires contacting sales for private Enterprise Docker images; (2) client-heavy apps polling Cloud directly can burn through 50k–1M request caps quickly unless you run server-side Local Evaluation mode or self-host the unlimited BSD-3-Clause core.',
        sources: [
          src('官方定价', 'Pricing', 'https://www.flagsmith.com/pricing'),
          src('自建企业版说明', 'Self-hosted EE', 'https://docs.flagsmith.com/deployment-self-hosting/enterprise-edition'),
        ],
      },
    },
    checkedAt: '2026-11-29',
    confirmed: true,
  },
  {
    id: 'uptime-kuma',
    name: 'Uptime Kuma',
    logo: '/oss/logos/uptime-kuma.png',
    use: 'monitoring',
    industries: [],
    what: '极轻量的纯 MIT 开源拨测监控与状态页面板：单容器支持 HTTP/TCP/DNS/Docker 检查、自定义域名白标状态页与 90+ 通知渠道，零功能付费墙，但架构属单节点且禁挂 NFS。',
    whatEn: 'Lightweight MIT open-source uptime monitor and status page tool: single container handles HTTP/TCP/DNS checks, unlimited custom status pages and 90+ alert integrations with zero paywalls.',
    repoUrl: `${GH}louislam/uptime-kuma`,
    homepage: 'https://uptime.kuma.pet/',
    facts: {
      commercial: {
        verdict: 'good',
        label: '纯 MIT 开源可自由商用与去品牌',
        labelEn: 'MIT licensed; zero ee/ split',
        short: '纯 MIT 无暗门',
        shortEn: 'Pure MIT',
        detail: '全仓库根目录 LICENSE 采用 OSI 认可的 MIT 协议，不存在 ee/ 商业目录、功能锁或按监控项/状态页收费墙，可自由商用并配置无官方标识的自有品牌状态页。',
        detailEn: 'The entire repository ships under the OSI-approved MIT license with no ee/ split, feature gates or seat limits; commercial use and custom-branded public status pages are unrestricted.',
        sources: [
          license(`${GH}louislam/uptime-kuma/blob/master/LICENSE`),
        ],
      },
      alive: alive('2026-11-29', 'louislam/uptime-kuma', false, '2026-11-29'),
      deploy: {
        verdict: 'good',
        label: '简单（单容器 SQLite；禁挂 NFS 卷）',
        labelEn: 'Easy (single container; NFS unsupported)',
        detail: '一条 docker run 即可运行（内置 Node.js ≥ 20.4 与本地 SQLite；v2 起支持内嵌或外置 MariaDB），5 美元级的 1 核 1 GB Linux VPS 即可稳定托管上百个拨测项。官方文档加粗提醒：/app/data 数据卷严禁使用 NFS 网络文件系统，只能映射本地块存储目录。',
        detailEn: 'Starts via one docker run command (Node.js >= 20.4 + local SQLite, or MariaDB in v2) on a $5/mo 1 vCPU / 1 GB RAM VPS. The official README explicitly warns that NFS (Network File System) mounts are NOT supported for /app/data — use a local SSD volume.',
        sources: [
          readme('louislam/uptime-kuma'),
          src('Compose 模板', 'compose.yaml', `${GH}louislam/uptime-kuma/blob/master/compose.yaml`),
        ],
      },
      cost: {
        verdict: 'good',
        label: '软件永久 $0（仅 $5–$12 VPS，电话短信自接第三方网关）',
        labelEn: '$0 software forever ($5–$12 VPS + BYO SMS/voice gateway)',
        short: '纯免费自建',
        shortEn: '$0 self-hosted',
        detail: '软件本身 100% 免费（无 SaaS 托管服务），不限拨测探针数、自定义域名状态页数与 Webhook/Slack/Telegram/邮件通知；仅需一台 $5–$12/月 VPS。若需真实 PSTN 语音电话或短信叫醒值班，需自备 Twilio 等第三方网关按条付费，且建议加买第二台不同云商小主机做交叉互检。',
        detailEn: 'Software is 100% free with unlimited monitors, custom-domain status pages and 90+ notification webhooks/SMTP integrations. Ongoing spend is just a $5–$12/month Linux VPS (plus optional Twilio usage if you wire PSTN SMS/voice alerts, or a second cheap VPS for cross-instance monitoring).',
        sources: [
          readme('louislam/uptime-kuma'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '单节点无多区域仲裁、不支持 NFS、无原生电话排班与 SAML',
        labelEn: 'Single-node limits, NFS ban, no native on-call phone rotations or SAML SSO',
        detail: '四条明确工程边界：1) 官方明确警告不支持 NFS 网络盘（易损毁 SQLite）；2) 本质为单机单节点架构，无官方多地域投票仲裁集群——单台监控主机网络抖动会触发整片误报，该主机宕机本身也发不出告警，常须再配另一台独立 VPS 互监；3) 虽接 90+ Webhook/Twilio，但无开箱即用的值班轮换表与全球 PSTN 语音呼叫包；4) 无内置 SAML/OIDC SSO 与状态页邮箱订阅管理，私有状态页 SSO 须在前置反向代理外挂鉴权。',
        detailEn: 'Four engineering limits: (1) NFS volumes are explicitly unsupported; (2) single-instance architecture with no multi-region probe quorum — one VPS network blip creates false alerts, and if that VPS goes down alerts stop unless cross-monitored by a second host; (3) supports 90+ webhooks and BYO Twilio, but has no turnkey on-call shift calendar or carrier PSTN bundle; (4) local auth + 2FA only (no native SAML/OIDC SSO or status-page subscriber mailing list).',
        sources: [
          readme('louislam/uptime-kuma'),
        ],
      },
    },
    checkedAt: '2026-11-29',
    confirmed: true,
  },
  {
    id: 'directus',
    name: 'Directus',
    logo: '/oss/logos/directus.png',
    use: 'internal-tools',
    industries: [],
    what: '把 PostgreSQL / MySQL 等任意 SQL 库即时变成内部运营后台与 REST/GraphQL 数据平台；2026 年改用 MSCL-1.0-GPL 协议，Core 自建硬限 3 席位与 25 张表（无 SSO），超限跃升至 $499/月（年付）。',
    whatEn: 'Instant internal admin studio and REST/GraphQL API over any SQL database; under MSCL-1.0-GPL, free Core hard-caps at 3 seats & 25 collections with no SSO before jumping to $499/mo annual Team.',
    repoUrl: `${GH}directus/directus`,
    homepage: 'https://directus.com/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: 'MSCL-1.0-GPL：禁转售托管；$5M 营收且 50 人以下可申免',
        labelEn: 'MSCL-1.0-GPL (no competing SaaS); $0 grant if <$5M revenue & <50 staff',
        short: 'MSCL · 限 $5M/50人',
        shortEn: 'MSCL · <$5M/$0 grant',
        detail: '仓库根目录 license 文件采用 Monospace Sustainable Core License v1.0（MSCL-1.0-GPL）：允许公司内部运营、非商业教研及按项目交付给客户，但禁止以托管平台或软件本身收费形式转售与官方竞争的服务，亦禁止绕过许可证校验。年营收低于 500 万美元且总员工少于 50 人的小组织（需 12.0.0+ 版本）可申请官方 Open Innovation Grant 免费解锁，但强制启用无法关闭的遥测统计。',
        detailEn: 'Root license file uses Monospace Sustainable Core License v1.0 (MSCL-1.0-GPL): permits internal operations, education/research and client delivery builds, but forbids competing paid hosting/SaaS offerings and bypassing license gates. Organizations under $5M annual revenue and fewer than 50 employees (Directus 12.0.0+) qualify for a free Open Innovation Grant key with mandatory non-disableable telemetry.',
        sources: [
          license(`${GH}directus/directus/blob/main/license`),
          src('官方许可说明', 'Directus License', 'https://directus.com/license'),
          src('官方定价', 'Directus Pricing', 'https://directus.com/pricing'),
        ],
      },
      alive: alive('2026-11-27', 'directus/directus', false, '2026-11-29'),
      deploy: {
        verdict: 'caution',
        label: '中等（官方建议 2× 1 vCPU / 2 GB + SQL + Redis）',
        labelEn: 'Moderate (2× 1 vCPU / 2 GB recommended + external SQL + Redis)',
        detail: '官方 Self-Hosting Requirements 文档规定使用 Docker（或 Node.js 26+）搭配外部 LTS SQL 库（PostgreSQL / MySQL / MS SQL 等）与本地或 S3 对象存储；容器最低启动资源为 1× 0.25 vCPU / 512 MB 内存，官方建议生产最低规格为 2× 1 vCPU / 2 GB RAM，多实例水平扩容与缓存同步必须部署 Redis。',
        detailEn: 'Official self-hosting docs specify the Docker image (or Node.js 26+), an external SQL database (PostgreSQL, MySQL, MS SQL, etc.) and local/S3 file storage. Minimum container floor is 1x 0.25 vCPU / 512 MB RAM, recommended production minimum is 2x 1 vCPU / 2 GB RAM, and Redis is required for horizontal scaling.',
        sources: [
          src('硬件与部署要求', 'Self-Hosting Requirements', 'https://directus.com/docs/self-hosting/requirements'),
          src('自托管概览', 'Self-Hosting Overview', 'https://directus.com/docs/self-hosting/overview'),
        ],
      },
      cost: {
        verdict: 'caution',
        label: 'Core 免费限 3 席 / 25 表 / 无 SSO；Team 自建 $499/月年付',
        labelEn: 'Core $0 (3 seats, 25 collections, no SSO); Self-Hosted Team $499/mo annual',
        short: '限 3 席·升档 $499',
        shortEn: '3-seat cap · $499 jump',
        detail: '2026 年 11 月官方定价：不符合开源资助条件的常规商业团队在自建 Core（$0/月；官网云 $89/月年付、$99 月付）仅含 3 名 Studio 登录成员、25 个 Collections（数据表）、5 条 Flows 与 30 天日志留存，且彻底不含 SSO；一旦超过 3 名成员、25 张表或需接入 SSO，即跃升至 Self-Hosted Team 年付 $499/月（$5,988/年，月付 $599；官方云 $588/月年付、$698 月付），包含 10 个 SSO 席位（含 SAML/OIDC，超员 +$50/人/月）和 50 个 Collections（+$100/25 表组扩至 100）与 20 条 Flows；200+ 表、20+ 定制 SSO 席位、离线部署或关闭遥测须签 Enterprise 定制报价。年营收 <$5M 且员工 <50 人组织可申请 Open Innovation Grant 免费自建（云端纯托管费 $99/月）。',
        detailEn: 'Official pricing checked November 29, 2026: without a Grant, Self-Hosted Core ($0/mo; Cloud $89/mo annual, $99 monthly) hard-caps at 3 Studio user seats, 25 Collections (database tables), 5 Flows, 30-day activity retention and zero SSO. Passing 3 seats or 25 collections—or needing SSO—jumps to Self-Hosted Team at $499/mo billed yearly ($5,988/yr) or $599/mo monthly (Cloud $588/mo yearly, $698 monthly), covering 10 SAML/OIDC SSO seats (+$50/extra seat/mo), 50 Collections (+$100 per 25-pack up to 100) and 20 Flows; 200+ collections, custom SSO seats, offline mode or telemetry opt-out require Enterprise quotes. Organizations under $5M annual revenue and <50 staff qualify for $0 self-hosted access ($99/mo hosting-only on Cloud) via the Open Innovation Grant.',
        sources: [
          src('官方定价', 'Directus Pricing', 'https://directus.com/pricing'),
          src('许可条款', 'Directus License', 'https://directus.com/license'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '3 席 / 25 表硬上限断崖跳至 $499/月；Grant 版强开不可关闭遥测',
        labelEn: 'Hard 3-seat / 25-collection cliff triggers $499/mo jump; Grant enforces mandatory telemetry',
        detail: '三项务必提前算账的边界：1) 真实业务 SQL 库很轻易超过 Core 仅 25 张 Collection 与 3 名 Studio 操作员的硬限制（且 Core 完全不支持加 SSO），一旦公司营收过 $5M 或人数满 50 人即触发每年 $5,988（$499/月）刚性支出；2) 小团队若走 Open Innovation Grant 免付费授权，须升级 12.0.0+ 且强制上报使用遥测、无法关闭（企业级关遥测属 Enterprise 付费项）；3) 单库多 Schema 与跨容器扩展仍需外置 Redis 及兼容数据库规划。',
        detailEn: 'Three key caveats: (1) real SQL schemas and ops teams quickly exceed Core’s 25-collection and 3-Studio-seat caps (with zero SSO option), hitting the $499/mo annual ($5,988/yr) Team cliff once a business passes $5M revenue or 50 staff; (2) the free Open Innovation Grant requires Directus 12.0.0+ and forces mandatory telemetry that cannot be disabled (telemetry opt-out is Enterprise-only); (3) multi-container scaling requires Redis, and one instance does not support multiple schemas in a single database.',
        sources: [
          src('官方定价', 'Directus Pricing', 'https://directus.com/pricing'),
          src('硬件与部署要求', 'Self-Hosting Requirements', 'https://directus.com/docs/self-hosting/requirements'),
        ],
      },
    },
    checkedAt: '2026-11-29',
    confirmed: true,
  },
  // Batch-3 B-Pack 扩词包（2026-12-02 一手核验：NocoDB / Baserow / Supabase）
  {
    id: 'nocodb',
    name: 'NocoDB',
    logo: '/oss/logos/nocodb.png',
    use: 'database-tables',
    industries: [],
    what: '把 PostgreSQL / MySQL / SQLite 变成类 Airtable 多维表格工作台：免费自建含不限行数与全部 6 种视图，但 2026 年改用 Sustainable Use License v1.0，且 SAML SSO、表/字段级权限与行级权限（RLS）分锁在 $24 与 $45/席/月档。',
    whatEn: 'Open-source Airtable alternative over SQL databases: free Community self-hosting includes unlimited rows and all 6 views under Sustainable Use License v1.0, while SAML SSO, table/field ACLs and row-level security sit in $24 and $45/editor/mo tiers.',
    repoUrl: `${GH}nocodb/nocodb`,
    homepage: 'https://nocodb.com/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: 'Sustainable Use License v1.0：仅限内部商用；禁托管转售',
        labelEn: 'Sustainable Use License v1.0 (internal business use only; no competing SaaS)',
        short: 'SUL 1.0 · 仅内部用',
        shortEn: 'SUL 1.0 (internal)',
        detail: '仓库 LICENSE.md 自 2026-01-29 起改用 Sustainable Use License Version 1.0（源码可用 fair-code，非 OSI 开源）：允许用于公司自身内部业务运营及非商业个人用途，但仅允许免费非商业再分发，禁止作为商业托管 SaaS 转售或去版权署名。白标替换品牌（White Labeling）、离线激活（Airgapped）、SCIM 与 MSSQL/Oracle 数据源在所有套餐外另按付费插件向销售采购。',
        detailEn: 'Updated January 29, 2026, root LICENSE.md applies Sustainable Use License Version 1.0 (fair-code, non-OSI): free to run and modify for internal business operations or personal/non-commercial use, with redistribution restricted to free non-commercial use (no competing commercial hosting/resale). Instance-wide white labeling, SCIM, Enterprise Vaults, Compute Lite and MS SQL/Oracle connectors are paid add-ons across all tiers, Enterprise included.',
        sources: [
          license(`${GH}nocodb/nocodb/blob/develop/LICENSE.md`),
          src('自建授权文档', 'Purchasing a License', 'https://nocodb.com/docs/self-hosting/purchase-license'),
        ],
      },
      alive: alive('2026-12-02', 'nocodb/nocodb', false, '2026-12-02'),
      deploy: {
        verdict: 'good',
        label: '简单至中等（单容器可跑；付费授权强制要求 PostgreSQL）',
        labelEn: 'Easy–Moderate (single container OK; paid license requires PostgreSQL)',
        detail: '测试体验可一条 docker run 挂载 SQLite 起步；生产官方 docker-compose 模板拉起 nocodb、worker、db（PostgreSQL）与 redis 四个容器（建议 2 核 2–4 GB 内存）。关键前置条件：官方文档明确 SQLite 与 MySQL 元数据库无法激活任何自托管付费授权码，后续如需升级 Business/Scale 必须一开始就用 PostgreSQL 作为 NC_DB 主库。',
        detailEn: 'Quick tests start with one docker run command over SQLite, while official production Compose runs four services: nocodb, worker, db (PostgreSQL) and redis (budget 2 vCPUs and 2–4 GB RAM). Crucial prerequisite: official license docs state that SQLite and MySQL metadata backends cannot activate paid self-hosted license keys—start on PostgreSQL if you may ever upgrade.',
        sources: [
          readme('nocodb/nocodb'),
          src('Compose 模板', 'docker-compose.yml', `${GH}nocodb/nocodb/blob/develop/docker-compose/1_Auto_Upstall/docker-compose.yml`),
          src('授权前置条件', 'License Prerequisites', 'https://nocodb.com/docs/self-hosting/purchase-license'),
        ],
      },
      cost: {
        verdict: 'caution',
        label: 'CE 自建 $0（限 2 流/库、2 界面）；自建 Business $24/席、Scale $45/席（年付）',
        labelEn: '$0 CE (2 workflows/base, 2 interfaces); Self-Hosted Business $24/seat & Scale $45/seat annual',
        short: '$0 CE · 权限 $24/$45',
        shortEn: '$0 CE · $24/$45 EE',
        detail: '2026 年 12 月核对官网定价：1) 自建 Community $0/月，不限行数、存储与成员数（含全部 5 种基础角色与 Grid/Kanban/Gallery/Form/Calendar/Map 全部 6 种视图及行评论），但每库限 2 条 Workflows、每工作区限 2 个 Interfaces；2) 自建 Business 年付 $24/编辑席/月（月付 $30，1 席起按实际编辑数计费，无云端 9 席封顶），解锁 SAML/OIDC/OAuth SSO、表级与字段级权限、无限 Workflows/Interfaces；3) 自建 Scale 年付 $45/编辑席/月（月付 $54，3 席起），解锁行级权限（Row-Level Security）、审计日志与无限工作区；4) 官方 NocoDB Cloud 另有独特的“付满 9 席享无限用户”封顶价：Plus 年付 $12/席（$108/月封顶，限 5 万行且不支持外接数据库）、Business 年付 $24/席（$216/月封顶，限 30 万行，含 SAML SSO）；Cloud Scale（$45/席年付，3 席起）不设 9 席封顶。',
        detailEn: 'Official pricing checked December 2, 2026: (1) Self-Hosted Community is $0/mo for unlimited rows, storage and seats (all 5 workspace roles, all 6 views including Kanban/Calendar/Map, and record comments), capped at 2 workflows/base and 2 interfaces/workspace; (2) Self-Hosted Business is $24/editor/mo billed yearly ($30 monthly, from 1 seat with NO 9-seat cap), unlocking SAML/OIDC SSO, table- and field-level permissions and unlimited workflows/interfaces; (3) Self-Hosted Scale is $45/editor/mo billed yearly ($54 monthly, 3-seat minimum), adding row-level security (RLS), audit logs and unlimited workspaces; (4) NocoDB Cloud uniquely caps Plus ($12/seat yearly = $108/mo max for unlimited seats, 50k rows, no external DBs) and Cloud Business ($24/seat yearly = $216/mo max for unlimited seats, 300k rows, SAML SSO) at 9 paid seats, whereas Cloud Scale ($45/seat yearly, 3-seat min, 1M rows) bills every editor.',
        sources: [
          src('官方定价', 'NocoDB Pricing', 'https://nocodb.com/pricing'),
          src('自建授权购买', 'Purchasing a License', 'https://nocodb.com/docs/self-hosting/purchase-license'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '自建无 9 席封顶；SQLite/MySQL 禁激活授权；SCIM 与白标另收费',
        labelEn: 'No 9-seat cap on self-hosted; Postgres mandatory for licenses; SCIM & white-label cost extra',
        detail: '四条易踩的账单与工程边界：1) 官网 Cloud Plus/Business 醒目的“付 9 人享无限席位（$108/$216）”仅限云端版，自托管 Business（$24/席年付）与 Scale（$45/席年付）均按每位 Editor 逐席累加；2) 用 SQLite 或 MySQL 自建将无法填入付费许可证，生产务必用 PostgreSQL；3) 标准自托管许可证需要服务器保持外网连通校验（离线 Airgapped 仅限 Enterprise）；4) SCIM 自动同步、全局白标（White Label）与 Compute Lite 脚本沙盒在所有套餐中均为额外付费插件。',
        detailEn: 'Four operational caveats: (1) the advertised “Pay for 9 users, unlimited free users after” cap ($108 Plus / $216 Business) applies only to NocoDB Cloud—self-hosted Business ($24/editor yearly) and Scale ($45/editor yearly) bill every editor seat; (2) SQLite and MySQL deployments cannot activate paid license keys (PostgreSQL required); (3) standard self-hosted keys require ongoing outbound internet checks (airgapped keys require Enterprise); (4) SCIM, white-labeling and Compute Lite sandboxes are extra paid add-ons on every plan.',
        sources: [
          src('官方定价', 'NocoDB Pricing', 'https://nocodb.com/pricing'),
          src('许可证激活说明', 'Activating a License', 'https://nocodb.com/docs/self-hosting/license-activation'),
        ],
      },
    },
    checkedAt: '2026-12-02',
    confirmed: true,
  },
  {
    id: 'baserow',
    name: 'Baserow',
    logo: '/oss/logos/baserow.png',
    use: 'database-tables',
    industries: [],
    what: 'MIT 开源核心的在线多维数据库与应用搭建平台：自建版永久不限行数与 API 并发，但看板/日历/时间线视图与 Excel 导出在 $10/人/月 Premium，RBAC、SSO 与审计日志统一收在 $18/人/月 Advanced。',
    whatEn: 'MIT-core open-source database and no-code application builder: self-hosted Open Source never caps rows or API concurrency, while Kanban/Calendar/Timeline views sit in $10/user/mo Premium and RBAC, SSO & Audit Logs bundle into $18/user/mo Advanced.',
    repoUrl: `${GH}baserow/baserow`,
    homepage: 'https://baserow.io/',
    facts: {
      commercial: {
        verdict: 'caution',
        label: '核心 MIT 可自由商用；premium/ 与 enterprise/ 目录闭源专有',
        labelEn: 'MIT core (Baserow OSE); premium/ and enterprise/ directories are proprietary',
        short: 'MIT 核心 + 专有目录',
        shortEn: 'MIT + proprietary ee/',
        detail: '仓库根目录 LICENSE 明确拆分：除 premium/（受 premium/LICENSE 专有约束）、enterprise/（受 enterprise/LICENSE 专有约束）及 docs/（CC BY-SA 4.0）目录外，Baserow Open Source Edition（Baserow OSE）及全部前端 JS 均采用标准 MIT Expat 协议，允许内部商用与二次开发，比 NocoDB 的 SUL 1.0 更宽松。但去除公开应用“Made with Baserow”署名需 Advanced 档，实例级白标（Tool co-branding）锁在 Enterprise。',
        detailEn: 'Root LICENSE defines a clean open-core split: outside premium/ (governed by proprietary premium/LICENSE), enterprise/ (proprietary enterprise/LICENSE) and docs/ (CC BY-SA 4.0), Baserow Open Source Edition (Baserow OSE) and client-side JS ship under the permissive MIT Expat license. Removing “Made with Baserow” on published apps requires Advanced, and full instance co-branding requires Enterprise.',
        sources: [
          license(`${GH}baserow/baserow/blob/develop/LICENSE`),
        ],
      },
      alive: alive('2026-12-02', 'baserow/baserow', false, '2026-12-02'),
      deploy: {
        verdict: 'caution',
        label: '中等（提供单镜像一体包；生产 Compose 含 10 个服务）',
        labelEn: 'Moderate (all-in-one Docker image available; multi-service Compose runs 10 containers)',
        detail: '中小负载可直接用官方一体镜像 baserow/baserow 单容器启动（内置 Caddy、Django 后端、Nuxt 前端、Celery、PostgreSQL 与 Redis，或通过 DATABASE_URL / REDIS_URL 接外置库）；生产拆分的官方 docker-compose.yml 则包含 caddy、backend、web-frontend、3 个 celery worker、email-receiver、db、redis 等 10 个服务容器。因多个 Celery 异步进程常驻吃内存，建议生产预留至少 2 核 4 GB RAM，并注意 Docker 映射 0.0.0.0 端口绕过 ufw 防火墙的官方安全提醒。',
        detailEn: 'Small deployments run via the official all-in-one baserow/baserow Docker image (bundling Caddy, Django, Nuxt, Celery, Postgres and Redis, with optional external DATABASE_URL / REDIS_URL), whereas the multi-service docker-compose.yml orchestrates 10 containers (including three Celery worker services). Because Celery workers hold resident RAM per core, budget 2+ vCPUs and 4 GB+ RAM, and bind ports safely so Docker does not bypass ufw firewall rules.',
        sources: [
          src('Docker 安装文档', 'Install with Docker', 'https://baserow.io/docs/installation/install-with-docker'),
          src('多服务 Compose', 'docker-compose.yml', `${GH}baserow/baserow/blob/develop/docker-compose.yml`),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '自建 OSE $0 不限行数；Premium $10/人、Advanced $18/人（年付）',
        labelEn: '$0 Self-Hosted OSE (unlimited rows); Premium $10/user & Advanced $18/user/mo annual',
        short: '$0 OSE · $10/$18 按人',
        shortEn: '$0 OSE · $10/$18 seat',
        detail: '2026 年 12 月官网核对（自建与云端单价一致，但配额迥异）：1) 自建 Open Source 永久 $0，不限行数、存储、Webhook 与 API 并发，含 Grid/Form/Gallery 视图、应用搭建器、500 名外部应用访客与 75+ 工具 MCP Server；2) Premium 年付 $10/人/月（月付 $12），解锁看板/日历/时间线/问卷视图、行评论与着色、Excel/JSON/XML 导出、图表组件及 AI 字段；3) Advanced 年付 $18/人/月（月付 $22），一次性包含 RBAC 角色与字段级权限、SAML/OIDC SSO（含应用访客 SSO）、审计日志、去应用“Made with Baserow”徽标，且只读/评论成员免费（Free read/comment users）；4) 官方云 Free 严限每工作区 3,000 行、2 GB 与最高 10 并发 API 请求（超行 7 天禁新增）。',
        detailEn: 'Official pricing checked December 2, 2026: (1) Self-Hosted Open Source is $0 forever with unlimited rows, storage, webhooks and API concurrency, including Grid/Form/Gallery views, Application Builder, 500 external app users and MCP server (75+ tools); (2) Self-Hosted Premium is $10/user/mo billed yearly ($12 monthly), unlocking Kanban/Calendar/Timeline/Survey views, row comments, Excel/JSON/XML export, charts and AI fields; (3) Self-Hosted Advanced is $18/user/mo billed yearly ($22 monthly), bundling RBAC, field-level permissions, SAML/OIDC SSO, Audit Logs, removing “Made with Baserow” app branding, and free read/comment users; (4) Baserow Cloud caps Free at 3,000 rows/workspace (Premium 50k, Advanced 250k) and 10 concurrent API requests.',
        sources: [
          src('官方定价', 'Baserow Pricing', 'https://baserow.io/pricing'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '免费自建缺看板/日历/评论与 Excel 导出；云端限 3,000 行与 10 并发',
        labelEn: 'Free OSE lacks Kanban/Calendar/comments & Excel export; Cloud caps rows & 10 concurrent APIs',
        detail: '三项选型差异点：1) 与 NocoDB 免费送齐看板/日历和行评论不同，Baserow 免费自建版只给 Grid/Form/Gallery 三种基础视图且仅支持 CSV 导出，想要看板、日历、行评论或导 Excel 须付 $10/人/月 Premium；2) 反过来一旦需要 SSO + 审计日志 + 细粒度权限，Baserow 自建 Advanced 仅 $18/人/月（年付，且只读/评论员免费），比 NocoDB Scale（$45/席）便宜 60%；3) 官方云版限制最多 10 个并发 API 请求且超行数 7 天后锁死写入，重接口业务务必自托管。',
        detailEn: 'Three trade-offs to weigh: (1) unlike NocoDB’s free tier, Baserow’s $0 self-hosted OSE omits Kanban, Calendar, Timeline, row comments and Excel/JSON/XML export (all gated at $10/user/mo Premium); (2) conversely, when compliance mandates SSO + Audit Logs + field/role permissions on self-hosted servers, Baserow Advanced ($18/user/mo annual, with free read/comment users) undercuts NocoDB Scale ($45/editor/mo) by 60%; (3) Baserow Cloud enforces a 10-concurrent-API-request ceiling and blocks new rows 7 days after passing workspace row limits.',
        sources: [
          src('官方定价', 'Baserow Pricing', 'https://baserow.io/pricing'),
        ],
      },
    },
    checkedAt: '2026-12-02',
    confirmed: true,
  },
  {
    id: 'supabase',
    name: 'Supabase',
    logo: '/oss/logos/supabase.png',
    use: 'baas',
    industries: [],
    what: '基于 PostgreSQL 的 Apache-2.0 开源后端即服务（Auth、PostgREST、Realtime、Storage 与 Edge Functions）：零功能授权费且自建不采遥测，但默认 Compose 需跑 11 个容器、单实例仅支持单项目，且缺失分支与托管 PITR。',
    whatEn: 'Apache-2.0 open-source Postgres backend-as-a-service (Auth, Data API, Realtime, Storage & Edge Functions): $0 software license and zero telemetry when self-hosted, but default Docker Compose runs 11 containers for a single project without Cloud branching or managed PITR.',
    repoUrl: `${GH}supabase/supabase`,
    homepage: 'https://supabase.com/',
    facts: {
      commercial: {
        verdict: 'good',
        label: 'Apache-2.0 宽松开源可自由商用；自托管零遥测上报',
        labelEn: 'Apache-2.0 permissive license; self-hosted stack collects zero telemetry',
        short: '纯 Apache-2.0',
        shortEn: 'Apache-2.0',
        detail: '主仓库根目录 LICENSE 采用 OSI 批准的 Apache-2.0 宽松协议，可自由商业部署、修改和闭源分发而无传染义务；官方自托管文档同时明确声明：自建版 Supabase 不会向官方回传任何数据或采集遥测（仅本地开发用的独立 Supabase CLI 含可选遥测）。',
        detailEn: 'The root repository ships under the OSI-approved Apache-2.0 license with full commercial freedom and no copyleft obligations. Official self-hosting docs also explicitly state that self-hosted Supabase does not phone home or collect any telemetry (only the separate local-dev Supabase CLI collects optional telemetry).',
        sources: [
          license(`${GH}supabase/supabase/blob/master/LICENSE`),
          src('自托管概览与遥测说明', 'Self-Hosting Overview', 'https://supabase.com/docs/guides/self-hosting'),
        ],
      },
      alive: alive('2026-12-02', 'supabase/supabase', false, '2026-12-02'),
      deploy: {
        verdict: 'bad',
        label: '较重（默认 11 个微服务容器；最低 2 核 4 GB，推荐 4 核 8 GB+）',
        labelEn: 'Heavy (11 Docker services; min 2 vCPU / 4 GB RAM, 4+ vCPU / 8 GB+ recommended)',
        detail: '官方 docker/docker-compose.yml 默认编排 11 个常驻微服务容器（studio、api-gw、auth、rest、realtime、storage、imgproxy、meta、functions、db、supavisor）及 2 个命名数据卷（db-config、deno-cache）；如启用 Logflare 日志分析与 Vector 采集（覆盖文件）还会进一步吃高内存。官方文档要求最低 2 核 CPU / 4 GB RAM / 40 GB SSD，生产推荐 4 核+ / 8 GB+ RAM / 80 GB+ SSD，并严禁把开发用 supabase start CLI 直接暴露公网。',
        detailEn: 'Official docker/docker-compose.yml orchestrates 11 microservice containers (studio, api-gw, auth, rest, realtime, storage, imgproxy, meta, functions, db and supavisor) plus two named volumes (db-config, deno-cache), with optional Logflare + Vector analytics overrides adding further load. Official system requirements specify a 2-core / 4 GB RAM / 40 GB SSD minimum and 4+ cores / 8 GB+ RAM / 80 GB+ SSD recommended; never expose local Supabase CLI stacks directly to public traffic.',
        sources: [
          src('Docker 自托管文档', 'Self-Hosting with Docker', 'https://supabase.com/docs/guides/self-hosting/docker'),
          src('官方 11 服务 Compose', 'docker-compose.yml', `${GH}supabase/supabase/blob/master/docker/docker-compose.yml`),
        ],
      },
      cost: {
        verdict: 'caution',
        label: '自建软件 $0（8 GB VPS ~$24–$48/月）；Cloud Pro $25 起但叠加项贵',
        labelEn: '$0 self-host license (~$24–$48/mo 8 GB VPS); Cloud Pro $25/mo base + PITR/domain/SSO add-ons',
        short: '自建 $0 · 云叠加高',
        shortEn: '$0 OSS · Cloud add-ons',
        detail: '软件授权费 $0，自建成本仅为一台 4–8 GB Linux 服务器（约 $24–$48/月）与对象存储备份费。2026 年 12 月官方 Supabase Cloud 报价对照：Free $0/月（限 2 个活跃项目，无操作 1 周自动休眠暂停，5 万 MAU、500 MB 库、5 GB 流量）；Pro 基础费 $25/月（送 $10 计算抵扣金，刚好抵消 1 台 Micro 1 GB 共享实例；含 10 万 MAU、8 GB 磁盘、250 GB 流量、7 天日备），但生产刚需增购项叠加极快——自定义域名 +$10/月、PITR 按秒恢复 +$100/月起（且需升级计算规格）、Log Drain 日志外发 +$60/源/项目，而控制台 Dashboard SSO 与 SOC2 必须跳至 Team $599/月起。',
        detailEn: 'Self-hosted software is $0/mo beyond an 8 GB Linux VPS (~$24–$48/mo) and S3 backups. Official Supabase Cloud pricing checked December 2, 2026: Free $0/mo (max 2 active projects, paused after 1 week of inactivity, 50k MAU, 500 MB DB, 5 GB egress); Pro starts at $25/mo (includes $10 compute credit covering one 1 GB shared Micro instance; 100k MAU, 8 GB disk, 250 GB egress, 7-day daily backups), but production add-ons stack fast—Custom Domain +$10/mo flat, Point-in-Time Recovery (PITR) from +$100/mo, Log Drains +$60/drain/project, Dedicated 8 GB Large compute $110/mo ($100 net after credit), and Dashboard SSO + SOC2 jump to Team at $599/mo.',
        sources: [
          src('官方定价与附加包', 'Supabase Pricing', 'https://supabase.com/pricing'),
          src('Docker 自托管规格', 'Self-Hosting with Docker', 'https://supabase.com/docs/guides/self-hosting/docker'),
        ],
      },
      caveats: {
        verdict: 'caution',
        label: '自建单实例仅支持单项目，缺失分支、托管 PITR、Management API 与向量桶',
        labelEn: 'Single-project per instance; lacks Cloud branching, managed PITR, Vector Buckets & Management API',
        detail: '官方 Self-Hosting 文档白纸黑字列出的架构差异：1) 自建版一套 11 容器栈只能跑单个项目（Studio 面板不支持多组织或多项目切换，接多客户项目意味着多套 Compose 栈抢内存）；2) 云端专有能力在自建版不提供：数据库分支（Branching）、托管备份与 PITR（需自行配置 WAL-G/pgBackRest）、Analytics/Vector Buckets、ETL 以及 Management API；3) Postgres 大版本升级、TLS 反代加固与 Kong/Supavisor 密钥轮换全由团队自己兜底。',
        detailEn: 'Official self-hosting docs highlight three hard platform gaps: (1) self-hosted Supabase runs strictly as a single project per stack—Studio does not support multiple organizations or multi-project switching, so agencies running 5 apps must maintain 5 separate multi-container stacks; (2) managed features absent when self-hosting include database Branching, managed backups & PITR (bring your own WAL-G/pgBackRest), Analytics & Vector Buckets, ETL, and the Management API; (3) OS patching, reverse-proxy TLS, JWT/Kong secret rotation and Postgres major upgrades fall 100% on your team.',
        sources: [
          src('自建与云端差异说明', 'How self-hosted Supabase differs', 'https://supabase.com/docs/guides/self-hosting#how-self-hosted-supabase-differs'),
        ],
      },
    },
    checkedAt: '2026-12-02',
    confirmed: true,
  },
];

// 线上只放确认过的项目，按用途的顺序排，“全部”里同一用途的项目挨在一起
const USE_ORDER = new Map(OSS_USES.map((u, i) => [u.id, i]));
export const OSS_PROJECTS: OssProject[] = ALL_PROJECTS.filter((p) => p.confirmed || SHOW_DRAFTS).sort(
  (a, b) => (USE_ORDER.get(a.use) ?? 99) - (USE_ORDER.get(b.use) ?? 99)
);

// 用途页和项目页都在 /oss/ 下面，构建时检查 id 不重名、每个项目的用途都存在
ALL_PROJECTS.forEach((p) => {
  if (!USE_ORDER.has(p.use)) throw new Error(`Unknown use "${p.use}" on project ${p.id}`);
  if (USE_ORDER.has(p.id)) throw new Error(`Project id "${p.id}" clashes with a use page`);
});

export function ossProjectsOfUse(use: string): OssProject[] {
  return OSS_PROJECTS.filter((p) => p.use === use);
}

export function ossProjectsOfIndustry(industry: OssIndustry): OssProject[] {
  return OSS_PROJECTS.filter((p) => p.industries.some((i) => i.id === industry));
}

export function ossUse(id: string): UseCopy | undefined {
  return OSS_USES.find((u) => u.id === id);
}

export function ossIndustry(id: string): IndustryCopy | undefined {
  return OSS_INDUSTRIES.find((i) => i.id === id);
}

export function ossProject(id: string): OssProject | undefined {
  return OSS_PROJECTS.find((p) => p.id === id);
}
