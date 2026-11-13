// Compatível com as colunas PostgreSQL Decimal(10, 2).
export function isValidQuantity(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 99999999.99 &&
    Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
}
