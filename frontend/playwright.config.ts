import { defineConfig, devices } from "@playwright/test";

/**
 * Testes E2E de interface (Tarefas 1–3 do protocolo de usabilidade do TCC).
 * Pré-requisitos: frontend e API rodando localmente com um banco de TESTE e um
 * usuário ADMIN criado por `npm run user:create`. Veja o README da raiz.
 */
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:5173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
