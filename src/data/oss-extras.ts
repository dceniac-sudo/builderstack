import { SHOW_DRAFTS } from '@/data/drafts';

// 项目详情页上五件事之外的内容：适不适合、界面截图、直接对比。按项目 id 对应，和 oss.ts 分开放。
// 各项都各自带 confirmed：作者确认过才上线，没确认的只在本地预览里出现（NEXT_PUBLIC_SHOW_DRAFTS=1）。

// 适不适合：两句话，都要能从这个项目的五件事里找到依据。这是判断，不替作者定，起草后等作者确认。
export interface OssFit {
  considerIf: string;
  considerIfEn: string;
  lookElsewhereIf: string;
  lookElsewhereIfEn: string;
  confirmed: boolean;
}

// 界面截图：只放真实页面的截图（官方演示站或官方文档），不放生成的示意图。文件在 public/oss/shots/ 下。
export interface OssShot {
  src: string;
  width: number;
  height: number;
  alt: string;
  altEn: string;
  caption: string;             // 截的是什么、从哪里截的、哪天截的
  captionEn: string;
  sourceUrl: string;           // 截图的出处，读者可以自己点过去看
  sourceLabel: string;
  sourceLabelEn: string;
  confirmed: boolean;
}

// 直接对比：只给搜索里真有人搜“A vs B”的项目对写，内容全部来自两边已确认的五件事，不加新事实。
export interface OssComparison {
  otherId: string;
  heading: string;
  headingEn: string;
  pickThis: string;
  pickThisEn: string;
  pickOther: string;
  pickOtherEn: string;
  confirmed: boolean;
}

export interface OssExtras {
  fit?: OssFit;
  shot?: OssShot;
  comparisons?: OssComparison[];
}

