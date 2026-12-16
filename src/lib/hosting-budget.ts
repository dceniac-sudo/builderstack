interface HostingCosts {
  server: number;
  backup: number;
  hours: number;
  hourly: number;
}

const cents = (amount: number) => Math.round(amount * 100) / 100;

// One separate self-hosted stack per project. Pro shares one $10 compute
// credit and one uncached egress allowance across the whole organization.
// https://supabase.com/pricing
export function supabaseBudget({ projects, server, backup, hours, hourly, egress }: HostingCosts & {
  projects: number;
  egress: number;
}) {
  const infrastructure = cents(projects * (server + backup));
  const labor = cents(hours * hourly);
  const self = cents(infrastructure + labor);
  const extraCompute = (projects - 1) * 10;
  const transfer = cents(Math.max(0, egress - 250) * 0.09);
  const pro = cents(25 + extraCompute + transfer);
  const headroom = cents(pro - infrastructure);
  return {
    self, pro, infrastructure, labor, extraCompute, transfer, headroom,
    breakEvenMinutes: headroom > 0 && hourly > 0 ? Math.round(headroom * 60 / hourly) : null,
  };
}

// Published entry allowances on annual plans, for teams below 100 employees.
// A null cost means the published base does not cover the scenario.
// https://n8n.io/pricing/
export function n8nBudget({ server, backup, hours, hourly, runs, projects, sso, usdPerEuro }: HostingCosts & {
  runs: number;
  projects: number;
  sso: boolean;
  usdPerEuro: number;
}) {
  const business = projects > 0 || sso;
  const licenseEuro = !business ? 0 : runs <= 40000 && projects <= 6 ? 667 : null;
  const cloudEuro = sso || projects > 3 || runs > 10000 ? null : projects <= 1 && runs <= 2500 ? 20 : 50;
  const labor = cents(hours * hourly);
  return {
    business, labor, licenseEuro, cloudEuro,
    self: licenseEuro === null ? null : cents(server + backup + labor + licenseEuro * usdPerEuro),
    cloud: cloudEuro === null ? null : cents(cloudEuro * usdPerEuro),
  };
}
