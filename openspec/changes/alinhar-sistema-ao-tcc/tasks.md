# Tasks

## 1. Saldo do desperdício (waste-tracking)

- [x] 1.1 Estender `WasteRecorder` com `remove(wasteId)` e `changeQuantity(wasteId, quantity, reason?)`, implementar no `PrismaWasteRecorder` com transação e atualização condicional, e criar `InMemoryWasteRecorder` em `backend/test`; verificar com `npx tsc --noEmit` no backend
- [x] 1.2 Fazer `DeleteWasteUseCase` devolver a quantidade ao item via `remove`; verificar com spec unitária cobrindo restauração e 404
- [x] 1.3 Fazer `EditWasteUseCase` ajustar pela diferença, recusar aumento acima do saldo (erro mapeado para 409) e recusar troca de `mealItemId` (400); verificar com specs unitárias para aumento, redução, só motivo, acima do saldo e troca de item
- [x] 1.4 Fazer `CreateWasteUseCase` (`POST /wastes`) usar `record` do `WasteRecorder`; verificar com spec unitária que o consumido é reduzido e que acima do saldo retorna erro
- [x] 1.5 Ajustar controllers `edit-waste` e `create-waste` para os novos códigos de erro e atualizar os E2E de API correspondentes; verificar com `npm test` no backend

## 2. Gestão de usuários (user-management)

- [x] 2.1 Adicionar `findMany(page)` e `countActiveAdmins()` ao `UsersRepository`, ao repositório Prisma e ao in-memory; verificar com `npx tsc --noEmit`
- [x] 2.2 Criar casos de uso `FetchUsers`, `CreateUserByAdmin` (ativo, perfil escolhido), `DeactivateUser` e `ChangeUserRole` com as regras de "não agir sobre si mesmo" e "último administrador"; verificar com specs unitárias cobrindo sucesso, 404, autoação e último admin
- [x] 2.3 Criar controllers `GET /accounts`, `POST /accounts/admin`, `PATCH /accounts/:id/deactivate` e `PATCH /accounts/:id/role` (somente ADMIN, validação Zod, sem expor senha), registrar no `HttpModule` e cobrir o acesso por perfil no teste de rotas; verificar com `npm test`
- [x] 2.4 Substituir a tela `/cadastro` por uma tela "Usuários" (somente ADMIN, acessada pelo menu do nome do usuário no cabeçalho, não pelo menu lateral): lista com perfil e situação, ativar/desativar, alterar perfil, e formulário de criação com perfil; verificar com `npm run build` no frontend e uso manual
- [x] 2.5 Criar `backend/scripts/create-user.cjs` (interativo ou por variáveis `USER_NAME`, `USER_EMAIL`, `USER_PASSWORD`, `USER_ROLE`, `CONFIRM=SIM`; upsert por e-mail com hash bcrypt) e os scripts `user:create` no backend e na raiz; verificar com teste `node --test` usando Prisma falso para criação, redefinição e dados inválidos
- [x] 2.6 Documentar no README como criar usuário local e no Railway; verificar que o comando documentado corresponde ao `package.json`

## 3. Cardápio semanal (weekly-menu)

- [x] 3.1 Adicionar os models `WeeklyMenu` e `WeeklyMenuEntry` ao `schema.prisma` e criar a migração SQL (tabelas, únicos, FKs com cascade); verificar com `npx prisma validate` e `npx prisma generate`
- [x] 3.2 Criar entidades de domínio, `WeeklyMenusRepository` (abstrato, Prisma, mapper e in-memory); verificar com `npx tsc --noEmit`
- [x] 3.3 Criar casos de uso de criar, listar, consultar, editar título, excluir, associar e desassociar refeição, com validação de segunda-feira, semana única, data da refeição no dia e refeição sem duplicidade; verificar com specs unitárias para cada cenário da spec
- [x] 3.4 Criar controllers `/weekly-menus` e `/weekly-menus/:id/entries` com Zod e mapeamento de erros (400/404/409), registrar no `HttpModule`; verificar com `npm test` e build do backend
- [x] 3.5 Criar a tela "Cardápio semanal" no frontend: escolher ou criar a semana, grade de segunda a domingo, adicionar refeições do dia e remover, editar título e excluir; adicionar ao menu e às rotas e manter a tela atual de cardápio imprimível; verificar com `npm run build` e uso manual

## 4. Turnos (meal-turns)

- [x] 4.1 Criar helper `turnLabel()` e opções de turno no frontend, com teste unitário (`AFTERNOON` → Almoço, `DINNER` → Jantar), e substituir todos os rótulos fixos nas páginas e no dashboard; verificar com `npm test` no frontend e busca sem ocorrências de `=== "DINNER" ? "Almoço"`
- [x] 4.2 Criar migração de dados que troca `AFTERNOON`↔`DINNER` em `meals`; verificar lendo o SQL e aplicando num banco local

## 5. Testes E2E de interface (Playwright)

- [x] 5.1 Adicionar `@playwright/test` ao frontend, `playwright.config.ts` e o script `test:e2e:ui`; verificar com `npx playwright test --list`
- [x] 5.2 Escrever os cenários das Tarefas 1, 2 e 3 do TCC (login + categoria + alimento; refeição + item + desperdício; dashboard) usando `E2E_EMAIL`/`E2E_PASSWORD`; verificar com `npx playwright test --list` mostrando os três testes e documentar no README como executar

## 6. Integração e publicação

- [x] 6.1 Rodar `npm test` no backend e no frontend e `npm run build` em ambos; verificar que tudo passa
- [x] 6.2 Commitar e enviar para `main` no GitHub, disparando os deploys da Vercel e do Railway; verificar que o push foi aceito

## 7. Impressão integrada do cardápio semanal

- [x] 7.1 Na tela de impressão, adicionar a origem "Refeição" ou "Cardápio semanal", com prévia e impressão dos dias, turnos e alimentos da semana nos mesmos estilos; verificar com Playwright que a semana criada aparece na prévia
- [x] 7.2 Adicionar o botão "Imprimir" no cardápio semanal (abre a impressão com a semana selecionada via `?semana=<id>`) e renomear o menu para "Cardápio semanal" e "Imprimir cardápio"; verificar com `npm run build` e com o teste Playwright
- [x] 7.3 Rodar os testes, o build e enviar para a `main`; verificar que o deploy da Vercel concluiu

## Workflow follow-up

- Aplicar as migrações no banco do Railway (`npx prisma migrate deploy` com a `DATABASE_URL` de produção) e criar o usuário com `npm run user:create`, se necessário.
- Rodar os testes Playwright localmente contra um banco de teste.
- Arquivar a change (`openspec archive alinhar-sistema-ao-tcc`) depois da validação.
