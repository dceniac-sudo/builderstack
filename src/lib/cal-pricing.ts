// USD per host per month. https://cal.com/pricing (2026-12-16)
export const calRates = {
  Individuals: { annual: 0, monthly: 0 },
  Teams: { annual: 12, monthly: 16 },
  Organizations: { annual: 28, monthly: 37 },
} as const;

export type CalPlan = keyof typeof calRates;

export function calQuote(plan: CalPlan, hosts: number, annual: boolean) {
  const seats = plan === 'Individuals' ? 1 : hosts;
  const rates = calRates[plan];
  const rate = annual ? rates.annual : rates.monthly;
  return {
    seats, rate, monthly: seats * rate, yearly: seats * rate * 12,
    annualDiscount: (rates.monthly - rates.annual) * seats * 12,
  };
}