// “适不适合”都是 Claude 2026-10-13 按各项目的五件事起草的，作者当天逐条看过，全部确认。
// 作者的说法是这些都来自以前确认过的内容：只是把已确认的五件事换个说法，不用再单独找他确认；写进了新的判断或新的事实才需要。
const ALL_EXTRAS: Record<string, OssExtras> = {
  moodle: {
    fit: {
      considerIf: '想把课程、作业、测验和成绩放在一套系统里。团队里有人能维护 Web 服务器、PHP 和数据库就自己部署；没有的话，750 人以内可以用官方托管的 MoodleCloud。',
      considerIfEn: 'You want courses, assignments, quizzes and grades in one system. Self-host it if someone on your team can run a web server, PHP and a database; if not, Moodle’s own MoodleCloud covers up to 750 users.',
      lookElsewhereIf: '没人能维护服务器，却要装插件或者超过 750 人：MoodleCloud 不能装插件，最高一档 750 人。打算用 Moodle 这个名字对外卖托管、培训、技术支持的，也别选。',
      lookElsewhereIfEn: 'Nobody can maintain a server, yet you need plugins or more than 750 users: MoodleCloud allows no plugins and tops out at 750. Also skip it if you plan to sell hosting, training or support under the Moodle name.',
      confirmed: true,
    },
    // 2026-10-13 截自 Moodle 官方演示站的 Digital Literacy 课程页。2026-10-16 核对了 Moodle 的商标条款（只限制暗示背书、用进名称和域名等，没提截图），作者当天确认上线。
    shot: {
      src: '/oss/shots/moodle.jpg',
      width: 1280,
      height: 800,
      alt: 'Moodle 的课程页：左边是章节目录，右边是各项学习活动和完成情况。',
      altEn: 'A course page in Moodle: a section list on the left, activities with completion status on the right.',
      caption: 'Moodle 5.3 的课程页，截自官方演示站，2026-10-13。',
      captionEn: 'A course page in Moodle 5.3, from the official demo site. Captured 2026-10-13.',
      sourceUrl: 'https://school.moodledemo.net/',
      sourceLabel: '打开演示站',
      sourceLabelEn: 'Try the demo',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'canvas-lms',
        heading: 'Moodle 对比 Canvas LMS',
        headingEn: 'Moodle vs Canvas LMS',
        pickThis: '机器和运维都轻得多（官方建议双核、1GB 以上内存，配 Web 服务器、PHP 和数据库，安装文档八步），不想管服务器还有官方托管 MoodleCloud（50 到 750 人每年约 170 到 2,110 美元，不能装插件）。仓库持续更新；GPL-3.0 只在分发改过的版本时要求开源。',
        pickThisEn: 'Much lighter to run (dual core and 1 GB+ RAM recommended; web server, PHP and a database in an 8-step guide), with official MoodleCloud hosting if you want no server at all (~$170 to $2,110/year for 50 to 750 users, no plugins). Actively pushed in October 2026; GPL-3.0 only triggers if you distribute modified code.',
        pickOther: '明确想要高校常用的那套系统，而且团队有工程师能扛更重的运维：单机建议至少 8GB 内存，Ubuntu 生产部署指南十九节（Ruby、Node、PostgreSQL、Redis、Apache），还要单独部署富文本编辑器服务。它是 AGPL-3.0（改了代码让学员通过网络使用就要提供源码），公开 master 分支自 2026-04-30 起未见新常规提交（仓库整体推送信标截至 2026-11-10 仍有更新），选型前请核对稳定发行分支。',
        pickOtherEn: 'You specifically want the platform widely used by universities and have engineers for a heavier stack: 8 GB+ RAM on one server, a 19-section Ubuntu install (Ruby, Node, PostgreSQL, Redis, Apache) plus a separate rich-editor service. AGPL-3.0 requires offering source to network users if you modify the code, and public commits on the default master branch stopped after 2026-04-30 (even though repo-wide push metadata shows activity through 2026-11-10), so confirm your target release branch.',
        confirmed: true,
      },
      {
        otherId: 'jupyterhub',
        heading: 'Moodle 对比 JupyterHub：课程管理还是编程 Notebook 实验环境？',
        headingEn: 'Moodle vs JupyterHub: course LMS vs multi-user Python notebooks',
        pickThis: '需要课程目录、作业、测验、成绩单，以及按班级人数直接选购 MoodleCloud 托管（50 到 750 人每年约 170 到 2,110 美元）；Moodle 自建也仅需双核、1 GB+ 内存。',
        pickThisEn: 'Pick Moodle (GPL-3.0) when teaching teams need courses, quizzes, grading and optional MoodleCloud managed hosting (~$170 to $2,110/yr for 50–750 users) on 1 GB+ RAM.',
        pickOther: '教编程、数据科学或机器学习实验课，需要一台 Linux 服务器为全班按人隔离启动浏览器版 Notebook；注意官方小发行版内存按「同时在线人数 × 单人上限 + 128 MB」线性扩容。',
        pickOtherEn: 'Pick JupyterHub (BSD-3-Clause) when students need isolated browser Python notebooks on a Linux host, sized at concurrent users × per-user limit + 128 MB RAM.',
        confirmed: true,
      },
    ],
  },
  'canvas-lms': {
    fit: {
      considerIf: '想用很多高校在用的那套系统，而且有工程师能安装和维护 Ruby、PostgreSQL、Redis 和 Apache。',
      considerIfEn: 'You want the system many universities use, and you have engineers who can install and maintain Ruby, PostgreSQL, Redis and Apache.',
      lookElsewhereIf: '小团队、没有专人运维：官方的生产部署文档有十九节，单机建议至少 8GB 内存。若介意其默认 master 主分支自 2026-04-30 后未见新常规提交（虽仓库整体推送元数据截至 2026-11-10 仍有更新），部署前请先核实目标发布分支节奏。',
      lookElsewhereIfEn: 'You are a small team with nobody dedicated to operations: the production guide has nineteen sections and recommends at least 8 GB of RAM on one server. Also double-check the release branch cadence if a default master branch with no public commits since 2026-04-30 (despite repo push metadata updating through 2026-11-10) concerns you.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'moodle',
        heading: 'Canvas LMS 对比 Moodle',
        headingEn: 'Canvas LMS vs Moodle',
        pickThis: '明确想要海外高校常用的那套系统，而且有工程团队维护 Ubuntu 十九节生产部署（Ruby、Node、PostgreSQL、Redis、Apache 加独立的富文本编辑器服务，单机至少 8GB 内存），也不改核心代码或接受 AGPL-3.0 向网络用户提供修改后源码。',
        pickThisEn: 'You want the platform widely used by universities, have engineers to run its 19-section Ubuntu setup (Ruby, Node, PostgreSQL, Redis, Apache plus a separate rich-editor service on 8 GB+ RAM), and either run it unmodified or accept AGPL-3.0 source sharing for network users.',
        pickOther: '小团队想省机器和运维：Moodle 建议双核、1GB 以上内存（PHP 加数据库，八步安装），750 人以内还能直接买官方托管 MoodleCloud（每年约 170 到 2,110 美元，不能装插件）；GPL-3.0 不改代码分发无额外义务，仓库 2026 年 10 月仍在更新。',
        pickOtherEn: 'You want lower server and ops overhead: Moodle runs on 1 GB+ RAM (PHP and a database, 8-step guide) or on official MoodleCloud hosting up to 750 users (~$170 to $2,110/year, no plugins), stays under GPL-3.0, and has active commits in October 2026.',
        confirmed: true,
      },
      {
        otherId: 'jupyterhub',
        heading: 'Canvas LMS 对比 JupyterHub：高校教务主平台 vs 代码实验服务',
        headingEn: 'Canvas LMS vs JupyterHub: university LMS vs multi-user coding labs',
        pickThis: '重点管理教学大纲、富文本课件与成绩册，并有工程师负责 Ruby/Node/PostgreSQL/Redis 及独立编辑器服务的 8 GB+ RAM 全栈运维。',
        pickThisEn: 'Pick Canvas LMS (AGPL-3.0) when running an institutional LMS stack with course workflows, grading and dedicated Rails/DevOps engineers on 8 GB+ RAM.',
        pickOther: '只需要配合课程提供浏览器交互编程实验台：JupyterHub 采用宽松 BSD-3-Clause 协议，仅围绕单台 Linux 主机按并发人数核算内存即可。',
        pickOtherEn: 'Pick JupyterHub (BSD-3-Clause) alongside your LMS when students need live browser Python/Jupyter coding workspaces without AGPL obligations.',
        confirmed: true,
      },
    ],
  },
  kolibri: {
    fit: {
      considerIf: '学员所在的地方网络不稳定或者没有网，想找一个能装在普通 Windows、Linux 电脑或树莓派上的学习平台。',
      considerIfEn: 'Your learners have little or no reliable internet, and you want a learning platform that installs on ordinary Windows or Linux machines or a Raspberry Pi.',
      lookElsewhereIf: '想在网上卖课：它解决的是没有稳定网络时怎么教学，不是卖课的店面。',
      lookElsewhereIfEn: 'You want to sell courses online: it solves teaching without reliable internet and is not a storefront.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'jupyterhub',
        heading: 'Kolibri 对比 JupyterHub：离线内容教室还是多用户 Python 实验台？',
        headingEn: 'Kolibri vs JupyterHub: offline classroom server vs browser coding lab',
        pickThis: '教室缺乏稳定宽带或公网，需要在普通 Windows / Linux / 树莓派本地离线分发视频与习题（MIT 协议，Linux 下仅需 1 GB 内存）。',
        pickThisEn: 'Pick Kolibri (MIT) for offline or intermittent-internet classrooms delivering preloaded lessons on 1–2 GB Windows, Linux or Raspberry Pi hardware.',
        pickOther: '校园网或公网可稳定访问，需要带 TLS 域名让全班在浏览器运行独立 Python / 数据实验环境（BSD-3-Clause，内存随并发人数扩展）。',
        pickOtherEn: 'Pick JupyterHub (BSD-3-Clause) when students have live browser access and need isolated Python notebook sessions on a dedicated Linux server.',
        confirmed: true,
      },
    ],
  },
  bigbluebutton: {
    fit: {
      considerIf: '要上直播课，想把白板、分组讨论和录制都放在自己的服务器上，而且有人能维护一台专用的 Ubuntu 服务器。',
      considerIfEn: 'You teach live classes and want to host the whiteboard, breakout rooms and recordings yourself, and someone can run a dedicated Ubuntu server.',
      lookElsewhereIf: '拿不出一台 8 核、16GB 内存、250Mbps 对称带宽的专用服务器。',
      lookElsewhereIfEn: 'You cannot dedicate a server with 8 cores, 16 GB of RAM and 250 Mbps of symmetrical bandwidth to it.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'jupyterhub',
        heading: 'BigBlueButton 对比 JupyterHub：线上实时互动课堂 vs 编程上机实验台',
        headingEn: 'BigBlueButton vs JupyterHub: live WebRTC classroom vs interactive coding labs',
        pickThis: '主打真人音视频直播授课、白板协作与分组讨论，且有 8 核 / 16 GB 内存与 250 Mbps 对等带宽的专用 Ubuntu 22.04 服务器。',
        pickThisEn: 'Pick BigBlueButton (LGPL-3.0) for turnkey live instructor classes with whiteboards and breakout rooms on an 8 vCPU / 16 GB RAM, 250 Mbps server.',
        pickOther: '课程重在全班上机写代码与跑 Python 实验，不需要大带宽音视频转码，按并发人数配一台 Linux + BSD-3-Clause 的 JupyterHub 即可。',
        pickOtherEn: 'Pick JupyterHub (BSD-3-Clause) when the bottleneck is giving every student a sandboxed Python notebook session rather than 250 Mbps live video.',
        confirmed: true,
      },
    ],
  },
  jupyterhub: {
    fit: {
      considerIf: '教编程或数据课，想让班上每个学生都有自己的 Notebook 环境，而且有人能管理一台 Linux 服务器。',
      considerIfEn: 'You teach programming or data classes and want every student to have their own notebook environment, and someone can administer a Linux server.',
      lookElsewhereIf: '团队里没人能配置登录方式和学生环境的启动方式：官方镜像不带任何配置，默认用服务器上的系统账号登录。',
      lookElsewhereIfEn: 'Nobody on the team can configure login and how each student’s environment starts: the official image ships with no configuration and logs in with system accounts by default.',
      confirmed: true,
    },
  },

  // 电商零售。下面六条是 Claude 2026-10-13 按作者当天确认的五件事起草的，只是换个说法，没有加新的事实，按上面的约定直接标成已确认。
  woocommerce: {
    fit: {
      considerIf: '已经有 WordPress 站，或者愿意用 WordPress，想尽快把网店开起来：在后台装一个插件，跟着设置向导走就行。',
      considerIfEn: 'You already run WordPress, or are happy to, and want a store open quickly: install one plugin from the admin and follow the setup wizard.',
      lookElsewhereIf: '不想维护 WordPress、主题和一堆插件，或者要的功能大多得另买扩展：按周期扣款、预约这类都是按年付费的。',
      lookElsewhereIfEn: 'You do not want to maintain WordPress, a theme and a stack of plugins, or most of what you need is a paid extension: recurring billing and bookings are both yearly purchases.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'prestashop',
        heading: 'WooCommerce 对比 PrestaShop',
        headingEn: 'WooCommerce vs PrestaShop',
        pickThis: '已经在用 WordPress（或看重它的插件生态），想在后台装个插件就开店。GPL 协议自己建站改代码不要求开源，也没有平台抽成；预算主要花在主机（官方估每月 25 到 350 美元）和按年付费的功能扩展（如周期扣款每年 279 美元、预约每年 249 美元）。',
        pickThisEn: 'You already run WordPress (or want its plugin ecosystem) and want a store added straight from the admin. GPL adds no source-sharing duty when running your own shop, with no platform fee; budget for hosting (Woo estimates $25 to $350/month) and yearly paid extensions such as Subscriptions ($279/year) or Bookings ($249/year).',
        pickOther: '不想要 WordPress 底座，想要一套自带店面和后台的独立网店，或者想直接买官方托管版（按年付每月 24 欧元、按月付 29 欧元，不含税）。要留神两点：改了核心代码对外开店须按 OSL-3.0 开源改动，而且跨大版本升级官方建议新建店铺迁数据、重装模块。',
        pickOtherEn: 'You want a standalone store and back office without WordPress, or an official hosted plan (€24/month billed yearly or €29 month-to-month, before VAT). Watch two trade-offs: OSL-3.0 requires licensing core modifications under OSL-3.0 if you run a public store on them, and major-version upgrades mean migrating data to a fresh install and reinstalling modules.',
        confirmed: true,
      },
    ],
  },
  prestashop: {
    fit: {
      considerIf: '想要一套不依赖 WordPress、带现成店面和后台的独立网店，而且基本不打算改核心代码。',
      considerIfEn: 'You want a standalone store with a ready storefront and back office that does not depend on WordPress, and you do not plan to change the core code.',
      lookElsewhereIf: '打算改核心代码又不想让改动也按 OSL-3.0 授权，或者接受不了跨大版本升级时重新建店、搬数据、重装模块。',
      lookElsewhereIfEn: 'You plan to modify the core and do not want to license those changes under OSL-3.0, or you cannot accept rebuilding the store, moving data and reinstalling modules at each major version.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'woocommerce',
        heading: 'PrestaShop 对比 WooCommerce',
        headingEn: 'PrestaShop vs WooCommerce',
        pickThis: '想要一套不依赖 WordPress、带现成店面和后台的独立网店，或者想用官方托管套餐（按年付每月 24 欧元、按月付 29 欧元，不含税，基于 PrestaShop 8）。前提是不改核心代码（否则对外开店须按 OSL-3.0 授权），也能接受跨大版本升级时新装店铺迁移数据、重装模块。',
        pickThisEn: 'You want a standalone store and back office without running WordPress, or an official hosted plan (€24/month billed yearly or €29 month-to-month, before VAT, based on PrestaShop 8) — provided you leave the core unmodified (OSL-3.0 applies to public stores running modified core) and can live with migrating to a fresh install on major-version upgrades.',
        pickOther: '已经有 WordPress 站，或者不想跨大版本重建店铺、改代码不想受网络分发条款约束：WooCommerce 是 GPL 插件，后台直接安装，没有平台抽成；代价是要一并维护 WordPress 和插件栈，周期扣款（每年 279 美元）、预约（每年 249 美元）等扩展按年付费。',
        pickOtherEn: 'You already run WordPress, want GPL licensing without network-use copyleft on your own store, or want to avoid major-version store rebuilds: WooCommerce installs from the WordPress admin with no platform fee, in exchange for maintaining WordPress plus yearly paid extensions like Subscriptions ($279/year) and Bookings ($249/year).',
        confirmed: true,
      },
    ],
  },
  bagisto: {
    fit: {
      considerIf: '团队熟悉 Laravel，想要一套 MIT 许可、带现成店面和后台、能自己改的网店。',
      considerIfEn: 'Your team knows Laravel and wants an MIT-licensed store with a ready storefront and admin that you can modify freely.',
      lookElsewhereIf: '看中的是多商户：这一块不在开源仓库里，是开发商另卖的扩展，2026 年 10 月标价 449 美元。',
      lookElsewhereIfEn: 'Multi-vendor is what you came for: it is not in the open-source repository but a separately sold extension, listed at $449 in October 2026.',
      confirmed: true,
    },
  },
  medusa: {
    fit: {
      considerIf: '有会 TypeScript 的开发者，想自己做店面和业务流程，后端和管理后台用现成的。',
      considerIfEn: 'You have developers who work in TypeScript and want to build your own storefront and business flows on a ready backend and admin.',
      lookElsewhereIf: '团队里没有开发者，或者需要给员工分角色权限、接单点登录：这两样要和 Medusa 公司签企业版协议。',
      lookElsewhereIfEn: 'You have no developers, or you need staff roles and single sign-on: both require an Enterprise agreement with MedusaJS, Inc.',
      confirmed: true,
    },
  },
  saleor: {
    fit: {
      considerIf: '有能运维多个服务的工程团队，店面完全自己做，想要一个只提供接口、只有一个版本、没有商业限制的电商后端。',
      considerIfEn: 'You have an engineering team that can operate several services, you will build the storefront yourself, and you want an API-only commerce backend that comes in a single version with no commercial limitations.',
      lookElsewhereIf: '只有一两个开发者、生意不大：README 自己说这种情况下它会比 WordPress 那一类方案复杂，官方托管的商用套餐每月 1,599 美元起。',
      lookElsewhereIfEn: 'You are one or two developers with a small business: the README itself says this setup is more complex than the WordPress style in that case, and the commercial hosted plans start at $1,599 a month.',
      confirmed: true,
    },
  },
  shopware: {
    fit: {
      considerIf: '想要一套带现成店面和后台、扩展多的网店，拿得出四核、8GB 内存以上的服务器，也有人能用 Docker 部署。',
      considerIfEn: 'You want a store with a ready storefront and admin and a large extension catalogue, you can provide a server with four cores and 8 GB of RAM or more, and someone can deploy with Docker.',
      lookElsewhereIf: '年成交额会超过 100 万欧元又不想转付费套餐（每月 600 欧元起），或者不愿意每年向官方上报成交额。',
      lookElsewhereIfEn: 'Your annual sales will pass €1 million and you do not want to move to a paid plan (from €600 a month), or you are unwilling to report your sales volume to Shopware every year.',
      confirmed: true,
    },
  },

  // 餐饮门店。下面两条是 Claude 2026-10-13 按作者当天确认的五件事起草的，只是换个说法，没有加新的事实，按上面的约定直接标成已确认。
  opensourcepos: {
    fit: {
      considerIf: '自己开店，想要一套带库存、进货和报表的网页版收银，手上只有一台小服务器：官方给的最低配置是 512MB 内存，树莓派 3 和 4 也能跑。',
      considerIfEn: 'You run your own shop and want a web-based till with inventory, receivings and reports on a small server: the stated minimum is 512 MB of RAM, and Raspberry Pi 3 and 4 are supported.',
      lookElsewhereIf: '要接刷卡机（官方硬件清单写明不支持），或者想换成自己的牌子卖给别人：每个页面底部的署名不能去掉。',
      lookElsewhereIfEn: 'You need a card reader (the official hardware list says they are not supported), or you want to resell it under your own brand: the footer signature has to stay on every page.',
      confirmed: true,
    },
  },
  tastyigniter: {
    fit: {
      considerIf: '餐厅想有自己的在线点餐和订座网站，一家店或多家分店都行：这些都在免费的核心里，MIT 许可。',
      considerIfEn: 'Your restaurant wants its own online ordering and reservation site, for one location or several: all of that is in the free, MIT-licensed core.',
      lookElsewhereIf: '要的是店里柜台的收银：它不是收银系统。桌边扫码点餐和堂食桌台管理也是付费扩展，2026 年 10 月各标价每年 49 美元。',
      lookElsewhereIfEn: 'You need a till for the counter: it is not a point of sale. Table ordering and dine-in management are also paid extensions, each listed at $49 a year in October 2026.',
      confirmed: true,
    },
  },

  // AI。下面两条是 Claude 2026-10-13 按作者当天确认的五件事起草的，只是换个说法，没有加新的事实，按上面的约定直接标成已确认。
  livetalking: {
    fit: {
      considerIf: '有一块 RTX 3060 以上的显卡，也有人能配 Python 和 CUDA 环境，想让数字人按输入的文字或音频对口型，把画面推到浏览器或直播平台。',
      considerIfEn: 'You have an RTX 3060 or better and someone who can set up Python and CUDA, and you want an avatar that lip-syncs to text or audio and streams to a browser or a live platform.',
      lookElsewhereIf: '要开箱就能语音对话、能用唤醒词打断：这些在付费的商用版里，价格要联系作者。发到 B 站、视频号、抖音的视频不想带 LiveTalking 的水印和标识，也别选。',
      lookElsewhereIfEn: 'You need spoken conversation with wake-word interruption out of the box: that is in the paid commercial edition, priced on request. Also skip it if your videos on Bilibili, WeChat Channels or Douyin cannot carry the LiveTalking watermark and logo.',
      confirmed: true,
    },
  },
  openavatarchat: {
    fit: {
      considerIf: '想要一套能对话的数字人，语音识别、大模型、语音合成和形象都能自己换，也接受默认配置把大模型和语音合成交给阿里云百炼的接口。',
      considerIfEn: 'You want a conversational avatar where speech recognition, the LLM, text-to-speech and the avatar can each be swapped, and you accept that the default preset sends the LLM and text-to-speech to Alibaba Cloud Bailian.',
      lookElsewhereIf: '要同时接很多路对话：LiteAvatar 支不支持多路并发，官方文档前后说法不一。商用前要求每个模型的许可都有定论的也先别选：SenseVoice 能不能商用，许可方还没有最终确认。',
      lookElsewhereIfEn: 'You need many conversations at once: the docs disagree on whether LiteAvatar supports concurrency. Also hold off if you need a settled license for every model before going commercial: the license owner has not yet confirmed whether SenseVoice may be used commercially.',
      confirmed: true,
    },
  },
  // Claude 2026-10-16 按五件事起草，作者当天和条目一起确认
  livekit: {
    fit: {
      considerIf: '团队里有开发，要把视频会议、直播或 AI 实时语音做进自己的产品里，又不想按分钟给云服务付钱。',
      considerIfEn: 'You have developers and want video meetings, live streaming or real-time voice AI inside your own product, without paying a cloud service by the minute.',
      lookElsewhereIf: '想要装上就能开会的成品：会议界面和登录要自己做，录制还要另外部署 Egress。没有自己的域名、开不了一整段 UDP 端口，也别自己部署，先用官方云的免费档。',
      lookElsewhereIfEn: 'You want a meeting app that works out of the box: the interface and login are yours to build, and recording means deploying Egress as well. If you have no domain of your own or cannot open a full UDP port range, skip self-hosting and start on the official cloud’s free tier.',
      confirmed: true,
    },
  },
  // 下面三条是 Claude 2026-10-13 按各自的五件事起草的，作者当天和条目一起看过，确认。
  chatwoot: {
    fit: {
      considerIf: '想把网站在线聊天、邮件和社交消息收进同一个收件箱，团队里有人能维护一台 Linux 服务器；核心是 MIT，社区版免费。',
      considerIfEn: 'You want website live chat, email and social messaging in one inbox, and someone on your team can run a Linux server; the core is MIT and the Community edition is free.',
      lookElsewhereIf: '免费就要角色权限、SLA、单点登录或者换成自己的品牌。自建付费版每坐席每月 19 或 99 美元，按年计费。',
      lookElsewhereIfEn: 'You need roles and permissions, SLAs, single sign-on or your own branding for free. Self-hosted paid tiers cost US$19 or US$99 per agent per month, billed annually.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'zammad',
        heading: 'Chatwoot 对比 Zammad',
        headingEn: 'Chatwoot vs Zammad',
        pickThis: '想要把网站在线聊天、邮件和社交消息收进同一个收件箱，而且服务器配置更轻（最低 2 核、4 GB 内存、20 GB SSD，不装 Elasticsearch），或者看重 MIT 许可、自带帮助中心和官方云免费档（最多 2 个坐席）。要留神的是角色权限、自定义品牌、坐席接待上限、Captain AI、SSO 和 SLA 都不在免费社区版里，自建开启也要每坐席每月 19 或 99 美元。',
        pickThisEn: 'You want website live chat, email and social messages in one shared inbox on a lighter server (minimum 2 cores, 4 GB of RAM and 20 GB SSD, no Elasticsearch), or want an MIT-licensed core, a built-in help center and a free Cloud tier for up to 2 agents. Watch the open-core limits: roles and permissions, custom branding, agent capacity, Captain AI, SSO and SLAs are locked to paid plans ($19 or $99 per agent a month, even self-hosted).',
        pickOther: '客户主要靠邮件、电话等渠道提工单，而且希望免费自建版不按坐席收费就能用完整工单、角色权限和报表——前提是服务器能给到 6 到 10 GB 内存（最低 2 核 6 GB，同机跑搜索和报表依赖的 Elasticsearch 再加 4 GB），并且接受 AGPL-3.0 协议（改了代码让客户或员工通过网络使用须公开修改后的源码）。',
        pickOtherEn: 'Your support is ticket- and email-driven and you want roles, permissions and reporting included in the free self-hosted version with no per-agent fees — provided you can give the server 6 to 10 GB of RAM (2 cores and 6 GB minimum, plus 4 GB for the Elasticsearch instance that search and reports rely on) and accept AGPL-3.0 source sharing if you modify the code.',
        confirmed: true,
      },
      {
        otherId: 'twenty',
        heading: 'Chatwoot 对比 Twenty CRM：多渠道客服收件箱还是销售商机 CRM？',
        headingEn: 'Chatwoot vs Twenty CRM: support inbox vs sales deal pipeline',
        pickThis: '主战场是网站实时客服、工单回复与帮助中心，希望先以 2 核 4 GB 内存及 MIT -ce 核心上线（含 2 人官方免费云），再视角色或 SAML SSO 需求升至 $19 或 $99/坐席/月。',
        pickThisEn: 'Pick Chatwoot when handling live customer support across web chat, email and social channels (free MIT -ce on 4 GB RAM, or $19/$99 per agent for roles and SAML SSO).',
        pickOther: '团队核心需求是管理联系人、公司客户与销售商机漏斗：Twenty 在 2 GB+ RAM 上提供 AGPL-3.0 免费 Pro 自建档，仅行级权限（销售互不见单）与 SSO 收在 $19/人/月。',
        pickOtherEn: 'Pick Twenty CRM when tracking deals, accounts and custom objects on a 2 GB+ RAM stack ($0 AGPL Pro self-hosted; row permissions and SSO start at $19/user/mo).',
        confirmed: true,
      },
    ],
  },
  zammad: {
    fit: {
      considerIf: '客户主要通过邮件来找你，想把来信变成工单统一处理，服务器能给到 10 GB 左右的内存（含 Elasticsearch）。',
      considerIfEn: 'Most customers reach you by email, you want every message turned into a ticket in one place, and you can give the server about 10 GB of RAM including Elasticsearch.',
      lookElsewhereIf: '只有一台小服务器又不想付托管费：自己部署最低也要 6 GB 内存，不装 Elasticsearch 搜索会很受限；官方托管版每坐席每月 7 欧元起。打算改代码后对外提供服务又不想公开改动的，也别选，它是 AGPL-3.0。',
      lookElsewhereIfEn: 'You only have a small server and do not want to pay for hosting: self-hosting needs at least 6 GB of RAM, and without Elasticsearch search is very limited; the hosted plans start at €7 per agent a month. Also skip it if you plan to modify the code and serve it to others without publishing your changes; it is AGPL-3.0.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'chatwoot',
        heading: 'Zammad 对比 Chatwoot',
        headingEn: 'Zammad vs Chatwoot',
        pickThis: '客户来信都需要变成标准工单流转，而且希望自建版功能完整、不按坐席交许可费（官方托管版按年付每坐席每月 7、16、25 欧元，不含增值税）。代价是机器更重：最低 2 核 6 GB 内存，同机装搜索、报表和搜附件必需的 Elasticsearch 还要再加 4 GB；协议为 AGPL-3.0。',
        pickThisEn: 'You want every request tracked as a ticket and want a self-hosted edition with no per-agent license wall (or hosted plans from €7, €16 and €25 per agent a month billed annually, before VAT). The trade-off is heavier hardware — at least 2 cores and 6 GB of RAM plus 4 GB for Elasticsearch, which search, reports and attachment indexing depend on — and AGPL-3.0 licensing.',
        pickOther: '重点是网站在线聊天、邮件和社交消息合一的客服收件箱（自带帮助中心），且只有一台 2 核 4 GB 内存的小服务器。核心为 MIT 许可，官方云提供最多 2 个坐席的免费档；但如果要角色与权限、自定义品牌、坐席接待上限、SSO 或 SLA，自建和云端都要按每坐席每月 19 或 99 美元付费。',
        pickOtherEn: 'You want website live chat, email and social messaging in one inbox with a built-in help center on a smaller server (from 2 cores and 4 GB of RAM). The core is MIT and Chatwoot Cloud is free for up to 2 agents, though roles and permissions, custom branding, agent capacity, SSO and SLAs require a paid plan at $19 or $99 per agent a month.',
        confirmed: true,
      },
      {
        otherId: 'twenty',
        heading: 'Zammad 对比 Twenty CRM：售后工单合规与售前销售管线分工',
        headingEn: 'Zammad vs Twenty CRM: AGPL helpdesk ($0 SSO) vs sales pipeline ($19 SSO)',
        pickThis: '需要完整的售后工单流转与 SLA 规则，且要求在自建 AGPL 实例里 $0 直接免费解锁不限人数的 SAML 2.0 / OIDC 单点登录（预留 6+4 GB 内存）。',
        pickThisEn: 'Pick Zammad when routing support tickets with strict SLAs and wanting free, uncapped SAML 2.0 / OIDC SSO included in self-hosted AGPL-3.0 (budget 6+4 GB RAM).',
        pickOther: '团队重点是管理 B2B 客户关系、自定义对象与销售跟单阶段，且只需要 2 GB+ 内存；注意按销售人员隔离商机的行级权限与 SSO 属于 $19/人/月付费档。',
        pickOtherEn: 'Pick Twenty CRM for customizable B2B contact and deal pipelines on a lighter 2 GB+ RAM host (remember row-level permissions and SSO cost $19/user/mo).',
        confirmed: true,
      },
    ],
  },
  // 下面三条 2026-11-04 按各自的五件事起草，作者当天和条目一起确认。
  n8n: {
    fit: {
      considerIf: '公司内部想把不同软件的接口、定时任务和 AI 节点串成自动流程，而且能给出一台至少 2 核、4 GB 内存的服务器。',
      considerIfEn: 'You want to automate internal workflows across APIs, webhooks, schedules and AI steps, and you can run a server with at least 2 vCPUs and 4 GB of RAM.',
      lookElsewhereIf: '打算提供托管服务、贴牌，或让外部客户自己配置流程。这些场景需要商业许可。自建团队如果需要共享流程、SSO 或 Git 版本控制，Business 为每月 667 欧元，按年计费。',
      lookElsewhereIfEn: 'Hosting n8n for others, white-labeling it, or letting clients configure their own workflows requires a commercial license. Self-hosted Business adds workflow sharing, SSO and Git at €667 per month billed annually.',
      confirmed: true,
    },
    shot: {
      src: '/oss/shots/n8n.jpg',
      width: 1280,
      height: 800,
      alt: 'n8n 2.35.0 社区版工作流执行历史界面：左侧列出 6 次成功的 Webhook 批处理记录，右侧画布中名为 Expand 2,500 Records 的节点成功处理第 6 次运行的 10,000 条压力负载。',
      altEn: 'n8n 2.35.0 Community Edition Executions view: six succeeded webhook runs on the left and a four-node workflow canvas on the right, where the node titled Expand 2,500 Records processed Run #6’s 10,000-item stress payload in 249 ms (2 MB execution payload).',
      caption: 'n8n 2.35.0 社区版实跑截图（2026-11-19，本地 Windows 主机，Node.js v22.23.1）：第 6 次运行把 10,000 条压力负载送入名为“Expand 2,500 Records”的节点（标题沿用默认批量），耗时 249 ms、单次记录 2 MB；左侧执行列表第 1 次运行为 340 ms 冷启动，之后热态 2,500 条批处理稳定在 105–117 ms。左上角可见社区版仅提供 Personal 个人空间。',
      captionEn: 'Hands-on capture of n8n 2.35.0 Community Edition (2026-11-19, local Windows host, Node.js v22.23.1): Run #6 sent a 10,000-item stress payload through the node titled “Expand 2,500 Records” (title reflects the default batch size) in 249 ms (2 MB saved execution). Run #1 in the left execution rail shows the 340 ms cold start before warm 2,500-item runs settled to 105–117 ms. Top-left shows Personal-only workspace scope.',
      sourceUrl: 'https://github.com/n8n-io/n8n',
      sourceLabel: '查看上游仓库',
      sourceLabelEn: 'Upstream repo',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'uptime-kuma',
        heading: 'n8n 对比 Uptime Kuma：用工作流定时拨测还是上专用 MIT 状态页探针？',
        headingEn: 'n8n vs Uptime Kuma: scheduled workflows vs dedicated MIT uptime monitoring',
        pickThis: '核心任务是串联 API、处理复杂 Webhook 与数据写库编排（SUL 协议内部免费，需 2 核 4 GB 内存），顺带通过工作流向第三方发通知。',
        pickThisEn: 'Pick n8n when orchestrating multi-step APIs, webhooks and AI jobs on a 2 vCPU / 4 GB RAM host (note SUL limits and €667/mo team sharing).',
        pickOther: '专注监控站点在线率、TCP/DNS/SSL 证书过期与对外公开白标状态页：Uptime Kuma 纯 MIT 无版权墙，单容器即可跑在另购的 $5 小 VPS 上免单点同挂风险。',
        pickOtherEn: 'Pick Uptime Kuma (MIT) for zero-paywall HTTP/TCP/SSL probing, custom status pages and 90+ alerts on a $5/mo single-node VPS (keep off NFS).',
        confirmed: true,
      },
    ],
  },
  twenty: {
    fit: {
      considerIf: '想要一套能自定义字段和数据对象的开源 CRM，字段级权限就够用，有人能在 2 GB 内存以上的 Linux 服务器上跑 Docker Compose。',
      considerIfEn: 'You want an open-source CRM with custom fields and objects, field-level permissions are enough, and someone can run Docker Compose on a Linux server with 2 GB of RAM or more.',
      lookElsewhereIf: '销售之间必须互相看不到对方的客户和商机（行级权限），或者要接 SAML / OIDC 单点登录，又不想付每用户每月 19 美元（按年付）。',
      lookElsewhereIfEn: 'Sales reps must not see each other’s deals and contacts (row-level permissions), or you need SAML / OIDC SSO, and you do not want to pay $19 per user a month billed yearly.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'chatwoot',
        heading: 'Twenty CRM 对比 Chatwoot：管理销售商机还是承接客服对话？',
        headingEn: 'Twenty CRM vs Chatwoot: deal CRM vs omnichannel live chat',
        pickThis: '围绕联系人、公司客户与自定义商机阶段推进销售协作（2 GB+ RAM Docker Compose 起步，AGPL-3.0 免费 Pro 版支持自定义字段权限）。',
        pickThisEn: 'Pick Twenty CRM for B2B contact, account and deal pipeline tracking on 2 GB+ RAM (free self-hosted Pro, or $19/user/mo for row permissions & SSO).',
        pickOther: '一线团队需要实时网页客服弹窗、邮箱工单与帮助中心汇总进同一个客服收件箱（MIT -ce 社区版免费，团队角色与白标 $19/坐席/月）。',
        pickOtherEn: 'Pick Chatwoot when support agents need live web chat, email and social channels in one inbox on 4 GB RAM (MIT -ce free; roles & SAML SSO $19–$99/agent).',
        confirmed: true,
      },
      {
        otherId: 'zammad',
        heading: 'Twenty CRM 对比 Zammad：开源 CRM vs $0 全功能工单系统',
        headingEn: 'Twenty CRM vs Zammad: sales pipeline vs $0-SSO support helpdesk',
        pickThis: '核心诉求是销售团队管客户档案与多商机阶段（支持 Application Exception 对接外部闭源 API 扩展），且硬件仅 2–4 GB 内存。',
        pickThisEn: 'Pick Twenty CRM for modern sales deal tracking with custom objects and the AGPL Application Exception for API integrations on 2 GB+ RAM.',
        pickOther: '重点处理售后工单与 SLA 时效且必须免费白嫖不限人数 SAML 2.0 / OIDC SSO（Zammad AGPL 自建版无 SSO 付费墙，但须配 6+4 GB 内存含 ES）。',
        pickOtherEn: 'Pick Zammad for ticket SLAs and uncapped $0 self-hosted SAML 2.0 / OIDC SSO once you allocate 6 GB RAM + 4 GB for Elasticsearch.',
        confirmed: true,
      },
    ],
  },
  invoiceninja: {
    fit: {
      considerIf: '小团队或自由职业者想在自己的服务器上管报价单、账单、周期扣款和客户付款页，自建版基础开票功能 100% 免费、不按人数收费（电子发票需 $40/年白标授权）。',
      considerIfEn: 'You are a small team or freelancer who wants quotes, invoices, recurring billing and a client payment portal on your own server; core invoicing is 100% free with no per-user fee (e-invoicing needs the $40/yr white-label key).',
      lookElsewhereIf: '想把它做成托管开票服务卖给别人（ELv2 不允许），或者一点 Invoice Ninja 标识都不能有：每年 40 美元的白标 LICENSE_KEY 只管客户看到的部分（同时解锁电子发票），员工后台仍带官方标识。',
      lookElsewhereIfEn: 'You plan to sell it as a hosted invoicing service (ELv2 does not allow it), or you cannot have any Invoice Ninja branding at all: the $40-a-year white-label LICENSE_KEY covers only what clients see (and enables e-invoicing), and the staff admin keeps the branding.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'twenty',
        heading: 'Invoice Ninja 对比 Twenty CRM：开票收款闭环还是售前线索跟进？',
        headingEn: 'Invoice Ninja vs Twenty CRM: billing & client portal vs sales pipeline',
        pickThis: '重点是发报价单、生成 PDF 账单、周期扣款与客户在线付款门户（ELv2 自建核心全免且自带通用 OIDC，$40/年白标去客户侧标识并开电子发票）。',
        pickThisEn: 'Pick Invoice Ninja for quotes, invoices, recurring billing and built-in OIDC ($0 core under ELv2; $40/yr removes client-side branding and unlocks e-invoicing).',
        pickOther: '需要更丰富的售前商机阶段、自定义对象关系与多团队成员协同跟单（Twenty 自建 AGPL Pro 免费，行级权限与 SSO 为 $19/人/月）。',
        pickOtherEn: 'Pick Twenty CRM for flexible pre-sales pipelines, custom data objects and AGPL self-hosting ($0 Pro, or $19/user/mo for row-level rep isolation & SSO).',
        confirmed: true,
      },
      {
        otherId: 'zammad',
        heading: 'Invoice Ninja 对比 Zammad：财务收款系统还是客户工单服务台？',
        headingEn: 'Invoice Ninja vs Zammad: invoicing & payments vs AGPL ticket helpdesk',
        pickThis: '管理客户签约后的报价单、周期账单和收款链接，PHP + MySQL 轻量跑在独立域名或子域名根目录下。',
        pickThisEn: 'Pick Invoice Ninja when your priority is recurring billing, PDF quotes and a client payment portal on a lightweight PHP + MySQL stack.',
        pickOther: '面向大量客户咨询邮件、SLA 响应用时考核与多人客服流转（Zammad 需 6+4 GB 内存跑通 Elasticsearch 全文检索，含 $0 SAML/OIDC SSO）。',
        pickOtherEn: 'Pick Zammad when tracking inbound email/phone issues with SLAs and $0 uncapped SAML SSO across support agents (6 GB RAM + 4 GB Elasticsearch).',
        confirmed: true,
      },
    ],
  },
  odoo: {
    fit: {
      considerIf: '想把销售、采购、库存和生产放进一套系统，社区版里的开票、库存、采购、生产（MRP）够用，团队里有人能维护 Linux 服务器和 PostgreSQL。',
      considerIfEn: 'You want sales, purchasing, inventory and manufacturing in one system, the Community edition’s invoicing, inventory, purchase and MRP are enough, and someone can run a Linux server with PostgreSQL.',
      lookElsewhereIf: '离不开完整的财务、条码、车间排程、PLM 或质量管理：这些只在企业版里，自己部署企业版的标价是每用户每月 61 美元。',
      lookElsewhereIfEn: 'You depend on full accounting, barcode scanning, shop-floor scheduling, PLM or quality management: these are Enterprise only, and running Enterprise on your own server is listed at $61 per user a month.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'twenty',
        heading: 'Odoo 对比 Twenty CRM：大而全 LGPL ERP 还是纯粹的现代开源 CRM？',
        headingEn: 'Odoo vs Twenty CRM: modular ERP suite vs focused modern CRM',
        pickThis: '必须把采购、库存、生产（MRP）和开票联动打通，接受社区版缺完整财务与条码模块（企业版自建需 $61/人/月 Custom）。',
        pickThisEn: 'Pick Odoo (LGPL-3.0 Community) when procurement, inventory and manufacturing (MRP) belong in the same suite ($61/user/mo Custom for Enterprise accounting/barcode).',
        pickOther: '只想轻量梳理销售线索、客户公司与商机漏斗，追求比老牌 ERP 更现代简洁的接口与定制对象（2 GB+ 内存起步）。',
        pickOtherEn: 'Pick Twenty CRM (AGPL-3.0) when your team strictly needs customizable contacts, accounts and deal pipelines without running full ERP modules.',
        confirmed: true,
      },
      {
        otherId: 'zammad',
        heading: 'Odoo 对比 Zammad：用 ERP 顺带管支持还是上专业 AGPL 工单台？',
        headingEn: 'Odoo vs Zammad: ERP suite vs dedicated $0 SAML helpdesk',
        pickThis: '售后问题强依赖 ERP 内部库存批次、采购单与开票信息同步，且企业全员已围绕 Odoo 部署运维。',
        pickThisEn: 'Pick Odoo when service teams work inside ERP inventory, manufacturing orders and invoicing under one database.',
        pickOther: '需要邮件/电话/社交全变成标准工单、SLA 督办及免费不限人数 SAML SSO 与全文附件检索（Zammad AGPL 自建无席位功能锁）。',
        pickOtherEn: 'Pick Zammad for dedicated ticket queues, SLAs, attachment indexing and uncapped $0 SAML 2.0 / OIDC SSO (10 GB total RAM recommended with Elasticsearch).',
        confirmed: true,
      },
      {
        otherId: 'chatwoot',
        heading: 'Odoo 对比 Chatwoot：企业资源总后台 vs 网站实时客服收件箱',
        headingEn: 'Odoo vs Chatwoot: ERP back office vs omnichannel live chat',
        pickThis: '重度关注供应链、订单履约与制造业 BOM 流程管理，客服沟通并非主要交互界面。',
        pickThisEn: 'Pick Odoo when core value sits in ERP purchasing, inventory and MRP rather than multi-channel web chat handling.',
        pickOther: '要把官网聊天窗、邮箱及社交私信汇总并配备自助帮助中心（MIT -ce 免费跑在 4 GB RAM 主机，角色/SSO 为 $19–$99/坐席）。',
        pickOtherEn: 'Pick Chatwoot when consolidating live web chat, email and social messages into a dedicated inbox on 4 GB RAM ($0 MIT -ce; $19–$99/agent EE).',
        confirmed: true,
      },
    ],
  },
  'cal-com': {
    fit: {
      considerIf: '个人需要免费创建多种预约链接，或团队想按年付费使用轮询排班和路由表单，每人每月 12 美元。',
      considerIfEn: 'You need unlimited personal booking links for free or team scheduling and routing at $12 per user per month billed annually.',
      lookElsewhereIf: '希望免费自建 MIT 版就跑起团队排班、工作流或 SAML SSO：维护者建议在个人非生产环境使用 cal.diy，团队功能均在闭源商业版中。',
      lookElsewhereIfEn: 'You expect free MIT self-hosting to give your team production round-robin routing or SAML SSO: maintainers recommend personal testing for cal.diy. Team features require a paid Cal.com plan.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'chatwoot',
        heading: 'Cal.com 对比 Chatwoot：预约日历转化还是实时聊天客服接待？',
        headingEn: 'Cal.com vs Chatwoot: team booking links vs live support inbox',
        pickThis: '销售或顾问团队需要通过日历预约链接与 Routing Forms 分配面谈时段（官方云个人 $0、Teams $12/人/月，cal.diy 仅建议个人非生产使用）。',
        pickThisEn: 'Pick Cal.com for automated round-robin meeting scheduling and calendar sync ($0 Individuals / $12 Teams on Cloud; the maintainers recommend personal testing for cal.diy).',
        pickOther: '要在官网即时回答访客问题、留资并沉淀为共享客服会话与帮助文档（Chatwoot -ce 支持生产自建 MIT 核心，4 GB 内存起步）。',
        pickOtherEn: 'Pick Chatwoot to answer visitor questions live in an omnichannel inbox with a built-in help center ($0 production MIT -ce on 4 GB RAM).',
        confirmed: true,
      },
    ],
  },
  appsmith: {
    fit: {
      considerIf: '工程团队需要连接内部数据库和 REST/GraphQL 接口快速出运营后台，有一台 8 GB 以上内存的服务器跑 Docker，且 Google 登录或常规角色够用。',
      considerIfEn: 'You need low-code internal dashboards over SQL and REST/GraphQL APIs, can run Docker Compose on an 8 GB+ RAM Linux server, and standard auth meets your security policy.',
      lookElsewhereIf: '只有 2–4 GB 内存小机器（不拆分外置数据库会吃满），或团队强依赖 SAML / OIDC 单点登录和 SCIM：这两项只包含在每月 2,500 美元（100 用户）的企业版中。',
      lookElsewhereIfEn: 'You want a minimal 2 GB RAM host without externalizing MongoDB/Redis/Postgres, or compliance mandates SAML / OIDC SSO and SCIM, which start at Appsmith’s $2,500/month (100-user) Enterprise tier.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'flagsmith',
        heading: 'Appsmith 对比 Flagsmith：内部运营看板还是功能灰度开关平台？',
        headingEn: 'Appsmith vs Flagsmith: internal admin apps vs BSD-3 feature flags',
        pickThis: '搭建连接 SQL 与 REST/GraphQL 的运营审批台；需预留 8 GB RAM 跑全套 Docker（或拆库），留意 SAML/OIDC SSO 跃升至 $2,500/月企业门槛。',
        pickThisEn: 'Pick Appsmith Apache-2.0 CE (appsmith-ce on 8 GB RAM) to build internal SQL/API admin UIs; note SAML/OIDC SSO jumps to $2,500/mo (100 users).',
        pickOther: '需要精细控制上线开关、百分比灰度与远程配置：Flagsmith 核心为 BSD-3-Clause（$0 无限调用自建），Cloud Scale-Up $250/月含 SSO，自建私有 SSO 须签约 Enterprise。',
        pickOtherEn: 'Pick Flagsmith (BSD-3-Clause) for runtime feature flags and rollouts ($0 self-hosted unlimited flags; Cloud SSO $250/mo, on-prem EE is Contact Sales).',
        confirmed: true,
      },
      {
        otherId: 'supabase',
        heading: 'Appsmith 对比 Supabase：前端低代码工具 vs PostgreSQL 后端底座',
        headingEn: 'Appsmith vs Supabase: low-code admin builder vs Apache-2.0 Postgres BaaS',
        pickThis: '数据库和接口已经就绪，只需快速拖拽表单与表格界面供内部运营/财务人员使用（Apache-2.0 appsmith-ce 不限自建人数）。',
        pickThisEn: 'Pick Appsmith when you already have databases/APIs and want a fast drag-and-drop internal admin UI without writing React screens.',
        pickOther: '产品需要终端用户 Auth、Postgres 行级安全（RLS）、Realtime 与 Storage 完整后端（Supabase 纯 Apache-2.0 零遥测，11 容器 Compose 跑单项目）。',
        pickOtherEn: 'Pick Supabase when you need the underlying Postgres Auth, PostgREST, Realtime and Storage platform (Apache-2.0, zero telemetry; 4–8 GB RAM).',
        confirmed: true,
      },
    ],
  },
  papermark: {
    fit: {
      considerIf: '融资或 B2B 销售团队需要带逐页统计、NDA 拦截、动态水印和自定义域名的 DocSend 替代品，愿意用 59–99 欧元官方托管或具备运维 S3 + Tinybird 能力。',
      considerIfEn: 'You want page-by-page pitch deck tracking, NDA gating, dynamic watermarks and custom domains as a DocSend alternative — either on Papermark Cloud (€59–€99/mo) or with engineering ops for S3 and Tinybird.',
      lookElsewhereIf: '希望单机一条轻量 Docker 命令离线跑通全部统计：官方自建架构强依赖 Postgres、S3/Vercel Blob、Resend 和 Tinybird 数据管线，且高级白标目录位于商业许可 ee/ 下。',
      lookElsewhereIfEn: 'You expect a zero-dependency single container: self-hosting relies on PostgreSQL, AWS S3 or Vercel Blob, Resend and Tinybird analytics pipelines, while white-label/enterprise modules live under commercial ee/.',
      confirmed: true,
    },
  },
  activepieces: {
    fit: {
      considerIf: '需要 MIT 核心开源且团队共享与 SSO 价格可控（Team $200/月涵盖 25 人、每月 5 万积分，超出 $0.007/积分）的 Zapier/n8n 替代方案，团队熟悉 TypeScript 且愿意按需配置 Postgres + Redis + S3。',
      considerIfEn: 'You want a permissive MIT-core workflow builder with predictable team pricing ($200/mo Team for 25 users + SSO, capped at 50,000 credits/mo plus $0.007/credit overage) and TypeScript extensibility, and can run Postgres, Redis and S3 in production.',
      lookElsewhereIf: '希望完全零外部对象存储单机运行大规模生产流，或要求免费自建版就内置多项目权限、白标 Embed SDK 与 SCIM（审计日志、自定义 RBAC、SCIM 与 Git Sync 在 Ultimate 另行报价，Embed 约 $36k/年）。',
      lookElsewhereIfEn: 'You want zero S3 object-storage dependencies in production, or expect free Community Edition to include multi-project isolation, white-label Embed SDK and SCIM (audit logs, custom RBAC, SCIM and Git Sync sit in custom-priced Ultimate; Embed is about $36k/yr).',
      confirmed: true,
    },
  },
  windmill: {
    fit: {
      considerIf: '工程团队希望直接用 Python / TypeScript / SQL 写可版本控制的自动化流和内部后台，想要仅靠 PostgreSQL（免装 Redis）的自托管架构，且免费版内置 OAuth SSO 最多 10 人、3 个工作区、50 名用户的上限够用。',
      considerIfEn: 'Your engineers prefer writing versioned Python, TypeScript and SQL over dragging no-code boxes, want a Postgres-only stack without Redis, and CE limits fit (built-in OAuth SSO for up to 10 users, 3 workspaces, 50 users).',
      lookElsewhereIf: '主要由非技术运营人员拖拽搭自动化（n8n / Activepieces 更直观），或合规要求免费就提供 SAML、SCIM、自定义 OAuth 与审计日志（均需 $120+/月企业版），或必须使用纯 AGPL 二进制：官方 CE 镜像含非公开专有代码，纯 AGPL 需不带 enterprise 开关自行编译。',
      lookElsewhereIfEn: 'Non-technical ops staff will build most automations via drag-and-drop, compliance needs free SAML, SCIM, custom OAuth or audit logs (all Enterprise from $120/mo), or you need pure-AGPL binaries: official CE images bundle proprietary code, so pure AGPL means building from source without the enterprise flag.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'appsmith',
        heading: 'Windmill 对比 Appsmith：代码优先脚本后台 vs 拖拽式 Retool 替代品',
        headingEn: 'Windmill vs Appsmith: code-first internal tools vs drag-and-drop Retool alternative',
        pickThis: '研发团队习惯直接写 Python / TypeScript / SQL 并统一管理定时流与内部页面，且只需 PostgreSQL（每 Worker 限 2 GB 内存），同时希望在 10 人以内免费用到内置 OAuth SSO（注意官方 CE 镜像含专有代码，SAML/SCIM 需 $120+/月 EE）。',
        pickThisEn: 'Pick Windmill when engineers write Python, TypeScript or SQL for both background flows and internal UIs on a Postgres-only stack (2 GB per worker) and fit CE caps (up to 10 built-in OAuth SSO users; SAML/SCIM and pure-AGPL binaries require EE or source builds).',
        pickOther: '重点是让团队通过拖拽快速搭建面向运营/客服的内部 CRUD 面板替代 Retool，且需要宽松 Apache-2.0 核心、自建无限人数无席位墙（8 GB 内存 Docker 主机，无需为普通角色付费，仅 SAML/OIDC SSO 需企业版）。',
        pickOtherEn: 'Pick Appsmith when you want a drag-and-drop self-hosted Retool alternative for CRUD admin screens under Apache-2.0 with unlimited self-hosted users on an 8 GB RAM Docker host (paid Business/Enterprise only for custom roles or SAML/OIDC SSO).',
        confirmed: true,
      },
    ],
  },
  flagsmith: {
    fit: {
      considerIf: '开发团队只需要稳定的特性开关、用户分群与百分比灰度，希望用宽松的 BSD-3-Clause 核心自建免去按席位或高流量 API 账单（仅付 Postgres + API 服务器），或初创团队选 Cloud Start-Up $40/月。',
      considerIfEn: 'Your engineers want feature flags, segments and percentage rollouts without LaunchDarkly seat taxes on a permissive BSD-3-Clause core (or $40/mo Cloud Start-Up with 1M requests and Scheduled Flags).',
      lookElsewhereIf: '要在自有私有云或内网服务器开启 SAML 2.0、LDAP、RBAC 与变更审批流：这些模块只存在于私有商业镜像，必须联系官方签约自建 Enterprise（Cloud 的 $250/月 Scale-Up 并不涵盖自建端解锁）。',
      lookElsewhereIfEn: 'Compliance requires SAML 2.0, LDAP, RBAC, Change Requests or Audit Logs on self-hosted servers: those modules live inside private Enterprise images (Contact Sales; Cloud’s $250/mo Scale-Up does not unlock on-prem EE).',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'supabase',
        heading: 'Flagsmith 对比 Supabase：专业开关灰度和全栈 BaaS 怎么配合？',
        headingEn: 'Flagsmith vs Supabase: feature flag rollouts vs Postgres app backend',
        pickThis: '重点控制多环境开关、受众分群、百分比放量与服务端本地缓存求值，以宽松 BSD-3-Clause 自建跑无限请求。',
        pickThisEn: 'Pick Flagsmith (BSD-3-Clause) when teams need staged percentage rollouts, segments and server-side local flag evaluation with zero per-call taxes.',
        pickOther: '负责终端用户 Auth、Postgres 行级安全（RLS）、Realtime 与文件存储，采用纯 Apache-2.0 且自建零遥测（4–8 GB 内存运行 11 容器栈）。',
        pickOtherEn: 'Pick Supabase (Apache-2.0, zero telemetry) as the core Postgres database, user Auth, Storage and Edge Functions platform underneath your app.',
        confirmed: true,
      },
      {
        otherId: 'uptime-kuma',
        heading: 'Flagsmith 对比 Uptime Kuma：发布回滚开关 vs 线上可用性监控',
        headingEn: 'Flagsmith vs Uptime Kuma: release kill-switches vs endpoint monitoring',
        pickThis: '用于在不停服重新部署的前提下瞬间关停线上故障功能或灰度发布（注意自建私有 SAML SSO 须签 Enterprise）。',
        pickThisEn: 'Pick Flagsmith to gate and kill-switch production features safely in runtime without redeploying code.',
        pickOther: '用于在发版前后监控服务接口与证书心跳并对外展示无品牌自定义状态页（纯 MIT 开源，$5/月单容器 VPS 即可上线，勿挂 NFS）。',
        pickOtherEn: 'Pick Uptime Kuma (MIT) on a $5/mo single-container VPS for unlimited endpoint probing, 90+ alerts and custom white-label status pages.',
        confirmed: true,
      },
    ],
  },
  'uptime-kuma': {
    fit: {
      considerIf: '中小团队需要一台 $5–$12/月 VPS 跑通上百条 HTTP/TCP/证书监控，同时拥有无限自定义域名、完全无官方角标的状态页，并满足纯 MIT 协议无任何闭源隐藏目录。',
      considerIfEn: 'A lean engineering team wants unlimited HTTP/TCP monitors and zero-branding custom status pages on a $5–$12/mo Linux VPS under a pure MIT license with zero paid gates.',
      lookElsewhereIf: '需要开箱即用的多地域探针投票防误报、全球运营商语音电话/短信叫醒排班、内置状态页访客 SSO 与邮件订阅者列表，或存储卷只能挂载 NFS（官方明确不支持 NFS）。',
      lookElsewhereIfEn: 'You need turnkey multi-region quorum probing, carrier PSTN phone/SMS on-call schedules, built-in status-page SSO or subscriber mailers, or can only run containers on NFS mounts (explicitly unsupported).',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'flagsmith',
        heading: 'Uptime Kuma 对比 Flagsmith：发现线上故障后如何最快止血？',
        headingEn: 'Uptime Kuma vs Flagsmith: detecting outages vs runtime kill-switches',
        pickThis: '在独立 $5–$12/月 VPS 上持续拨测 HTTP/TCP/Docker 端点与公开状态页（100% 纯 MIT 开源，无功能付费墙）。',
        pickThisEn: 'Pick Uptime Kuma (MIT) to catch endpoint downtime and certificate expiry immediately with unlimited monitors and zero-branding status pages.',
        pickOther: '告警触发后通过开关把故障新特性实时降级关闭，避免整夜紧急回滚（BSD-3-Clause 核心自建 $0；Cloud $40/$250 档可选）。',
        pickOtherEn: 'Pair with Flagsmith (BSD-3-Clause) so engineers can shut off a misbehaving feature flag in seconds instead of waiting on a full deploy rollback.',
        confirmed: true,
      },
    ],
  },
  directus: {
    fit: {
      considerIf: '团队需要直接在现有 PostgreSQL / MySQL 库之上生成管理员面板与 REST/GraphQL API，且要么控制在 3 席位与 25 张表内（Core 免费无 SSO），要么满足年营收 <$5M 且员工 <50 人的 Open Innovation Grant 免付费条件。',
      considerIfEn: 'You want an instant admin studio and REST/GraphQL API over an existing SQL database, and either fit within Core’s 3-seat / 25-collection limit (no SSO) or qualify for the free <$5M revenue & <50 staff Open Innovation Grant.',
      lookElsewhereIf: '公司年营收已达 $5M 或员工满 50 人且业务表超过 25 张（或成员超 3 人 / 需 SSO），否则自建直接撞上 $499/月年付（$5,988/年）Team 断崖；同时留意 Grant 版本强制开启不可关闭的遥测统计。',
      lookElsewhereIfEn: 'Your company exceeds $5M revenue or 50 staff and uses >3 seats, >25 collections, or SSO (triggering the $499/mo annual Team cliff)—Appsmith Apache-2.0 CE avoids seat and collection caps on an 8 GB RAM host—or compliance bars the Grant’s mandatory telemetry.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'appsmith',
        heading: 'Directus 对比 Appsmith：在自有数据库上搭内部管理后台选谁？',
        headingEn: 'Directus vs Appsmith: building internal admin panels over SQL',
        pickThis: '需要直接围绕现成 PostgreSQL/MySQL 表结构自动生成后台与 REST/GraphQL/MCP 数据接口，且符合 3 席 / 25 表或 <$5M & <50 人资助门槛时选 Directus。',
        pickThisEn: 'Pick Directus when you want auto-generated CRUD admin views plus REST/GraphQL APIs directly over existing SQL tables and fit Core (3 seats / 25 collections) or the <$5M & <50 staff Grant.',
        pickOther: '公司超过 $5M / 50 人且需要给几十名客服/财务不限席位与表数量做审批后台（谷歌登录或标准角色即可），Appsmith Apache-2.0 CE 在 8 GB 内存主机上完全免费无席位墙。',
        pickOtherEn: 'Pick Appsmith Apache-2.0 CE on an 8 GB RAM host when >50 staff companies need unlimited internal users and SQL tables without MSCL seat/collection cliffs ($2,500/mo only if SAML/OIDC SSO is mandatory).',
        confirmed: true,
      },
      {
        otherId: 'supabase',
        heading: 'Directus 对比 Supabase：内部运营数据中台 vs 终端应用全栈 BaaS',
        headingEn: 'Directus vs Supabase: ops CRUD studio vs end-user Postgres BaaS',
        pickThis: '重点围绕已有关系库为内部团队生成数据工作室、内容模型与 Flows 审批流，且在 3 席 / 25 表内或符合 <$5M / <50 人免费 Grant。',
        pickThisEn: 'Pick Directus (MSCL-1.0-GPL) for instant no-code SQL data studios and content workflows within Core limits or the <$5M / <50 staff Grant.',
        pickOther: '打造面向外部 SaaS 客户的完整产品后端，需要终端注册登录（Auth + Postgres RLS）、实时推送与纯 Apache-2.0 零遥测且无表数量/席位上限（11 容器跑单项目）。',
        pickOtherEn: 'Pick Supabase (Apache-2.0, zero telemetry) when shipping external apps requiring end-user Auth, Postgres RLS, Realtime and Edge Functions without seat/table cliffs.',
        confirmed: true,
      },
    ],
  },
  nocodb: {
    fit: {
      considerIf: '公司内部团队想在自有 PostgreSQL 上免费用齐不限行数、全部 6 种视图（含看板/日历/地图）与行评论（每库 ≤2 条自动流够用），或 10+ 人团队上官方云想吃满 $108/$216（付满 9 席享无限用户）封顶红利。',
      considerIfEn: 'Your internal team wants unlimited rows, all 6 views (including Kanban, Calendar and Map) and record comments for $0 on PostgreSQL (with <=2 workflows/base), or 10+ users on NocoDB Cloud want the 9-seat flat cap ($108 Plus / $216 Business).',
      lookElsewhereIf: '需要对外提供商业托管服务（违反 SUL 1.0），已在 SQLite/MySQL 上部署却想买许可证（官方强制要求 PostgreSQL），或自建需要 SSO + 行级权限 + 审计日志却不想付 $45/编辑席/月 Scale（Baserow Advanced 仅 $18/人/月）。',
      lookElsewhereIfEn: 'You plan to resell hosted access (barred by SUL 1.0), run SQLite/MySQL and expect to activate a paid key (PostgreSQL mandatory), or need self-hosted SSO + Audit Logs without paying $45/editor/mo on Scale (Baserow Advanced is $18/user/mo).',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'directus',
        heading: 'NocoDB 对比 Directus：把现有 PostgreSQL 变成业务操作台选谁？',
        headingEn: 'NocoDB vs Directus: spreadsheet grid vs admin studio over PostgreSQL',
        pickThis: '业务团队习惯像 Excel/Airtable 一样直接在表格、看板、日历里协作录数，且不希望撞上 Directus Core 仅 3 席 / 25 张表的免费上限时，NocoDB 社区版不限席位和表数。',
        pickThisEn: 'Pick NocoDB when non-technical staff prefer an Airtable-like grid/Kanban/Calendar experience and you want to avoid Directus Core’s 3-seat / 25-collection free ceiling.',
        pickOther: '团队更看重围绕复杂关系库自动生成规范的 REST / GraphQL 接口与后台表单，且符合年收 <$5M 且 <50 人免费 Grant（或愿意上 $499/月 Team）时选 Directus。',
        pickOtherEn: 'Pick Directus when engineers want instant REST/GraphQL APIs and structured relational admin forms, and you fit Core (<=3 seats, <=25 tables) or the <$5M / <50 staff Grant.',
        confirmed: true,
      },
      {
        otherId: 'supabase',
        heading: 'NocoDB 对比 Supabase：免代码多维表格台 vs 全栈后端 BaaS',
        headingEn: 'NocoDB vs Supabase: spreadsheet workspace vs full Postgres BaaS',
        pickThis: '重在让非技术运营在现成库上用看板/网格协同录表（SUL 1.0 免费自建，注意 SSO 需迁 Postgres 并按 $24/$45 席位计费）。',
        pickThisEn: 'Pick NocoDB (SUL 1.0) when internal staff work primarily in Airtable-style grids, Kanban boards and calendar views over existing SQL data.',
        pickOther: '需要纯正 OSI Apache-2.0 协议给外部软件产品供数、管用户认证与 Edge Functions（单项目 11 个容器 Compose 栈，4–8 GB 内存）。',
        pickOtherEn: 'Pick Supabase (Apache-2.0) when engineers build customer applications needing Auth, RLS, Storage and Realtime rather than an internal spreadsheet UI.',
        confirmed: true,
      },
    ],
  },
  baserow: {
    fit: {
      considerIf: '重视宽松的 MIT 核心协议与永久不限行数/API 并发的自托管底座，或者中大团队在自建环境需要一次性配齐 RBAC、字段权限、SAML/OIDC SSO 与审计日志（Advanced 仅 $18/人/月年付，且只读/评论成员免费）。',
      considerIfEn: 'You value a permissive MIT core with unlimited self-hosted rows and API concurrency, or your self-hosted team needs RBAC, field permissions, SAML/OIDC SSO and Audit Logs bundled at $18/user/mo annual (with free read/comment users).',
      lookElsewhereIf: '希望 $0 免费自建版就直接带齐看板/日历视图、行评论和 Excel 导出（这些在 Baserow 需 $10/人/月 Premium，而 NocoDB 社区版免费包含），或想用官方云免费档跑超 3,000 行与高频并发 API。',
      lookElsewhereIfEn: 'You expect $0 self-hosting to include Kanban/Calendar views, row comments and Excel export out of the box (gated at $10/user/mo Premium here, free on NocoDB CE), or plan to push >3,000 rows or >10 concurrent API calls on Cloud Free.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'supabase',
        heading: 'Baserow 对比 Supabase：MIT 无代码数据库台还是 11 容器 Apache-2.0 后端？',
        headingEn: 'Baserow vs Supabase: MIT no-code tables vs Apache-2.0 Postgres BaaS',
        pickThis: '希望直接开箱用 MIT OSE 核心做表格建模、无代码应用搭建并支持单镜像一体部署（需要 SSO 与 RBAC 时为 $18/人/月且只读员免费）。',
        pickThisEn: 'Pick Baserow (MIT core) for turnkey no-code tables, optional all-in-one container setup, and $18/user/mo bundled RBAC + SAML SSO with free read-only seats.',
        pickOther: '由工程团队写代码直连 Postgres Auth、行级权限策略（RLS）、WebSocket 实时推送与函数计算，需要零商业目录与零遥测（11 容器运行单个项目）。',
        pickOtherEn: 'Pick Supabase (Apache-2.0) when developers write custom apps around Postgres Auth, RLS policies, Realtime websockets and Edge Functions.',
        confirmed: true,
      },
    ],
  },
  supabase: {
    fit: {
      considerIf: '全栈团队需要纯正 Apache-2.0 协议（零遥测回传）的一站式 PostgreSQL + Auth + PostgREST + Realtime + Storage 底座，且具备 Linux/Docker 运维能力维护一台 4–8 GB 内存服务器与自主备份方案。',
      considerIfEn: 'Your engineering team wants a permissive Apache-2.0 Postgres + Auth + REST + Realtime + Storage stack with zero telemetry, and has Docker/Postgres ops capacity to maintain a 4–8 GB+ RAM host and WAL backups.',
      lookElsewhereIf: '一家外包/矩阵团队想在一台机器上用同一套 Studio 面板切管十几个独立小项目（自建单实例硬锁单项目），或强依赖开箱即用的数据库分支（Branching）、托管按秒 PITR 与 Management API。',
      lookElsewhereIfEn: 'You run many small client apps and expect multi-project Studio switching on one install (self-hosted runs 11 containers per single project), or rely on turnkey database Branching, managed PITR and the Management API.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'directus',
        heading: 'Supabase 对比 Directus：同样基于 PostgreSQL 生成后端接口有什么区别？',
        headingEn: 'Supabase vs Directus: developer BaaS vs ops data studio on PostgreSQL',
        pickThis: '面向C端或SaaS外部用户开发产品，需要内置终端用户注册登录（Auth + PostgreSQL RLS 行级安全）、WebSocket 实时推送、对象存储与边缘函数，且要求纯 Apache-2.0 无席位上限时选 Supabase。',
        pickThisEn: 'Pick Supabase when building customer-facing SaaS apps needing end-user Auth with Postgres RLS, Realtime websockets, S3-compatible Storage and Edge Functions under pure Apache-2.0.',
        pickOther: '核心诉求是给公司内部运营、编辑和客服一套零代码可视化数据增删改查（CRUD）工作台与审批流，而非让前端工程师手写 SQL 策略时选 Directus。',
        pickOtherEn: 'Pick Directus when internal operations, editors or support teams need a polished no-code CRUD admin studio and approval flows on top of existing SQL tables.',
        confirmed: true,
      },
      {
        otherId: 'flagsmith',
        heading: 'Supabase 对比 Flagsmith：把功能开关放进 Postgres 还是专库灰度？',
        headingEn: 'Supabase vs Flagsmith: Postgres config rows vs dedicated BSD-3 feature flags',
        pickThis: '负责整个产品的数据库、用户注册鉴权（RLS）与对象存储底座；极少数全局布尔配置可直接读数据库，避免多维护一套服务。',
        pickThisEn: 'Pick Supabase as your primary Postgres Auth, Storage and Realtime platform where simple app settings live in SQL rows.',
        pickOther: '需要跨端分群发布、百分比放量、定时生效（Scheduled Flags）与毫秒级 SDK 本地求值：直接配 BSD-3-Clause 的 Flagsmith 省掉自写灰度逻辑。',
        pickOtherEn: 'Pair with Flagsmith (BSD-3-Clause) once rollouts require audience segments, percentage splits and server-side SDK evaluation.',
        confirmed: true,
      },
      {
        otherId: 'uptime-kuma',
        heading: 'Supabase 对比 Uptime Kuma：如何低成本监控自建 11 容器栈可用性？',
        headingEn: 'Supabase vs Uptime Kuma: guarding a 11-container BaaS with $5 uptime checks',
        pickThis: '生产应用的核心全栈底座（注意自建一套至少需要 2 核 4 GB—推荐 8 GB 内存，并要自主管理备份升级与密钥轮换）。',
        pickThisEn: 'Run Supabase on an external 4–8 GB RAM host for Auth, PostgREST and Postgres with zero self-hosted telemetry.',
        pickOther: '在另台 $5/月独立小机上部署纯 MIT 开源的 Uptime Kuma 持续拨测 Supabase API 与状态页（切忌与主库同挂单机以免连带失声）。',
        pickOtherEn: 'Deploy Uptime Kuma (MIT) on a separate $5/mo VPS to probe your self-hosted Supabase endpoints cleanly without single-host blind spots.',
        confirmed: true,
      },
    ],
  },
  firecrawl: {
    fit: {
      considerIf: '团队需要把复杂网页直接转为干净 Markdown/JSON 喂给 AI Agent，且愿意按量买 Firecrawl Cloud（$16–$599/月年付）直接用自带浏览器、Agent 与增强反爬代理，或已有运维能扛含 7 个服务的 Compose 栈。',
      considerIfEn: 'Your AI team needs clean Markdown/JSON scraping and either prefers Firecrawl Cloud ($16–$599/mo annual) for managed Browser, Agent and enhanced anti-bot proxies, or has DevOps capacity for the 7-service Docker stack.',
      lookElsewhereIf: '只是抓取普通文档/静态站喂 RAG 却不想在服务器上维护 7 容器全栈（纯 Apache-2.0 的 Crawl4AI 单容器轻得多），或者重度依赖 LLM JSON 抽取但未把每页 5 倍积分（1+4）与 403/404 扣费算进预算。',
      lookElsewhereIfEn: 'You mainly crawl standard pages for RAG without operating a 7-service stack (Apache-2.0 Crawl4AI runs in a single container), or expect heavy JSON extraction without budgeting for 5x credits/page (1+4) and 403/404 billing.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'crawl4ai',
        heading: 'Firecrawl 对比 Crawl4AI：7 容器 AGPL 抓取栈还是单容器 Apache-2.0？',
        headingEn: 'Firecrawl vs Crawl4AI: 7-service AGPL stack vs single-container Apache-2.0',
        pickThis: '需要 Firecrawl Cloud 独占托管 Browser、Agent 与增强反爬代理，或用官方 Search / Monitor / 开箱 JSON 抽取时选 Firecrawl。',
        pickThisEn: 'Pick Firecrawl when you want managed Cloud Browser, Agent, enhanced anti-bot proxies, Search or Monitor checks without building your own proxy pool.',
        pickOther: '打算私有化自建、要求宽松 Apache-2.0 无传染协议与单容器低运维，或云端抓静态/轻反爬站且拒绝失败扣费时选 Crawl4AI。',
        pickOtherEn: 'Pick Crawl4AI when self-hosting under permissive Apache-2.0 with 1 container, or when Cloud plain/browser credit rates ($8.33–$82.50/mo annual) and 0-fee failed calls beat Firecrawl.',
        confirmed: true,
      },
    ],
  },
  crawl4ai: {
    fit: {
      considerIf: '想要纯 Apache-2.0 无传染协议且只需单个 Docker 容器（自带 FastAPI 与调试面板）的 AI 爬虫，或云端按静态 0.1 / 浏览器 0.8 积分精细扣费且失败调用不花钱。',
      considerIfEn: 'You want a permissive Apache-2.0 AI crawler shipping in a single Docker container with built-in REST APIs, or Cloud billing at 0.1–0.8 credits/page with zero charges on failed scrapes.',
      lookElsewhereIf: '需要云端独占的托管 Agent、Browser 与全自动抗强反爬代理池（且自建团队不愿自行对接住宅代理），或经常连续抓取重度反爬站导致按 3 积分/页消耗过快。',
      lookElsewhereIfEn: 'You need turnkey managed Browser, Agent and anti-bot proxies out of the box without managing residential proxy pools, or mostly scrape hard anti-bot targets billed at 3 credits/page on Cloud.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'firecrawl',
        heading: 'Crawl4AI 对比 Firecrawl：宽松单容器开源还是云端反爬与生态更强？',
        headingEn: 'Crawl4AI vs Firecrawl: permissive single-container OSS vs managed Cloud stack',
        pickThis: '看重 Apache-2.0 可自由嵌入商业产品、单容器低运维成本，或需要 $8.33/月入门云与失败不扣费规则时选 Crawl4AI。',
        pickThisEn: 'Pick Crawl4AI for permissive Apache-2.0 embedding, 1-container self-hosting, $8.33/mo annual Starter Cloud, and zero charges on blocked/failed scrapes.',
        pickOther: '更看重 Firecrawl Cloud 开箱 Browser/Agent 与增强反爬代理，或不想在 0.9.0+ 自建环境里自行搭配外部反爬代理池时选 Firecrawl。',
        pickOtherEn: 'Pick Firecrawl when Cloud-only Browser, Agent, enhanced anti-bot proxies, Search and Monitor endpoints outweigh Apache-2.0 self-hosting simplicity.',
        confirmed: true,
      },
    ],
  },
  openclaw: {
    fit: {
      considerIf: '需要 MIT 纯开源、零席位税的自主 AI 助理与多聊天渠道网关，复用团队现有的 Claude Code / Codex CLI 或自带模型接口，并能规范地跑在独立 VPS 或隔离容器内避免越权访问主力开发机。',
      considerIfEn: 'You want an MIT-licensed autonomous AI assistant and chat gateway with zero seat fees, reusing Claude Code / Codex CLI logins or BYO model keys inside an isolated VPS or container boundary.',
      lookElsewhereIf: '期望“一个实例共享给互不信任的外部客户或跨部门多租户使用”（官方安全文档明示单网关仅对应单一信任边界）、要求开箱即默认开启沙箱，或完全不接受在沙箱外额外盯紧大模型持续自主调用产生的月度 Token 账单。',
      lookElsewhereIfEn: 'You expect hostile multi-tenant isolation across untrusted users on one gateway (docs warn one trust boundary per gateway), want sandboxing enabled out of the box, or cannot meter frontier-model API token spend.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'n8n',
        heading: 'OpenClaw 对比 n8n：自主对话式 AI 助理还是固定节点工作流？',
        headingEn: 'OpenClaw vs n8n: autonomous chat agent vs deterministic workflow DAG',
        pickThis: '需要 AI 在聊天窗口里自主调用终端工具、读写文件、跨会话决策，且必须采用无商业转售限制与无 SSO 付费墙的纯 MIT 协议时选 OpenClaw（自建只需买隔离 VPS + 自带模型 Token）。',
        pickThisEn: 'Pick OpenClaw (MIT) when you want an autonomous conversational agent executing tools and multi-step tasks across chat channels with zero seat or sharing license walls.',
        pickOther: '业务是固定触发器驱动、必须可预测可回放的 API 自动化（如 Webhook 进 CRM 写库发邮件），且需 400+ 现成连接器与可视化审计节点时选 n8n（注意 SUL 协议与 €667/月团队共享门槛）。',
        pickOtherEn: 'Pick n8n when you need deterministic, replayable webhook/API pipelines across 400+ SaaS integrations—keeping its SUL commercial boundary and €667/mo team-sharing cliff in mind.',
        confirmed: true,
      },
    ],
  },
  pipecat: {
    fit: {
      considerIf: '工程团队需要宽松 BSD-2-Clause 开源的 Python 语音/多模态 Agent 编排框架（支持随意对接 Deepgram/ElevenLabs/OpenAI），或在 Pipecat Cloud 上以 $0 月租保底 + $0.01/分钟起跑无限并发的 1:1 语音会话。',
      considerIfEn: 'Your engineers want a permissive BSD-2-Clause Python framework for real-time voice/multimodal pipelines across any STT/LLM/TTS provider, or $0-base unlimited-concurrency hosting on Pipecat Cloud ($0.01/active min + free 1:1 WebRTC voice).',
      lookElsewhereIf: '希望开箱即用带可视化管理界面的语音客服后台、不想自写 Python 流水线，或者只用低并发 WebRTC 房间且已算过 LiveKit Cloud 的 1k–50k 打包分钟套餐与内置推理计费更省心。',
      lookElsewhereIfEn: 'You want a no-code voice agent console without writing Python pipelines, or prefer LiveKit Cloud’s bundled 1k/5k/50k-minute Build/Ship/Scale tiers with integrated inference billing.',
      confirmed: true,
    },
    comparisons: [
      {
        otherId: 'livekit',
        heading: 'Pipecat 对比 LiveKit：实时语音 AI 选编排框架还是 WebRTC 传输底座？',
        headingEn: 'Pipecat vs LiveKit: Python voice orchestration vs WebRTC media transport',
        pickThis: '核心痛点是把多段流式 STT、LLM、TTS、打断检测与 Daily/Twilio/LiveKit 传输层自由拼成可移植 Python Agent（BSD-2-Clause），且想在云端享受 $0 月租保底与不限并发实例扩展时选 Pipecat。',
        pickThisEn: 'Pick Pipecat (BSD-2-Clause) for transport-agnostic Python voice agent pipelines with $0 monthly Cloud base fees, unlimited concurrency, and free 1:1 Daily WebRTC voice.',
        pickOther: '本身就要自建高并发音视频房间/SFU 传输与浏览器录制（Egress），或想用统一 LiveKit Agents SDK + LiveKit Cloud 打包分钟套餐（$0/$50/$500 档，Scale 档起支持 HIPAA/RBAC）时选 LiveKit。',
        pickOtherEn: 'Pick LiveKit (Apache-2.0) when you need the underlying WebRTC SFU, Egress recording, or LiveKit Cloud’s bundled $0/$50/$500 tiers with built-in HIPAA/RBAC starting at $500/mo Scale.',
        confirmed: true,
      },
    ],
  },
};

