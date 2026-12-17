'use client';

import React from 'react';
import Link from './SiteLink';
import {
  ArrowDown, ArrowRight, BookOpen, Columns2, ExternalLink, Handshake, Layers, ListChecks,
  Mail, MessageSquare, Scale,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/SiteFooter';
import { Dot, OssCta } from '@/components/OssParts';
import { ReadingProgressBar } from '@/components/motion/MotionPrimitives';
import { Button } from './ui/button';
import { LibraryIntro } from './LibraryLayout';
import { ReviewNav } from './ReviewLayout';
import styles from './Library.module.css';
import review from './Review.module.css';
import reading from './Reading.module.css';
import { localePath, SPONSOR_EMAIL, useI18n, X_HANDLE, type Language } from '@/lib/i18n';
import { OFFICIAL_CHANNELS, ORG_ID, pageGraph, SITE_URL, webPageNode } from '@/lib/schema';
import type { OssVerdict } from '@/types/oss';

const SPEC_UPDATED = '2026-12-17';

export interface AboutCounts {
  projects: number;
  guides: number;
  vs: number;
}

interface AboutPageProps {
  pageTitle: string;
  pageDescription: string;
  counts: AboutCounts;
}

interface ComparisonRow {
  dimension: string;
  generic: string;
  builderstack: string;
}

interface PrimaryCheck {
  code: string;
  dimensionKey: string;
  title: string;
  description: string;
}

interface VerdictRule {
  verdict: OssVerdict;
  label: string;
  meaning: string;
}

interface ProofExample {
  project: string;
  href: string;
  partnerStatus: string;
  verdict: OssVerdict;
  verdictLabel: string;
  publishedCaveat: string;
}

interface AboutCopy {
  crumb: string;
  h1: string;
  abstract: string;
  sections: { id: string; nav: string; heading: string }[];
  sec1Intro: string;
  sec1Cols: [string, string, string];
  sec1Rows: ComparisonRow[];
  sec2Intro: string;
  sec2Checks: PrimaryCheck[];
  sec3Intro: string;
  sec3Verdicts: VerdictRule[];
  sec3BoxTitle: string;
  sec3Rules: { label: string; text: string }[];
  sec4Intro: string;
  sec4FirewallTitle: string;
  sec4FirewallPoints: { label: string; text: string }[];
  sec4ProofTitle: string;
  sec4ProofCols: [string, string, string, string];
  sec4ProofRows: ProofExample[];
  sec5Intro: string;
  sec5ChannelsIntro: string;
  sec5Cols: [string, string, string];
}

const EN_COPY: AboutCopy = {
  crumb: 'Methodology & Disclosure',
  h1: 'How BuilderStack Audits Software & Discloses Revenue',
  abstract: 'We check licenses, commit history, deployment instructions and pricing against original sources. We disclose commercial relationships and keep them separate from our recommendations.',
  sections: [
    { id: 'sec-01', nav: 'Sources', heading: 'What we verify at the source' },
    { id: 'sec-02', nav: 'Five checks', heading: 'Five checks for every project' },
    { id: 'sec-03', nav: 'Verdicts', heading: 'How to read our verdicts' },
    { id: 'sec-04', nav: 'Revenue', heading: 'How BuilderStack earns revenue' },
    { id: 'sec-05', nav: 'Corrections', heading: 'Report an error and find our official channels' },
  ],
  sec1Intro:
    'Small-team operators evaluating open-source business tools face hidden traps: source-available repos marketed as "free", multi-container RAM floors omitted from quickstarts, and SSO walls gated to Enterprise plans. The baseline below defines how BuilderStack differs from generic software directories.',
  sec1Cols: ['Audit Dimension', 'Generic Software Directories', 'BuilderStack Primary Audit'],
  sec1Rows: [
    {
      dimension: 'Source Material',
      generic: 'Vendor marketing blurbs, rewritten launch copy, and unverified user taglines.',
      builderstack: 'Raw repository LICENSE files, commit logs, Docker/Helm manifests, and official pricing tables.',
    },
    {
      dimension: 'Self-Host Costing',
      generic: 'Labels tools "Free / Open Source" without RAM minimums or backing-service overhead.',
      builderstack: 'Measures mandatory dependencies (PostgreSQL, Redis, Elasticsearch, S3, Tinybird) and production VM specs.',
    },
    {
      dimension: 'Enterprise Traps',
      generic: 'Omits SAML SSO, RBAC, audit logs, and SaaS-resale bans hidden in Community repos.',
      builderstack: 'Audits ee/ and enterprise/ trees, AGPL network triggers, and source-available embedding clauses.',
    },
    {
      dimension: 'AI & Affiliate Hygiene',
      generic: 'Publishes unverified AI summaries and blends paid placements into organic rankings.',
      builderstack: 'Human-verified facts (confirmed: true), zero invented figures, and mandatory rel="sponsored" tags.',
    },
  ],
  sec2Intro:
    'Every BuilderStack entry answers the same five operational questions in uniform order. Any claim without an inspectable primary upstream URL is omitted or marked Unverified.',
  sec2Checks: [
    {
      code: 'CHK-01',
      dimensionKey: 'commercial',
      title: 'Commercial License & ee/ Boundaries',
      description:
        'Inspect root LICENSE files and proprietary sub-directories (such as ee/ or enterprise/) to separate permissive cores (MIT, Apache-2.0, BSD-3-Clause) and copyleft (GPLv3, AGPLv3) from source-available terms (Elastic License 2.0, Sustainable Use License).',
    },
    {
      code: 'CHK-02',
      dimensionKey: 'alive',
      title: 'Commit Velocity & Maintainer Pulse',
      description:
        'Review recent git commits, release tags, and unresolved licensing or model-weight issues to verify whether maintenance is active, slowing, or stalled.',
    },
    {
      code: 'CHK-03',
      dimensionKey: 'deploy',
      title: 'Production RAM & Runtime Dependencies',
      description:
        'Extract minimum CPU, RAM, GPU VRAM, and required external services from official install guides—such as Appsmith requiring an 8 GB RAM Docker host or Zammad requiring 6 GB RAM plus 4 GB for Elasticsearch.',
    },
    {
      code: 'CHK-04',
      dimensionKey: 'cost',
      title: 'Multi-Year TCO vs. SaaS Seat Math',
      description:
        'Reconcile real VM hosting overhead and per-seat self-hosted Enterprise unlocks (SSO, RBAC, branding removal) against official managed Cloud and SaaS pricing tables.',
    },
    {
      code: 'CHK-05',
      dimensionKey: 'caveats',
      title: 'Operational Caveats & Lock-In Traps',
      description:
        'Surface production edge cases before deployment: AGPLv3 network source-sharing obligations, mandatory attribution footers, UDP port ranges, or personal-use repo restrictions like cal.diy.',
    },
  ],
  sec3Intro:
    'Every audit row uses a deterministic four-state verdict scale paired with explicit provenance rules answering Google’s Who, How, and Why quality framework.',
  sec3Verdicts: [
    {
      verdict: 'good',
      label: 'Clear / Low friction',
      meaning: 'Verified against primary docs or runtime testing with permissive terms, active maintenance, or low operational cost.',
    },
    {
      verdict: 'caution',
      label: 'Conditions / Moderate',
      meaning: 'Usable commercially with documented caveats: AGPL/source-available limits, 4–8 GB+ RAM stacks, or paid team tiers.',
    },
    {
      verdict: 'bad',
      label: 'Paid / High bar',
      meaning: 'Requires a commercial license, demands heavy dedicated hardware (e.g., 16 GB+ RAM or GPU), or shows stalled upstream commits.',
    },
    {
      verdict: 'pending',
      label: 'Unverified',
      meaning: 'Upstream documentation is missing or ambiguous at audit time; BuilderStack leaves the field marked Unverified rather than guessing.',
    },
  ],
  sec3BoxTitle: 'Editorial responsibility and the role of AI',
  sec3Rules: [
    {
      label: 'Who (Publication Entity)',
      text: 'Operated independently as the BuilderStack publication entity (dceniac.com), directly reachable for corrections or sponsorship inquiries at sponsor@dceniac.com and X @dceniac.',
    },
    {
      label: 'How — Hands-On Runs ("Tried by the author")',
      text: 'Displayed strictly on projects that BuilderStack personally deployed and exercised end-to-end. Entries verified solely through repository code and official docs do not carry this badge.',
    },
    {
      label: 'How — AI Assistance & Human Confirmation Boundary',
      text: 'AI tools are restricted strictly to layout formatting and bilingual copy translation—never as a source of facts, hardware metrics, or pricing numbers. Every license clause, RAM baseline, price tier, and verdict dot requires manual primary-source verification (confirmed: true) before shipping; unverified items remain Unverified.',
    },
    {
      label: 'Why & Dated Freshness ("Last checked: YYYY-MM-DD")',
      text: 'Built to prevent small teams from adopting incompatible licenses or under-sizing production servers. Each project and comparison displays an ISO-8601 check date; records older than 180 days are queued for re-verification.',
    },
  ],
  sec4Intro:
    'BuilderStack keeps all technical evaluations and cost calculators free without intrusive tracking ads. As of December 5, 2026 no paid or affiliate link is live on the site; any future revenue may only come from the two transparent channels below, walled off from editorial ratings.',
  sec4FirewallTitle: 'How we keep editorial decisions independent',
  sec4FirewallPoints: [
    {
      label: 'Managed-Cloud Partner Programs (none live today)',
      text: 'Every outbound pricing link today is a plain, non-affiliate URL with zero tracking parameters. BuilderStack may join official managed-Cloud partner programs (such as n8n Cloud or Chatwoot Cloud) in the future; whenever a tracked referral link is added, it will carry rel="sponsored" in HTML and a visible disclosure.',
    },
    {
      label: 'Direct Commercial Sponsorships',
      text: 'Sponsorship placements are booked exclusively via sponsor@dceniac.com, clearly labeled as sponsored, and separated from five-point audit cards and TCO math.',
    },
    {
      label: 'Non-Negotiable Firewall',
      text: 'No vendor, sponsor, or affiliate partner can purchase inclusion, buy a green verdict dot, suppress an ee/ restriction, or alter server RAM minimums and pricing calculators.',
    },
  ],
  sec4ProofTitle: 'Published Proof of Independence (Live On-Site Examples)',
  sec4ProofCols: ['Project', 'Commercial Relationship', 'Published Verdict', 'Documented Caveats Kept Live'],
  sec4ProofRows: [
    {
      project: 'n8n',
      href: '/oss/n8n/',
      partnerStatus: 'No active paid/affiliate link live (eligible for future official Cloud partner program; rel="sponsored" applies whenever a tracked link is added)',
      verdict: 'caution',
      verdictLabel: 'Caution',
      publishedCaveat:
        'Clients may connect accounts to agency-managed workflows. Letting clients configure those workflows requires a commercial license.',
    },
    {
      project: 'Chatwoot',
      href: '/oss/chatwoot/',
      partnerStatus: 'No active paid/affiliate link live (eligible for future official Cloud partner program; rel="sponsored" applies whenever a tracked link is added)',
      verdict: 'caution',
      verdictLabel: 'Caution',
      publishedCaveat:
        'Covers the proprietary enterprise/ directory and self-hosted plans per agent per month. Premium Support costs $19 and Enterprise costs $99.',
    },
    {
      project: 'Cal.com',
      href: '/oss/cal-com/',
      partnerStatus: 'No paid relationship',
      verdict: 'caution',
      verdictLabel: 'Caution',
      publishedCaveat:
        'Documents that the public MIT cal.diy repository omits Teams scheduling and SAML SSO. Maintainers recommend personal, non-production use.',
    },
  ],
  sec5Intro:
    'Licenses, hardware minimums, and SaaS tiers shift regularly. If you spot a stale price, changed LICENSE clause, or broken source link, email sponsor@dceniac.com or message @dceniac on X with the primary upstream URL. Verified corrections are applied within 48 hours alongside an updated Last checked date.',
  sec5ChannelsIntro:
    'To prevent impersonation, only the six public profiles listed below belong to the BuilderStack publication entity:',
  sec5Cols: ['Platform', 'Role', 'Verified Official URL'],
};

const ZH_COPY: AboutCopy = {
  crumb: '核验口径与商业披露',
  h1: 'BuilderStack 如何核验开源软件与披露商业关系',
  abstract: '我们对照许可证原文、代码提交记录、部署文档和官方价格表核验项目。商业合作会单独披露，不参与选型判断。',
  sections: [
    { id: 'sec-01', nav: '信息来源', heading: '我们如何核对一手资料' },
    { id: 'sec-02', nav: '五项核查', heading: '每个项目都核查哪五项' },
    { id: 'sec-03', nav: '判断标准', heading: '如何读懂核验结论' },
    { id: 'sec-04', nav: '收入披露', heading: 'BuilderStack 的收入来源与编辑独立性' },
    { id: 'sec-05', nav: '纠错', heading: '反馈错误与核对官方渠道' },
  ],
  sec1Intro:
    '小团队在选用开源系统时常踩中隐形坑：标榜免费开源却在企业目录闭源、快速开始不提内存底线、或把团队与单点登录锁进高价企业版。下表界定了本站与普通软件榜单的核心差异。',
  sec1Cols: ['评估维度', '普通软件目录 / 榜单', 'BuilderStack 一手核验'],
  sec1Rows: [
    {
      dimension: '参考信源',
      generic: '复述厂商官网宣传语、新闻通稿与未核实的社区口碑。',
      builderstack: '逐条核对仓库 LICENSE 原文、提交记录、Docker/Helm 配置与官方标价表。',
    },
    {
      dimension: '自建硬件算账',
      generic: '只写“开源免费”，忽略运行内存底线与外部依赖组件开销。',
      builderstack: '明确列出必需依赖（Postgres / Redis / Elasticsearch / S3 / Tinybird）与最小机器规格。',
    },
    {
      dimension: '企业版门槛',
      generic: '回避社区版缺失 SAML SSO、权限分级或禁止转售为 SaaS 的限制。',
      builderstack: '逐项拆解 ee/、enterprise/ 专有目录、AGPL 传染范围与源码可用许可条款。',
    },
    {
      dimension: 'AI 与返佣透明',
      generic: '直接由 AI 批量生成评测套话，或将付费推荐混入自然排序。',
      builderstack: '强制人工核对一手链接（confirmed: true）、严禁 AI 编数，返佣外链均标 rel="sponsored"。',
    },
  ],
  sec2Intro:
    '全站所有项目与对比工作台均按统一顺序回答以下五个工程问题；找不到一手官方出处的条目一律不予编造。',
  sec2Checks: [
    {
      code: 'CHK-01',
      dimensionKey: 'commercial',
      title: '商用许可证与 ee/ 专有目录边界',
      description:
        '逐字检查仓库根目录 LICENSE 及 enterprise/、ee/ 等子目录声明，区分宽松许可（MIT / Apache-2.0 / BSD-3-Clause）、传染型许可（GPLv3 / AGPLv3）与限制型源码可用协议（ELv2 / Sustainable Use License）。',
    },
    {
      code: 'CHK-02',
      dimensionKey: 'alive',
      title: '仓库提交活跃度与维护状态',
      description:
        '核对最近提交日期、版本发布频率及开放中的许可争议 Issue（例如 AI 模型权重的多重授权未决事项），判断项目处于活跃维护、放缓还是停更状态。',
    },
    {
      code: 'CHK-03',
      dimensionKey: 'deploy',
      title: '生产部署最小硬件与外部依赖',
      description:
        '从官方生产部署文档提取最低 CPU、内存、GPU 显存与外部服务需求——例如 Appsmith 要求 8 GB 内存服务器、Zammad 要求 6 GB 内存另加 4 GB Elasticsearch 内存。',
    },
    {
      code: 'CHK-04',
      dimensionKey: 'cost',
      title: '自建总成本对比 SaaS 按人头计费',
      description:
        '把自建服务器带宽/内存开销、自建企业授权（SSO / RBAC / 去品牌）与官方托管及商业 SaaS 坐席标价放到同一算账模型中对照。',
    },
    {
      code: 'CHK-05',
      dimensionKey: 'caveats',
      title: '生产踩坑与隐形限制提示',
      description:
        '提前预警上线后会卡脖子的条款：如 AGPLv3 网络修改开源义务、前端页脚强制保留版权、WebRTC UDP 端口需求或 cal.diy 维护者对个人测试用途的建议。',
    },
  ],
  sec3Intro:
    '每行结论严格遵循四态圆点标尺，并对照 Google 的 Who / How / Why 内容质量框架公开实测与 AI 协作边界。',
  sec3Verdicts: [
    {
      verdict: 'good',
      label: '明确可用 / 低门槛',
      meaning: '已在一手文档或实机运行中核实：允许常规商用、近期持续更新或硬件/费用门槛较低。',
    },
    {
      verdict: 'caution',
      label: '有条件 / 中等门槛',
      meaning: '可商用但附带明确限制：例如 AGPL/源码可用条款、需 4–8 GB 以上内存或团队协作需另付费。',
    },
    {
      verdict: 'bad',
      label: '需买授权 / 高门槛',
      meaning: '商用或核心场景需购买企业授权、依赖重型服务器/独立显卡，或公开仓库长期停更。',
    },
    {
      verdict: 'pending',
      label: '待核对（Unverified）',
      meaning: '官方公开文档表述缺失或未给出明确数字时直接保留虚线待核对标记，绝不靠猜补全。',
    },
  ],
  sec3BoxTitle: '谁负责核验，AI 参与哪些工作',
  sec3Rules: [
    {
      label: 'Who（发布主体）',
      text: '本站由独立工程出版实体 BuilderStack（dceniac.com）维护，纠错与商业联系统一通过 sponsor@dceniac.com 与 X @dceniac 受理。',
    },
    {
      label: 'How — 实机部署验证（“作者实践过”）',
      text: '仅在 BuilderStack 亲自跑通安装与核心流程的项目页展示“作者实践过”徽标；仅依据仓库代码与官方文档核对的条目绝不虚标此项。',
    },
    {
      label: 'How — AI 辅助边界与人工确认门槛（confirmed: true）',
      text: 'AI 仅用于页面结构整理与双语文字润色，严禁作为任何事实、硬件数值或实测经历的来源。每条许可证边界、内存底线、价格数字与圆点裁决均须人工对照一手链接核对确认（confirmed: true）后才允许上线；未核实项一律标为待核对。',
    },
    {
      label: 'Why 与时间戳制度（“最近核对：YYYY-MM-DD”）',
      text: '避免小团队因忽略协议条款或低估服务器成本而误选技术栈。每页均附 ISO 日期核对戳，超过 180 天的条目将排期复核。',
    },
  ],
  sec4Intro:
    '为保证所有项目核验与成本试算器免费开放且不植入广告追踪脚本，截至 2026 年 12 月 5 日站内没有任何付费或返佣链接在线；未来如有营收，只会来自以下两类透明渠道，并与内容判断彻底隔离。',
  sec4FirewallTitle: '如何保持编辑独立',
  sec4FirewallPoints: [
    {
      label: '官方托管 Cloud 合作计划（目前未上线）',
      text: '目前所有出站定价链接都是不带任何追踪参数的普通链接。未来 BuilderStack 可能加入官方托管服务（例如 n8n Cloud、Chatwoot Cloud）的合作计划；一旦加入带追踪参数的推广链接，将在 HTML 中显式标注 rel="sponsored" 并给出可见披露。',
    },
    {
      label: '显式标注的商业赞助位',
      text: '商业赞助仅通过 sponsor@dceniac.com 接洽并明确标为赞助内容，与五维核验卡片及算账公式完全分离。',
    },
    {
      label: '不可突破的编辑底线',
      text: '任何赞助商或返佣合作方均无法付费购买绿点评价、隐藏 ee/ 闭源限制或修改服务器内存与 TCO 计算假设。',
    },
  ],
  sec4ProofTitle: '站内独立裁决实证（已上线项目公开案例）',
  sec4ProofCols: ['项目', '商业合作状态', '站内公布结论', '如实披露的限制与坑点'],
  sec4ProofRows: [
    {
      project: 'n8n',
      href: '/oss/n8n/',
      partnerStatus: '目前无付费/返佣链接在线（可申请未来官方 Cloud 合作计划；一旦加入追踪链接即标注 rel="sponsored"）',
      verdict: 'caution',
      verdictLabel: '有条件',
      publishedCaveat:
        '客户可以把自己的账号接入服务商管理的工作流。允许客户自行配置工作流时，服务商需要商业许可。',
    },
    {
      project: 'Chatwoot',
      href: '/oss/chatwoot/',
      partnerStatus: '目前无付费/返佣链接在线（可申请未来官方 Cloud 合作计划；一旦加入追踪链接即标注 rel="sponsored"）',
      verdict: 'caution',
      verdictLabel: '有条件',
      publishedCaveat:
        '明确指出 enterprise/ 目录属于商业专有代码。自建版按每个坐席每月计费，Premium Support 为 19 美元，Enterprise 为 99 美元。',
    },
    {
      project: 'Cal.com',
      href: '/oss/cal-com/',
      partnerStatus: '无付费商业合作',
      verdict: 'caution',
      verdictLabel: '有条件',
      publishedCaveat:
        '公开提示 MIT 仓 cal.diy 官方标明仅建议个人非生产用途，团队排班、路由表单与 SAML SSO 均位于闭源商业版中。',
    },
  ],
  sec5Intro:
    '开源协议、最低硬件要求与 SaaS 定价会随版本迭代变化。如发现页面数字过期或条款解读偏差，请附带一手官方链接发送至 sponsor@dceniac.com 或私信 X @dceniac，核实后将在 48 小时内修正并刷新核对日期。',
  sec5ChannelsIntro: '为防仿冒，仅以下六个公开阵地属于 BuilderStack 官方发布实体：',
  sec5Cols: ['平台', '定位与用途', '官方认证地址'],
};

const sectionIcons = [BookOpen, ListChecks, Scale, Handshake, MessageSquare];

function EvidenceTable({ heading, columns, children }: { heading: string; columns: string[]; children: React.ReactNode }) {
  return (
    <div className={`${styles.tableFrame} ${reading.evidenceTable}`}>
      <table aria-labelledby={heading}>
        <thead>
          <tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Notes({ title, items }: { title: string; items: { label: string; text: string }[] }) {
  return (
    <div className={reading.notes}>
      <h3>{title}</h3>
      <dl>
        {items.map(item => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export const AboutPage: React.FC<AboutPageProps> = ({ pageTitle, pageDescription, counts }) => {
  const { lang, t } = useI18n();
  const o = t.oss;
  const copy = lang === 'zh' ? ZH_COPY : EN_COPY;
  const zh = lang === 'zh';
  const coverage = [
    { href: '/oss/', icon: Layers, label: zh ? '开源项目' : 'Projects', count: counts.projects },
    { href: '/oss/vs/', icon: Columns2, label: t.nav.comparisons, count: counts.vs },
    { href: '/guides/', icon: BookOpen, label: t.nav.guides, count: counts.guides },
  ];

  const jsonLd = pageGraph([
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: o.crumb, item: `${SITE_URL}${localePath(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: copy.crumb, item: `${SITE_URL}${localePath(lang, '/about/')}` },
      ],
    },
    {
      ...webPageNode({
        path: localePath(lang, '/about/'),
        name: pageTitle,
        description: pageDescription,
        lang: lang as Language,
        dateModified: SPEC_UPDATED,
        type: 'AboutPage',
      }),
      mainEntity: { '@id': ORG_ID },
    },
  ]);

  return (
    <div className="flex flex-1 flex-col text-[15px] leading-[1.6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ReadingProgressBar />
      <Navbar active="about" />

      <main id="main-content" className={`${review.page} ${reading.page}`}>
        <LibraryIntro current={copy.crumb} title={copy.h1} description={copy.abstract} updated={SPEC_UPDATED}
          aside={<>
            <h2>{zh ? '核验范围' : 'What we cover'}</h2>
            <ul className={styles.rows}>
              {coverage.map(({ href, label, count, icon: Icon }) => (
                <li key={href}>
                  <Link href={localePath(lang, href)}>
                    <Icon size={20} aria-hidden />
                    <span>{label}</span>
                    <strong>{count}</strong>
                    <ArrowRight size={17} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </>}>
          <div className={review.actions}>
            <Button asChild size="lg">
              <a href="#sec-02"><ListChecks size={18} aria-hidden />
                {zh ? '查看五项核查' : 'See our five checks'} <ArrowDown size={17} aria-hidden />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href="#sec-05">{zh ? '反馈错误' : 'Report an error'} <ArrowDown size={17} aria-hidden /></a>
            </Button>
          </div>
        </LibraryIntro>
        <ReviewNav links={copy.sections.map(({ id, nav }, i) => ({ id, label: nav, icon: sectionIcons[i] }))} />
        <article className={`bs-shell ${reading.article}`}>
          <section id="sec-01">
            <h2 id="sec-01-heading">{copy.sections[0].heading}</h2>
            <p>{copy.sec1Intro}</p>
            <EvidenceTable columns={copy.sec1Cols} heading="sec-01-heading">
              {copy.sec1Rows.map(row => (
                <tr key={row.dimension}>
                  <th scope="row">{row.dimension}</th>
                  <td data-label={copy.sec1Cols[1]}>{row.generic}</td>
                  <td data-label={copy.sec1Cols[2]} className={reading.evidence}>{row.builderstack}</td>
                </tr>
              ))}
            </EvidenceTable>
          </section>

          <section id="sec-02">
            <h2>{copy.sections[1].heading}</h2>
            <p>{copy.sec2Intro}</p>
            <ol className={reading.checks}>
              {copy.sec2Checks.map(chk => (
                <li key={chk.code}>
                  <span>{chk.code.slice(-2)}</span>
                  <h3>{chk.title}</h3>
                  <p>{chk.description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="sec-03">
            <h2>{copy.sections[2].heading}</h2>
            <p>{copy.sec3Intro}</p>
            <dl className={reading.rules}>
              {copy.sec3Verdicts.map(v => (
                <div key={v.verdict}>
                  <dt><Dot verdict={v.verdict} />{v.label}</dt>
                  <dd>{v.meaning}</dd>
                </div>
              ))}
            </dl>
            <Notes title={copy.sec3BoxTitle} items={copy.sec3Rules} />
          </section>

          <section id="sec-04">
            <h2>{copy.sections[3].heading}</h2>
            <p>{copy.sec4Intro}</p>
            <Notes title={copy.sec4FirewallTitle} items={copy.sec4FirewallPoints} />
            <h3 id="sec-04-proof-heading" className={reading.proof}>{copy.sec4ProofTitle}</h3>
            <EvidenceTable columns={copy.sec4ProofCols} heading="sec-04-proof-heading">
              {copy.sec4ProofRows.map(row => (
                <tr key={row.project}>
                  <th scope="row">
                    <Link className="bs-link" href={localePath(lang, row.href)}>{row.project}<ArrowRight size={15} aria-hidden /></Link>
                  </th>
                  <td data-label={copy.sec4ProofCols[1]}>{row.partnerStatus}</td>
                  <td data-label={copy.sec4ProofCols[2]}>
                    <span className={reading.verdict}><Dot verdict={row.verdict} />{row.verdictLabel}</span>
                  </td>
                  <td data-label={copy.sec4ProofCols[3]}>{row.publishedCaveat}</td>
                </tr>
              ))}
            </EvidenceTable>
          </section>

          <section id="sec-05">
            <h2 id="sec-05-heading">{copy.sections[4].heading}</h2>
            <p>{copy.sec5Intro}</p>
            <div className={reading.contact}>
              <Button asChild size="lg">
                <a href={`mailto:${SPONSOR_EMAIL}`}><Mail size={18} aria-hidden />{SPONSOR_EMAIL}</a>
              </Button>
              <a className="bs-link" href={`https://x.com/${X_HANDLE}`} target="_blank" rel="noopener noreferrer">
                X @{X_HANDLE}<ExternalLink size={15} aria-hidden />
              </a>
            </div>
            <p>{copy.sec5ChannelsIntro}</p>
            <EvidenceTable columns={copy.sec5Cols} heading="sec-05-heading">
              {OFFICIAL_CHANNELS.map(ch => (
                <tr key={ch.url}>
                  <th scope="row">{zh ? ch.platformZh : ch.platform}</th>
                  <td data-label={copy.sec5Cols[1]}>{zh ? ch.roleZh : ch.roleEn}</td>
                  <td data-label={copy.sec5Cols[2]}>
                    <a className={reading.channel} href={ch.url} target="_blank" rel="noopener noreferrer">
                      {ch.url} <ExternalLink size={14} aria-hidden />
                    </a>
                  </td>
                </tr>
              ))}
            </EvidenceTable>
          </section>
          <OssCta />
        </article>
      </main>

      <SiteFooter />
    </div>
  );
};
