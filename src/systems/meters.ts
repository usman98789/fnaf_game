// Devotion / Instability math (plan §4.3) — pure and unit-tested.

// Fairness cap: no single J event may push J past 99 from below 70 —
// the final step to a snap must always be a second mistake.
export function applyJ(J: number, amount: number): number {
  if (amount <= 0) return Math.max(0, J + amount);
  const next = J + amount;
  if (J < 70) return Math.min(99, next);
  return Math.min(100, next);
}

// J decays 0.2/s only while D > 60.
export function decayJ(J: number, D: number, dt: number): number {
  if (D > 60) return Math.max(0, J - 0.2 * dt);
  return J;
}

export function decayD(D: number, rate: number, dt: number): number {
  return Math.max(0, D - rate * dt);
}

export function gainD(D: number, amount: number): number {
  return Math.min(100, D + amount);
}
