import { expect, test } from "@playwright/test";
import { createMealWithFood, login, runId, uniqueDate } from "./support";

const category = `Categoria E2E ${runId}`;
const food = `Alimento E2E ${runId}`;
const mealDate = uniqueDate(1); // terça-feira

test.describe.configure({ mode: "serial" });

test("Tarefa 1 – autenticação e cadastros base (RF02, RF04, RF05)", async ({ page }) => {
  await login(page);

  await page.goto("/category");
  await page.getByLabel("Nome").fill(category);
  await page.getByRole("button", { name: "Adicionar Categoria" }).click();
  await expect(page.getByText(category, { exact: true })).toBeVisible();

  await page.goto("/food");
  await page.getByLabel("Nome").fill(food);
  await page.getByLabel("Categoria", { exact: true }).selectOption({ label: category });
  await page.getByRole("button", { name: "Adicionar Alimento" }).click();
  await expect(page.getByText(food, { exact: true })).toBeVisible();
});

test("Tarefa 2 – refeição, item servido e desperdício com motivo (RF06, RF07)", async ({ page }) => {
  await login(page);
  await createMealWithFood(page, mealDate, "Almoço", food, "5000");
  await expect(page.getByText("Almoço").first()).toBeVisible();

  const item = page.locator("div").filter({ hasText: food }).filter({ has: page.getByRole("button", { name: "Reportar Desperdício" }) }).last();
  await item.getByRole("button", { name: "Reportar Desperdício" }).click();
  await page.getByLabel("Qtd Desperdiçada (g)").fill("1200");
  await page.getByLabel("Motivo").selectOption({ label: "Sobrou" });
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(page.getByText("Desperdício registrado com sucesso.")).toBeVisible();
  await expect(page.getByText("Sobra: 1,2 kg")).toBeVisible();
});

test("Tarefa 3 – consulta gerencial no dashboard (RF19)", async ({ page }) => {
  await login(page);
  await page.goto("/dashboard");
  await page.getByLabel("De", { exact: true }).fill(mealDate);
  await page.getByLabel("Até", { exact: true }).fill(mealDate);
  await expect(page.getByText("Alimentos mais desperdiçados")).toBeVisible();
  await expect(page.getByText(food).first()).toBeVisible();
  await expect(page.getByText("Almoço").first()).toBeVisible();

  await page.goto("/waste");
  await expect(page.getByText(food).first()).toBeVisible();
});

test("Cardápio semanal e gestão de usuários (RF20, RF01, RF03)", async ({ page }) => {
  await login(page);

  await page.goto("/cardapio-semanal");
  await page.getByLabel("Dia da semana").fill(mealDate);
  await page.getByLabel("Título (opcional)").fill(`Semana ${runId}`);
  await page.getByRole("button", { name: "Criar cardápio da semana" }).click();
  await expect(page.getByText("Cardápio semanal criado.")).toBeVisible();
  const tuesday = page.getByTestId("weekday-1");
  await tuesday.getByLabel(/Refeição para/).selectOption({ label: "Almoço" });
  await tuesday.getByRole("button", { name: "Adicionar" }).click();
  await expect(tuesday.getByText(food)).toBeVisible();

  // Impressão integrada: abre a tela de impressão já com a semana selecionada.
  await page.getByRole("button", { name: "Imprimir" }).click();
  await expect(page).toHaveURL(/\/cardapio\?semana=/);
  await expect(page.getByLabel("1. O que deseja imprimir?")).toHaveValue("week");
  const preview = page.getByTestId("print-day-1").first();
  await expect(preview).toContainText("Terça-feira");
  await expect(preview).toContainText(food);
  await expect(page.getByRole("button", { name: /Imprimir Cardápio/ })).toBeEnabled();

  // Gestão de usuários fica só no menu do nome do usuário (cabeçalho), não no menu lateral.
  await expect(page.getByRole("navigation").getByRole("link", { name: "Usuários" })).toHaveCount(0);
  await page.getByRole("button", { name: "Admin E2E" }).click();
  await page.getByRole("link", { name: "Gerenciar usuários" }).click();
  await expect(page).toHaveURL(/\/usuarios/);
  const email = `func.${runId}@example.test`;
  await page.getByLabel("Nome").fill(`Funcionário ${runId}`);
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(`senha-${runId}`);
  await page.getByLabel("Perfil", { exact: true }).selectOption({ label: "Funcionário" });
  await page.getByRole("button", { name: "Criar usuário" }).click();
  const row = page.locator("li").filter({ hasText: email });
  await expect(row.getByText("Ativo", { exact: true })).toBeVisible();
  await row.getByRole("button", { name: "Desativar" }).click();
  await expect(row.getByText("Inativo", { exact: true })).toBeVisible();
});
