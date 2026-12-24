// Simple cap table model.
// Holders own shares. The cap table is a list of holders.
// Adding a priced round creates new holders (investors + option pool top-up).

export type HolderType = 'founder' | 'employee' | 'advisor' | 'investor' | 'pool';

export interface Holder {
  id: string;
  name: string;
  type: HolderType;
  shares: number;
}

export interface PricedRound {
  id: string;
  name: string;
  preMoneyValuation: number;
  newInvestment: number;
  investorName: string;
  optionPoolTarget: number; // 0-1, post-money pool size
}

export interface CapTableSnapshot {
  holders: (Holder & { ownership: number })[];
  totalShares: number;
}

export function snapshot(holders: Holder[]): CapTableSnapshot {
  const total = holders.reduce((s, h) => s + h.shares, 0);
  return {
    holders: holders.map((h) => ({ ...h, ownership: total ? h.shares / total : 0 })),
    totalShares: total,
  };
}

/**
 * Apply a priced round to a list of holders. Returns the new list of holders.
 *
 * The new investor owns exactly investment / post-money valuation. The pool is
 * topped up so that ALL pool shares, old and new, equal `optionPoolTarget` of the
 * post-round cap table. The top-up dilutes the existing holders, not the new
 * investor. If the pool is already big enough, nothing is added.
 */
export function applyRound(holders: Holder[], round: PricedRound): Holder[] {
  const sharesBefore = holders.reduce((s, h) => s + h.shares, 0);
  const existingPool = holders
    .filter((h) => h.type === 'pool')
    .reduce((s, h) => s + h.shares, 0);
  const investorShare =
    round.newInvestment / (round.preMoneyValuation + round.newInvestment);
  const left = 1 - investorShare - round.optionPoolTarget;
  if (!(sharesBefore > 0) || !(investorShare >= 0 && investorShare < 1) || !(left > 0)) {
    throw new Error('These round terms leave nothing for the existing holders');
  }

  const totalWithTopUp = (sharesBefore - existingPool) / left;
  const topUp = Math.max(0, totalWithTopUp * round.optionPoolTarget - existingPool);
  const total = (sharesBefore + topUp) / (1 - investorShare);

  const result: Holder[] = [
    ...holders,
    {
      id: `${round.id}-investor`,
      name: round.investorName,
      type: 'investor',
      shares: total * investorShare,
    },
  ];
  if (topUp > 0) {
    result.push({
      id: `${round.id}-pool`,
      name: `${round.name} option pool top-up`,
      type: 'pool',
      shares: topUp,
    });
  }
  return result;
}

export function toCSV(snap: CapTableSnapshot): string {
  const header = 'Name,Type,Shares,Ownership';
  const rows = snap.holders.map(
    (h) => `${h.name},${h.type},${h.shares.toFixed(0)},${(h.ownership * 100).toFixed(2)}%`
  );
  return [header, ...rows].join('\n');
}
