// Pure Windmill CE limits & Self-Hosted EE pricing calculator.
// Grounded strictly in verified facts from src/data/oss.ts (checked 2026-11-19),
// src/data/oss-vs.ts:2569 ($20/builder, $10/operator, $50/worker, 2-worker EE floor),
// and aligned with src/lib/vs-calculator.ts (windmill-vs-n8n).

export type WindmillAuthMode = 'password' | 'oauth' | 'saml';
export type WindmillTier = 'CE' | 'EE';
export type WindmillEeTrigger =
  | 'users_over_50'
  | 'workspaces_over_3'
  | 'oauth_over_10'
  | 'saml_scim'
  | 'ee_features';

export interface WindmillInputs {
  builders: number;
  totalUsers: number;
  workspaces: number;
  workers: number;
  authMode: WindmillAuthMode;
  eeExtras: boolean;
  pureAgpl: boolean;
}

export interface WindmillQuote {
  tier: WindmillTier;
  builders: number;
  operators: number;
  effectiveUsers: number;
  workspaces: number;
  effectiveWorkers: number;
  billedWorkers: number;
  licenseMonthly: number;
  licenseYearly: number;
  builderFee: number;
  operatorFee: number;
  workerFee: number;
  recommendedRamGb: number;
  eeTriggers: WindmillEeTrigger[];
  sourceBuildRequired: boolean;
  pureAgplConflict: boolean;
  proPlanNoteEligible: boolean;
}

export interface WindmillPreset {
  id: 'ce-oauth' | 'ee-saml' | 'pure-agpl';
  labelEn: string;
  labelZh: string;
  hintEn: string;
  hintZh: string;
  inputs: WindmillInputs;
}

export const WINDMILL_PRESETS: readonly WindmillPreset[] = [
  {
    id: 'ce-oauth',
    labelEn: '8 devs on CE OAuth',
    labelZh: '8 人 CE 内置 OAuth',
    hintEn: '2 workspaces, 1 worker, $0 license',
    hintZh: '2 工作区、1 Worker，$0 授权费',
    inputs: {
      builders: 8,
      totalUsers: 8,
      workspaces: 2,
      workers: 1,
      authMode: 'oauth',
      eeExtras: false,
      pureAgpl: false,
    },
  },
  {
    id: 'ee-saml',
    labelEn: '12 devs + 3 ops (SAML)',
    labelZh: '12 开发 + 3 操作员（SAML）',
    hintEn: '15 users, 2 workers, EE $370/mo',
    hintZh: '15 总用户、2 Worker，EE $370/月',
    inputs: {
      builders: 12,
      totalUsers: 15,
      workspaces: 2,
      workers: 2,
      authMode: 'saml',
      eeExtras: false,
      pureAgpl: false,
    },
  },
  {
    id: 'pure-agpl',
    labelEn: 'Pure-AGPL binary check',
    labelZh: '纯 AGPL 源码构建核查',
    hintEn: '5 devs, no proprietary image code',
    hintZh: '5 人团队，拒绝官方含专有代码镜像',
    inputs: {
      builders: 5,
      totalUsers: 5,
      workspaces: 1,
      workers: 1,
      authMode: 'oauth',
      eeExtras: false,
      pureAgpl: true,
    },
  },
] as const;

function clampInt(raw: number, min: number, max: number): number {
  const safe = Number.isFinite(raw) ? raw : min;
  return Math.min(max, Math.max(min, Math.round(safe)));
}

export function windmillQuote(inputs: WindmillInputs): WindmillQuote {
  const builders = clampInt(inputs.builders, 1, 100);
  const clampedUsers = clampInt(inputs.totalUsers, 1, 300);
  const effectiveUsers = Math.max(builders, clampedUsers);
  const operators = Math.max(0, effectiveUsers - builders);
  const workspaces = clampInt(inputs.workspaces, 1, 20);
  const effectiveWorkers = clampInt(inputs.workers, 1, 20);

  const eeTriggers: WindmillEeTrigger[] = [];
  if (effectiveUsers > 50) eeTriggers.push('users_over_50');
  if (workspaces > 3) eeTriggers.push('workspaces_over_3');
  if (inputs.authMode === 'oauth' && effectiveUsers > 10) eeTriggers.push('oauth_over_10');
  if (inputs.authMode === 'saml') eeTriggers.push('saml_scim');
  if (inputs.eeExtras) eeTriggers.push('ee_features');

  // 1 worker -> 4 GB RAM min (matches oss.ts 2+ vCPU / 4 GB+); 2+ workers -> 2 GB/worker + 2 GB Postgres/server.
  const recommendedRamGb = Math.max(4, effectiveWorkers * 2 + 2);

  if (eeTriggers.length === 0) {
    return {
      tier: 'CE',
      builders,
      operators,
      effectiveUsers,
      workspaces,
      effectiveWorkers,
      billedWorkers: 0,
      licenseMonthly: 0,
      licenseYearly: 0,
      builderFee: 0,
      operatorFee: 0,
      workerFee: 0,
      recommendedRamGb,
      eeTriggers,
      sourceBuildRequired: inputs.pureAgpl,
      pureAgplConflict: false,
      proPlanNoteEligible: false,
    };
  }

  // EE bills a 2-worker compute floor ($100/mo), $20/builder, and $10/operator (non-builder).
  const billedWorkers = Math.max(2, effectiveWorkers);
  const builderFee = builders * 20;
  const operatorFee = operators * 10;
  const workerFee = billedWorkers * 50;
  const licenseMonthly = builderFee + operatorFee + workerFee;

  return {
    tier: 'EE',
    builders,
    operators,
    effectiveUsers,
    workspaces,
    effectiveWorkers,
    billedWorkers,
    licenseMonthly,
    licenseYearly: licenseMonthly * 12,
    builderFee,
    operatorFee,
    workerFee,
    recommendedRamGb,
    eeTriggers,
    sourceBuildRequired: false,
    pureAgplConflict: inputs.pureAgpl,
    proPlanNoteEligible: effectiveUsers < 10,
  };
}
