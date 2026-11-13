export class ReportTooLargeError extends Error {
  constructor() { super('O relatório excede 10.000 registros; reduza o período.'); }
}
