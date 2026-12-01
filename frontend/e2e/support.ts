import { expect, type Page } from "@playwright/test";

export const credentials = {
  email: process.env.E2E_EMAIL ?? "",
  password: process.env.E2E_PASSWORD ?? "",
};

/** Sufixo único por execução, para os testes não colidirem com dados existentes. */
export const runId = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;

/** Data AAAA-MM-DD única por execução, num ano futuro, para isolar as refeições do teste. */
export function uniqueDate(offsetDays = 0): string {
  const base = Date.UTC(2031, 0, 6); // segunda-feira
  const day = (Number.parseInt(runId.slice(-4), 36) % 300) * 7 + offsetDays;
  return new Date(base + day * 86_400_000).toISOString().slice(0, 10);
}

export const brDate = (iso: string) => iso.split("-").reverse().join("/");

export async function login(page: Page) {
  if (!credentials.email || !credentials.password) {
    throw new Error("Defina E2E_EMAIL e E2E_PASSWORD (usuário ADMIN de um banco de teste).");
  }
  await page.goto("/");
  await page.getByLabel("E-mail").fill(credentials.email);
  await page.getByLabel("Senha").fill(credentials.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

export async function createMealWithFood(page: Page, date: string, turnLabel: "Almoço" | "Jantar", foodName: string, served: string) {
  await page.goto("/meals");
  await page.getByLabel("Data").fill(date);
  await page.getByLabel("Turno").selectOption({ label: turnLabel });
  await page.getByRole("button", { name: "Registrar Refeição" }).click();
  const row = page.locator("li").filter({ hasText: brDate(date) }).first();
  await row.getByRole("link", { name: "Detalhes" }).click();
  await expect(page).toHaveURL(/\/food-details\//);
  await page.getByLabel("Alimento", { exact: true }).selectOption({ label: foodName });
  await page.getByLabel("Qtd Servida (g)").fill(served);
  await page.getByRole("button", { name: "Adicionar Alimento" }).click();
  const item = page.locator("div").filter({ hasText: foodName }).filter({ has: page.getByRole("button", { name: "Reportar Desperdício" }) }).last();
  await expect(item.getByText(/Servido:/)).toBeVisible();
}
