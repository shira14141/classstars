interface WeightedItem {
  _id: unknown;
  weight: number;
}

export function selectRandomPrize<T extends WeightedItem>(prizes: T[]): T {
  const totalWeight = prizes.reduce((sum, p) => sum + p.weight, 0);
  let random = Math.random() * totalWeight;

  for (const prize of prizes) {
    random -= prize.weight;
    if (random <= 0) return prize;
  }

  return prizes[prizes.length - 1];
}