// 英文详情页在搜索结果里显示的摘要：先说结论（免不免费、什么许可证、要花多少、最要紧的一条注意事项），160 个字符以内。
// 2026-10-13 按搜索量改的：人们搜的是 pricing、free、cost，不是 commercial use。内容都来自各项目已确认的五件事，没有新的事实。
// 改了五件事里的数（价格、配置）要回来同步这里。没写的项目用 whatEn。
const SEARCH_TITLE_ZH: Partial<Record<string, string>> = {
  activepieces: 'Activepieces 自建成本与团队版定价',
  bigbluebutton: 'BigBlueButton 课堂部署与带宽估算',
  chatwoot: 'Chatwoot 价格与免费社区版边界',
  directus: 'Directus 12 许可与免费资格试算',
  invoiceninja: 'Invoice Ninja 商用许可与去品牌费用',
  livetalking: 'LiveTalking 数字人部署与显存需求',
  medusa: 'Medusa 无头电商价格与自建要求',
  openavatarchat: 'OpenAvatarChat 部署与模型商用限制',
  opensourcepos: 'OSPOS 开源收银系统的部署与商用条件',
  tastyigniter: 'TastyIgniter 餐厅点餐系统与扩展费用',
  windmill: 'Windmill 社区版上限与企业版试算',
  woocommerce: 'WooCommerce 开店成本与付费扩展',
  zammad: 'Zammad 免费社区版、许可与内存',
  supabase: '自建 Supabase 的主机配置和月费试算',
  'cal-com': 'Cal.com 价格与套餐，免费版限制和团队年费',
  'uptime-kuma': 'Uptime Kuma 自建监控与状态页成本',
};

