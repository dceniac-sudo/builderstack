// Pure Directus 12 license & pricing cliff calculator.
// Grounded strictly in verified primary-source facts from src/data/oss.ts (checked 2026-11-29).

export type DirectusTier = 'Core' | 'Grant' | 'Team' | 'Enterprise';

export type DirectusCliffTrigger = 'seats_over_3' | 'collections_over_25' | 'sso_required';
export type DirectusEnterpriseReason = 'telemetry' | 'seats_over_20' | 'collections_over_100' | 'grant_staff_cap';

export interface DirectusInputs {
  seats: number;
  collections: number;
  sso: boolean;
  grantEligible: boolean;
  telemetryOk: boolean;
  annual: boolean;
}

export interface DirectusQuote {
  tier: DirectusTier;
  seats: number;
  collections: number;
  sso: boolean;
  annual: boolean;
  selfHostedMonthly: number | null;
  cloudMonthly: number | null;
  yearlySelf: number | null;
  annualSavings: number;
  baseSelf: number | null;
  baseCloud: number | null;
  extraSeats: number;
  seatAddon: number;
  extraPacks: number;
  collectionAddon: number;
  mandatoryTelemetry: boolean;
  cliffTriggers: DirectusCliffTrigger[];
  enterpriseReasons: DirectusEnterpriseReason[];
}

export interface DirectusPreset {
  id: 'core' | 'grant' | 'cliff';
  labelEn: string;
  labelZh: string;
  hintEn: string;
  hintZh: string;
  inputs: DirectusInputs;
}

export const DIRECTUS_PRESETS: readonly DirectusPreset[] = [
  {
    id: 'core',
    labelEn: 'Core free fit',
    labelZh: 'Core 免费上限内',
    hintEn: '3 seats, 20 tables, no SSO',
    hintZh: '3 席位、20 张表、无 SSO',
    inputs: {
      seats: 3,
      collections: 20,
      sso: false,
      grantEligible: false,
      telemetryOk: true,
      annual: true,
    },
  },
  {
    id: 'grant',
    labelEn: 'Small-org Grant',
    labelZh: '小团队免费资助 Grant',
    hintEn: '<$5M rev & <50 staff, 8 seats, 40 tables',
    hintZh: '<$5M 营收且 <50 人，8 席 40 表',
    inputs: {
      seats: 8,
      collections: 40,
      sso: true,
      grantEligible: true,
      telemetryOk: true,
      annual: true,
    },
  },
  {
    id: 'cliff',
    labelEn: 'Team $499+ cliff',
    labelZh: '触发 $499+ Team 断崖',
    hintEn: '6 seats, 35 tables, SSO (>=$5M or >=50 staff)',
    hintZh: '6 席 35 表 + SSO（超 $5M 或满 50 人）',
    inputs: {
      seats: 6,
      collections: 35,
      sso: true,
      grantEligible: false,
      telemetryOk: true,
      annual: true,
    },
  },
] as const;

function clampInt(raw: number, min: number, max: number): number {
  const safe = Number.isFinite(raw) ? raw : min;
  return Math.min(max, Math.max(min, Math.round(safe)));
}

