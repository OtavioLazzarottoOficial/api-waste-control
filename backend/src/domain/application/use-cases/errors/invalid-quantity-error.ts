export class InvalidQuantityError extends Error {
  constructor() { super('A quantidade deve ser não negativa e ter no máximo duas casas decimais.'); }
}