const SEARCH_SUMMARY_ZH: Partial<Record<string, string>> = {
  kolibri: '断网时怎样给学生分发课程？了解 Kolibri 如何在本地网络提供离线学习，以及部署设备、内容授权和维护成本。',
  baserow: 'Baserow 自建版能存多少行？对比免费核心、Premium 和 Advanced，查清看板、日历、Excel 导出、SSO 与审计日志的收费门槛。',
  chatwoot: '自建 Chatwoot 社区版（-ce）免费到哪一步？核对企业目录功能限制、服务器内存要求，以及自定义角色与 SAML 单点登录的收费门槛。',
  directus: 'Directus 12 在 MSCL-1.0-GPL 下何时免费、何时触发付费升级？输入营收、人数、席位与表数量，即时核对免费资助资格与月费断崖。',
  medusa: 'Medusa 核心采用 MIT 协议可免费自建（需 Postgres 与 Redis），核对后台店面成本、企业版 RBAC/SSO 门槛与官方托管月费。',
  nocodb: 'NocoDB 可将现有数据库变成协作表格。对比自建与托管方案的视图、席位限制和费用，了解 SAML 单点登录与行级权限分别在哪一档开放。',
  supabase: '用两档服务器配置估算自建 Supabase 的主机、备份和维护费用。按项目数和流量与 Pro 对比，算出每月能花多少时间维护。',
  windmill: '官方 Windmill 社区版镜像含专有代码且设有席位与 OAuth 上限。按工程师与 Worker 数量试算自建免费边界与企业版月费。',
  zammad: 'Zammad 社区版在 AGPL-3.0 下免费提供不限席位的 SAML 单点登录与工单规则，核对包含 Elasticsearch 的服务器内存门槛与官方托管价格。',
  'cal-com': 'Cal.com 一个人免费用到哪一步？调整接受预约的人数，对比轮流分配预约和单点登录的月费、年费，以及自建 cal.diy 的功能限制。',
};

