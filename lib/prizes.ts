interface PrizeCandidate {
  id: number
  probabilidad: number
  stockDisponible: number
  activo: boolean
}

/**
 * Selects a prize using weighted probability.
 * Only considers prizes that are active and have stock > 0.
 * Normalizes probabilities among available prizes.
 */
export function selectPrizeByProbability(prizes: PrizeCandidate[]): number | null {
  const available = prizes.filter((p) => p.activo && p.stockDisponible > 0)

  if (available.length === 0) return null

  // Normalize probabilities among available prizes
  const totalProb = available.reduce((sum, p) => sum + p.probabilidad, 0)

  const rand = Math.random() * totalProb
  let cumulative = 0

  for (const prize of available) {
    cumulative += prize.probabilidad
    if (rand <= cumulative) {
      return prize.id
    }
  }

  // Fallback to last available prize
  return available[available.length - 1].id
}