export function directusQuote(inputs: DirectusInputs): DirectusQuote {
  const seats = clampInt(inputs.seats, 1, 200);
  const collections = clampInt(inputs.collections, 1, 300);

  const cliffTriggers: DirectusCliffTrigger[] = [];
  if (seats > 3) cliffTriggers.push('seats_over_3');
  if (collections > 25) cliffTriggers.push('collections_over_25');
  if (inputs.sso) cliffTriggers.push('sso_required');

  // 1) Telemetry opt-out / offline mode is Enterprise-only for every organization (even Grant).
  if (!inputs.telemetryOk) {
    const enterpriseReasons: DirectusEnterpriseReason[] = ['telemetry'];
    if (!inputs.grantEligible && seats > 20) enterpriseReasons.push('seats_over_20');
    if (!inputs.grantEligible && collections > 100) enterpriseReasons.push('collections_over_100');
    if (inputs.grantEligible && seats >= 50) enterpriseReasons.push('grant_staff_cap');
    return {
      tier: 'Enterprise',
      seats,
      collections,
      sso: inputs.sso,
      annual: inputs.annual,
      selfHostedMonthly: null,
      cloudMonthly: null,
      yearlySelf: null,
      annualSavings: 0,
      baseSelf: null,
      baseCloud: null,
      extraSeats: 0,
      seatAddon: 0,
      extraPacks: 0,
      collectionAddon: 0,
      mandatoryTelemetry: false,
      cliffTriggers,
      enterpriseReasons,
    };
  }

  // 2) Core $0 self-hosted boundary (<=3 seats, <=25 collections, no SSO).
  if (cliffTriggers.length === 0) {
    const cloudMonthly = inputs.annual ? 89 : 99;
    return {
      tier: 'Core',
      seats,
      collections,
      sso: inputs.sso,
      annual: inputs.annual,
      selfHostedMonthly: 0,
      cloudMonthly,
      yearlySelf: 0,
      annualSavings: 0,
      baseSelf: 0,
      baseCloud: cloudMonthly,
      extraSeats: 0,
      seatAddon: 0,
      extraPacks: 0,
      collectionAddon: 0,
      mandatoryTelemetry: false,
      cliffTriggers,
      enterpriseReasons: [],
    };
  }

  // 3) Open Innovation Grant (<$5M annual revenue & <50 staff): $0 self-hosted without Team's 20-seat / 100-table cap.
  //    If Studio seats itself reaches >=50, the <50 staff requirement cannot hold.
  if (inputs.grantEligible && seats < 50) {
    return {
      tier: 'Grant',
      seats,
      collections,
      sso: inputs.sso,
      annual: inputs.annual,
      selfHostedMonthly: 0,
      cloudMonthly: 99,
      yearlySelf: 0,
      annualSavings: 0,
      baseSelf: 0,
      baseCloud: 99,
      extraSeats: 0,
      seatAddon: 0,
      extraPacks: 0,
      collectionAddon: 0,
      mandatoryTelemetry: true,
      cliffTriggers,
      enterpriseReasons: [],
    };
  }

  // 4) Commercial non-Grant teams (or Grant checked with >=50 Studio seats): check Team add-on ceilings.
  const enterpriseReasons: DirectusEnterpriseReason[] = [];
  if (inputs.grantEligible && seats >= 50) enterpriseReasons.push('grant_staff_cap');
  if (seats > 20) enterpriseReasons.push('seats_over_20');
  if (collections > 100) enterpriseReasons.push('collections_over_100');

  if (enterpriseReasons.length > 0) {
    return {
      tier: 'Enterprise',
      seats,
      collections,
      sso: inputs.sso,
      annual: inputs.annual,
      selfHostedMonthly: null,
      cloudMonthly: null,
      yearlySelf: null,
      annualSavings: 0,
      baseSelf: null,
      baseCloud: null,
      extraSeats: 0,
      seatAddon: 0,
      extraPacks: 0,
      collectionAddon: 0,
      mandatoryTelemetry: false,
      cliffTriggers,
      enterpriseReasons,
    };
  }

  // 5) Self-Hosted / Cloud Team tier (<=20 seats, <=100 collections via 25-packs).
  const baseSelf = inputs.annual ? 499 : 599;
  const baseCloud = inputs.annual ? 588 : 698;
  const extraSeats = Math.max(0, seats - 10);
  const seatAddon = extraSeats * 50;
  const extraPacks = Math.ceil(Math.max(0, collections - 50) / 25);
  const collectionAddon = extraPacks * 100;
  const selfHostedMonthly = baseSelf + seatAddon + collectionAddon;
  const cloudMonthly = baseCloud + seatAddon + collectionAddon;
  const yearlySelf = selfHostedMonthly * 12;
  const annualSavings = (599 - 499) * 12;

  return {
    tier: 'Team',
    seats,
    collections,
    sso: inputs.sso,
    annual: inputs.annual,
    selfHostedMonthly,
    cloudMonthly,
    yearlySelf,
    annualSavings,
    baseSelf,
    baseCloud,
    extraSeats,
    seatAddon,
    extraPacks,
    collectionAddon,
    mandatoryTelemetry: false,
    cliffTriggers,
    enterpriseReasons: [],
  };
}