export function ossSearchTitleZh(id: string, name: string): string {
  return SEARCH_TITLE_ZH[id] ?? `${name}：能不能商用、部署难不难、成本多少`;
}

export function ossSearchSummaryZh(id: string): string | undefined {
  return SEARCH_SUMMARY_ZH[id];
}

const SEARCH_SUMMARY_EN: Record<string, string> = {
  moodle: 'Free to self-host under GPL-3.0, on 1 GB of RAM. Moodle’s own hosting, MoodleCloud, is about $170 to $2,110 a year for 50 to 750 users, with no plugins.',
  'canvas-lms': 'Free under AGPL-3.0, but hard to self-host: a 19-section install guide and 8 GB of RAM. Change the code and you must offer users your source.',
  kolibri: 'Free under MIT, commercial use allowed. Installers for Windows, Linux, macOS, Raspberry Pi and Android. Built for offline classrooms, not for selling courses.',
  bigbluebutton: 'Free under LGPL-3.0, paid classes allowed. The server is the cost: the stated production minimum is 8 cores, 16 GB of RAM and 250 Mbps symmetrical bandwidth.',
  jupyterhub: 'JupyterHub is an open-source multi-user Jupyter notebook server: each student gets an isolated environment on one Linux host. Free under BSD-3-Clause.',
  woocommerce: 'The plugin is free (GPL), with no platform fee or revenue share. Woo’s own estimate: hosting $25 to $350 a month, extensions $29 to $299 a year each.',
  prestashop: 'Free under OSL-3.0. Modify the core and run a public store on it, and your version must be OSL-3.0 too. Official hosted plan from €24 a month before VAT.',
  bagisto: 'Free under MIT, commercial use allowed. One Docker command starts a full store. Official cloud hosting from $25 a month. Multi-vendor is a $449 extension.',
  medusa: 'Medusa is a TypeScript commerce platform: a backend and admin, you build the storefront. The core is free under MIT; staff roles and SSO need Enterprise.',
  saleor: 'Free under BSD-3-Clause, one version with no feature limits. Hard to self-host: six services to assemble. Saleor Cloud for commercial use from $1,599 a month.',
  shopware: 'The code is MIT and the Community Edition is free. Above €1M in yearly sales you need a paid plan, from €600 a month, to keep buying and updating extensions.',
  opensourcepos: 'Free under MIT terms plus one rule: the footer credit stays on every page, so no reselling under your own brand. Runs on 512 MB of RAM. No card reader support.',
  tastyigniter: 'Free under MIT. Online ordering and reservations are in the free core; table ordering and dine-in extensions are $49 a year each. It is not a point of sale.',
  livetalking: 'Free under Apache-2.0, commercial use allowed. Videos you publish on video platforms must carry its watermark. Needs a GPU: RTX 3060 or better.',
  livekit: 'Apache-2.0 SFU & Egress. Allow 4 CPUs/4 GB per Egress instance. Cloud: 5k SFU min free then $50/mo. Agents: Build $0, Ship $50, Scale $500.',
  openavatarchat: 'The project is Apache-2.0. Two of its models need a license check before commercial use: SenseVoice and one FlashHead component. Needs a GPU or paid APIs.',
  chatwoot: 'Is Chatwoot Enterprise free to self-host? Check MIT (-ce) vs commercial limits, RAM sizing, and run the interactive agent & SSO bill calculator.',
  zammad: 'Zammad Community includes uncapped SAML & OIDC SSO under AGPL-3.0, if your server fits Elasticsearch RAM rules. Check hardware sizing vs Hosted plans.',
  odoo: 'The Community edition is free under LGPL-3.0, but leaves out full accounting, barcode, shop floor, PLM and Quality. Enterprise is $31.10 per user a month.',
  n8n: 'Free to self-host for internal use; hosting for clients requires a commercial license. Cloud starts at €20/mo billed annually.',
  twenty: 'Twenty CRM is $0 to self-host under AGPL-3.0 (2 GB+ RAM, unlimited users). Self-hosted SSO & row permissions cost $19/user/mo; Cloud is $9 or $39/user/mo.',
  invoiceninja: 'Free to self-host under ELv2 for core invoicing; no reselling as SaaS. A $40/yr white-label key removes client branding and enables e-invoicing.',
  'cal-com': 'Cal.com pricing starts at $0 for one host. Calculate monthly and yearly costs for Teams or Organizations and see when round robin or SSO requires an upgrade.',
  appsmith: 'Appsmith CE is free under Apache-2.0 for unlimited users on an 8 GB Docker host. Business is $15/user/mo; SAML SSO needs Enterprise.',
  papermark: 'Papermark Cloud starts at €24/mo Pro and €59–€99/mo for Business/Data Rooms. Self-hosting AGPL core requires Postgres, S3/Blob, Resend and Tinybird.',
  activepieces: 'Activepieces core is free under MIT; production self-hosting needs Postgres, Redis and S3. Team is $200/mo for 25 users + SSO, capped at 50,000 credits/mo.',
  windmill: 'Official Windmill CE Docker images bundle proprietary code and cap OAuth SSO and seats. Test your team size in the CE cap & EE bill calculator.',
  flagsmith: 'Flagsmith BSD-3 core is $0 unlimited self-hosted; on-prem SAML SSO & RBAC need Enterprise images. Cloud: $0 Free, $40/mo Start-Up & $250/mo Scale-Up.',
  'uptime-kuma': '100% free under MIT: unlimited monitors, custom status pages & 90+ alerts on a $5 VPS. Watch single-node limits, no NFS mounts & BYO voice/SMS paging.',
  directus: 'Does your team qualify for free Directus 12 under MSCL-1.0-GPL, or hit the paid Team cliff? Check seat, table, Grant & SSO rules in the calculator.',
  nocodb: 'Free internal self-hosting under SUL 1.0 (unlimited rows & 6 views; 2 workflows/base). Self-hosted SSO/ACL is $24/seat & RLS/Audit $45/seat annual.',
  baserow: 'MIT core is $0 self-hosted with unlimited rows & API calls. Kanban/Excel export need $10/user Premium; RBAC, SSO & Audit Logs are $18/user annual.',
  supabase: 'How much does it cost to self-host Supabase? Price a 4 GB or 8 GB VPS, backups and maintenance, then compare with Pro by project count and egress.',
  firecrawl: 'AGPL-3.0 core is $0 self-hosted (7 Docker services, optional FDB) but omits Cloud Browser/proxies. Cloud starts $16/mo Hobby & $83/mo Standard.',
  crawl4ai: 'Apache-2.0 single-container crawler is $0 self-hosted. Cloud offers Free $0, Starter $10/mo ($8.33/mo yr) & Builder $99/mo; failed scrapes cost 0 credits.',
  openclaw: 'MIT autonomous AI agent is $0 to self-host on Node 24/26 or Docker (sandbox off by default). Real budget: est. $5-$29/mo VPS/hosting + BYO LLM tokens.',
  pipecat: 'BSD-2-Clause voice & multimodal AI framework is $0 self-hosted. Pipecat Cloud has $0 base fee: $0.01/min active (1x), free 1:1 WebRTC voice, BYO STT/LLM/TTS.',
};

