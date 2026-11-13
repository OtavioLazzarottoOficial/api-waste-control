export function isValidQuantity(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 99999999.99 && Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
}

// As quantidades são armazenadas em gramas; preserve até 0,01 g na conversão.
export function formatWeight(grams: number): string {
  const useKilograms = Math.abs(grams) >= 1000;
  const value = useKilograms ? grams / 1000 : grams;
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: useKilograms ? 5 : 2 }).format(value)} ${useKilograms ? "kg" : "g"}`;
}