// 英文详情页的标题默认是“Is 项目名 free? Pricing, license and caveats”。名字里已经带 open source 的不适合这么问，在这里单独写。
// 2026-10-19 按 Search Console 的真实查询改了两个：jupyterhub 被搜的是 what is jupyterhub，medusa 被搜的是 medusa platform / commerce。
// 2026-10-22：moodle 被搜的是 moodle pricing。
const SEARCH_TITLE_EN: Record<string, string> = {
  moodle: 'Moodle pricing: is it free? MoodleCloud plans and caveats',
  opensourcepos: 'Open Source Point of Sale: pricing, license and caveats',
  jupyterhub: 'What is JupyterHub? Free? Pricing, license and caveats',
  medusa: 'Medusa Commerce Pricing, License & Cloud',
  chatwoot: 'Chatwoot Pricing & Enterprise Free Limits',
  twenty: 'Twenty CRM pricing & SSO: AGPL-3.0 self-hosted vs Cloud',
  windmill: 'Windmill CE Limits, License & EE Pricing',
  directus: 'Directus 12 License, Free Limits & Pricing',
  livekit: 'Is LiveKit free? Apache-2.0, Egress pricing & Cloud tiers',
  zammad: 'Zammad Free Edition, License & RAM Sizing',
  flagsmith: 'Flagsmith pricing: BSD-3, Enterprise SSO & $40/$250 Cloud',
  supabase: 'Self-Host Supabase or Use Pro? VPS Cost Calculator',
  'cal-com': 'Cal.com Pricing, Free Plan Limits and Team Costs',
  firecrawl: 'Firecrawl pricing & self-hosting: AGPL, Docker & Cloud',
  crawl4ai: 'Crawl4AI pricing & self-hosting: Apache-2.0 & Cloud',
  openclaw: 'OpenClaw pricing & alternatives: VPS, API costs & risks',
  pipecat: 'Pipecat pricing & BSD-2 license: Cloud vs self-hosted',
};

// 英文详情页第一屏的一句价格结论，放在项目简介下面。给有搜索展示和价格查询的前排项目直接作答。
// 内容都来自已确认的成本一项；改了成本里的数要同步这里。
const PRICE_ANSWER_EN: Record<string, string> = {
  woocommerce: 'The plugin is free, with no platform fee or revenue share. You pay for hosting (Woo estimates $25 to $350 a month) and any paid extensions ($29 to $299 a year each).',
  moodle: 'Free to self-host; you pay for the server. Moodle’s own hosting, MoodleCloud, is about $170 a year for 50 users up to $2,110 for 750, charged in AUD. Selling courses via Stripe starts at the $500 plan.',
  odoo: 'Community is free. Enterprise is $31.10 per user a month on Odoo’s hosting, or $61.00 to run it on your own server, billed yearly ($24.90 and $49.00 for the first 12 months). Light Users are $8.90.',
  livekit: 'Self-hosting has no license fee. Budget for bandwidth and at least 4 CPUs and 4 GB per Egress instance. Capacity depends on the recording workload. LiveKit Cloud Build includes 5,000 participant minutes and 50 GB of downstream data per month. Ship ($50/mo) includes 150,000 minutes and 250 GB, then charges $0.0005/min and $0.12/GB. Scale starts at $500/mo. Agent sessions and telephony have separate allowances. Checked Dec 16, 2026.',
  jupyterhub: 'Free under BSD-3-Clause; you pay only for the Linux server. It needs at least 1 GB of RAM to install, and memory scales as concurrent users × per-user memory limit + 128 MB (estimating 40% to 60% of class size online at once).',
  chatwoot: 'Chatwoot Community (-ce, MIT) is free to self-host on a 2-core / 4 GB RAM minimum (4 cores / 8 GB recommended for production). Chatwoot Enterprise is not free: self-hosted Premium Support is US$19/agent/month (custom branding, roles, agent capacity, Captain AI) and Enterprise is US$99/agent/month (SAML SSO and SLAs), both billed annually. Chatwoot Cloud is free for up to 2 agents, then US$19, US$39 or US$99/agent/month. Prices checked November 9, 2026.',
  medusa: 'The core is free under MIT (self-hosting needs a 2 GB+ RAM host, PostgreSQL and Redis). Managed Medusa Cloud plans start at $29, $99 and $299 a month with no fee on sales volume; staff roles (RBAC) and SSO require an Enterprise plan priced on request.',
  n8n: 'Self-hosted Community is free for internal use. Business costs €667 a month with 40,000 monthly workflow executions (the Startup Plan halves self-hosted Business to about €333.50 a month for companies under 20 staff). Cloud Starter and Pro cost €20 and €50 a month. All listed paid rates are billed annually. Prices checked November 19, 2026.',
  twenty: 'Self-hosting Twenty Pro is free under AGPL-3.0 for unlimited users, objects and records (up to 5 workspaces with field-level custom roles; requires 2 GB+ RAM, PostgreSQL and Redis). SAML/OIDC SSO and row-level permissions on your own server require the Organization plan at $19/user/month billed yearly ($25 monthly; Enterprise from $50,000/yr). Managed Twenty Cloud is $9/user/month (Pro) or $39/user/month (Organization) billed yearly ($12 or $51 monthly). Prices checked November 4, 2026.',
  invoiceninja: 'Self-hosting is free for core invoicing with unlimited clients and users, including built-in generic OIDC sign-in. The $40-a-year white-label LICENSE_KEY per install removes “Created by Invoice Ninja” from client PDFs and the portal and also enables e-invoicing. Hosted plans are free up to 5 clients, then $14 a month for Ninja Pro or from $18 a month for Enterprise.',
  zammad: 'Free to self-host under AGPL-3.0; you pay for the server (minimum 2 cores and 6 GB of RAM, plus 4 GB if Elasticsearch runs on the same host). Official hosted plans start at €7 per agent a month (up to 5 agents), €16 (up to 35) and €25 (unlimited), billed annually before VAT.',
  'cal-com': 'The Individuals plan costs $0 for one host. Five hosts sharing bookings on Teams cost $60 a month with annual billing or $80 when paying monthly. SAML single sign-on requires Organizations, starting at $28 per host per month billed annually.',
  appsmith: 'Self-hosting the Apache-2.0 Community edition (appsmith-ce) is free for unlimited users on an 8 GB+ RAM host. Appsmith Cloud Free covers up to 5 users; Business costs $15 per user a month (up to 99 users) and Enterprise starts at $2,500 a month for 100 users (required for SAML / OIDC SSO and SCIM). Prices checked November 15, 2026.',
  papermark: 'Self-hosting the AGPLv3 core has no license fee, though you pay for PostgreSQL, S3/Vercel Blob storage, Resend emails and Tinybird analytics pipelines. Official Papermark Cloud lists Free at €0/mo (1 user, 50 docs), Pro at €24/mo (1 user), Business at €59/mo (3 seats, +€20/extra seat) and Data Rooms Base Plus at €99/mo (3 seats, +€33/extra seat) billed annually. Prices checked November 15, 2026.',
  activepieces: 'Self-hosting the MIT Community edition costs $0 in software fees (production architecture requires PostgreSQL, Redis and S3 object storage). Official pricing lists Free at $0/mo (1,000 credits, up to 5 users), Plus at $20/mo (10,000 credits, up to 5 users) and Team at $200/mo on Cloud or on-prem ($166.67/mo billed annually; 25 users, unlimited projects, standard roles and SSO), capped at 50,000 credits/mo with $0.007/credit overage. Audit logs, custom RBAC, SCIM and Git Sync need Ultimate (custom quote); white-label Embed is about $36k/yr. Prices checked November 19, 2026.',
  windmill: 'Windmill source is AGPLv3, but the official ghcr.io/windmill-labs/windmill CE images and GitHub binaries bundle proprietary non-public code (no resale, wrapping or modification); pure AGPL means building from source without the enterprise flag. CE is $0/month on a Postgres-only stack (2 GB RAM per worker) with caps: 3 workspaces, 50 users, 4 groups, 10 GiB storage, 100 email triggers/day, ≤30-day logs, built-in OAuth SSO for up to 10 users and no SAML, SCIM or custom OAuth. Self-Hosted Enterprise starts at $120/month (1 builder at $20 + 2 workers at $100; non-builder operators $10/mo); a 10-engineer team runs $300+/month (<10 staff & <$250k rev may qualify for Self-Hosted Pro). Prices checked November 19, 2026.',
  flagsmith: 'Self-hosting BSD-3-Clause core is $0/mo (unlimited flags/calls); on-prem SAML SSO, LDAP, RBAC, Change Requests & Audit Logs use closed Enterprise images (Contact Sales). Flagsmith Cloud: Free $0 (50k calls, 1 user), Start-Up $40/mo yearly ($45 monthly; 1M calls, 3 users, Scheduled Flags) & Scale-Up $250/mo yearly ($300 monthly; 5M+ calls, 5–20 users +$50/mo each, Cloud SSO/RBAC/Audit). Checked Nov 29, 2026.',
  'uptime-kuma': '100% free forever under MIT: unlimited monitors, zero-branding status pages and 90+ alert channels on a ~$5–$12/mo Linux VPS (plus optional Twilio SMS/voice or a second VPS for cross-checks). No NFS mounts, native SAML SSO or subscriber mailers. Checked Nov 29, 2026.',
  directus: 'Under MSCL-1.0-GPL, Self-Hosted Core is $0/mo (Cloud $89/mo yearly) with 3 Studio seats, 25 Collections, 5 Flows and zero SSO. Team jumps to $499/mo yearly ($5,988/yr; $599 monthly) with 10 SAML/OIDC seats (+$50/seat up to 20) & 50 Collections (+$100/25-pack up to 100); >20 seats, >100 tables (Enterprise tiers start at 200+) or telemetry opt-out need Enterprise. Orgs <$5M rev & <50 staff get $0 Grant ($99/mo flat Cloud hosting) with mandatory telemetry. Checked Nov 29, 2026.',
  nocodb: 'Self-Hosted Community is $0/mo for internal business use under SUL 1.0 (unlimited rows/seats, all 6 views, 2 workflows/base & 2 interfaces/workspace). Self-Hosted Business is $24/editor/mo yearly ($30 monthly; SAML/OIDC SSO & table/field ACLs, Postgres required) and Scale is $45/editor/mo yearly ($54 monthly, 3-seat min; RLS & Audit Logs). Cloud Plus/Business cap at 9 paid seats ($108/$216/mo yearly for unlimited users). Checked Dec 2, 2026.',
  baserow: 'Self-Hosted Open Source (MIT core) is $0/mo forever with unlimited rows, storage and API concurrency. Self-Hosted Premium costs $10/user/mo yearly ($12 monthly; Kanban/Calendar/Timeline views, row comments & Excel/JSON/XML export) and Advanced costs $18/user/mo yearly ($22 monthly; RBAC, field permissions, SAML/OIDC SSO, Audit Logs & free read/comment users). Cloud Free caps at 3,000 rows and 10 concurrent API calls. Checked Dec 2, 2026.',
  supabase: 'The self-hosted license costs $0. A 4 GB server at $24/month leaves just $1 for backups and upkeep before reaching the $25 Pro base price for one Micro project. These are different hardware configurations.',
  firecrawl: 'Self-hosting Firecrawl core is $0 under AGPL-3.0, requiring a 7-service Docker Compose stack (playwright-service, api, redis, rabbitmq, nuq-postgres and optional foundationdb/init; est. $24–$96/mo VPS) and omitting Cloud-only Agent, Browser, Alexandria and enhanced anti-bot proxies. Firecrawl Cloud offers Free $0/mo (1,000 credits), Hobby $16/mo annual ($19 monthly; 5k credits, $5/1k extra), Standard $83/mo annual ($99 monthly; 100k credits, $5/2k extra), Growth $333/mo annual ($399 monthly; 500k credits, $5/2.5k extra) and Scale $599/mo annual ($749 monthly; 1M credits, $5/5k extra); JSON/Question extraction adds +4 credits/page (5x burn) and SSO requires Enterprise. Checked Dec 5, 2026.',
  crawl4ai: 'Self-hosting Crawl4AI is $0 under Apache-2.0 in a single Docker container (0.9.0+ requires CRAWL4AI_API_TOKEN; est. $12–$48/mo VPS plus proxies/LLM keys). Managed Crawl4AI Cloud offers Free $0/mo (1,000 credits, 2 concurrent), Starter $8.33/mo annual ($100/yr; $10 monthly; 10k credits, $1.00/1k extra), Builder $82.50/mo annual ($990/yr; $99 monthly; 125k credits, $0.79/1k extra) and Scale $415.83/mo annual ($4,990/yr; $499 monthly; 750k credits, $0.67/1k extra), billing 0.1 cr plain HTML, 0.8 cr real browser, 3 cr hard anti-bot and 0 cr on failed calls. Checked Dec 5, 2026.',
  openclaw: 'OpenClaw itself is 100% free ($0 software license) under the MIT License with zero seat paywalls or Cloud subscriptions. Real monthly spend comes from runtime isolation and LLM inference (BuilderStack estimates, not official OpenClaw quotes): an isolated Linux VPS (est. $5–$24/mo) or third-party one-click hosting (est. $9–$29/mo)—because Docker sandboxing defaults OFF and single gateways share one trust boundary—plus BYO model API keys or Claude Code/Codex CLI logins ($0 with local Ollama, est. $50–$300+/mo for heavy continuous frontier-model loops). Checked Dec 5, 2026.',
  pipecat: 'Self-hosting the BSD-2-Clause Pipecat Python framework costs $0 in license fees beyond your server, WebRTC/SIP transport and BYO STT/LLM/TTS API keys. Managed Pipecat Cloud (by Daily) charges $0/mo base fee with unlimited concurrency: $0.01/active min on agent-1x (0.5 vCPU/1 GB), $0.02/min on agent-2x, $0.03/min on agent-3x, plus $0.0005–$0.0015/min for always-on warm reserved instances, $0 free 1:1 Daily WebRTC voice, free Krisp VIVA up to 10k active min/mo ($0.0015/min after), ~$0.018/min Daily PSTN and BYO STT/LLM/TTS APIs. Checked Dec 5, 2026.',
};

export function ossSearchSummaryEn(id: string): string | undefined {
  return SEARCH_SUMMARY_EN[id];
}

export function ossPriceAnswerEn(id: string): string | undefined {
  return PRICE_ANSWER_EN[id];
}

const PAGE_HEADINGS: Record<string, { en: string; zh: string }> = {
  'cal-com': { en: 'Cal.com pricing', zh: 'Cal.com 价格与套餐' },
  chatwoot: { en: 'Chatwoot pricing & Enterprise free limits', zh: 'Chatwoot 价格与社区版免费边界' },
  windmill: { en: 'Windmill CE limits, license & pricing', zh: 'Windmill 社区版上限、许可与价格' },
  directus: { en: 'Directus 12 license, free limits & pricing', zh: 'Directus 12 许可、免费资格与价格' },
  zammad: { en: 'Zammad free edition, license & RAM sizing', zh: 'Zammad 免费社区版、许可与内存配置' },
  medusa: { en: 'Medusa commerce pricing & self-hosting', zh: 'Medusa 无头电商价格与自建要求' },
};

export function ossPageHeading(id: string, name: string, lang: 'en' | 'zh'): string {
  return PAGE_HEADINGS[id]?.[lang] ?? name;
}

export function ossSearchTitleEn(id: string, name: string): string {
  return SEARCH_TITLE_EN[id] ?? `Is ${name} free? Pricing, license and caveats`;
}

// 一个项目能显示出来的附加内容：没确认的部分在线上构建里去掉
export function ossExtras(id: string): OssExtras {
  const extras = ALL_EXTRAS[id] ?? {};
  const visible = <T extends { confirmed: boolean }>(item?: T) => (item && (item.confirmed || SHOW_DRAFTS) ? item : undefined);
  const comparisons = extras.comparisons?.filter((c) => c.confirmed || SHOW_DRAFTS);
  return { fit: visible(extras.fit), shot: visible(extras.shot), comparisons: comparisons && comparisons.length > 0 ? comparisons : undefined };
}
