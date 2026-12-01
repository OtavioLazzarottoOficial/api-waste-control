# Proposta: alinhar o sistema ao TCC

## Why

A análise comparativa entre o TCC ("Desenvolvimento de um sistema web para registro e análise do desperdício de alimentos em restaurantes") e o código mostrou que três requisitos funcionais não foram entregues por completo (RF01, RF03 e RF20), que há um bug que corrompe os números do dashboard ao editar ou excluir desperdícios e que os rótulos de turno estão invertidos. Além disso, não há forma de criar um usuário quando o banco não tem um administrador utilizável, o que bloqueia o uso em produção (Railway) e a avaliação de usabilidade prevista no TCC.

## What Changes

- **Saldo do item ao editar/excluir desperdício**: excluir um desperdício devolve a quantidade ao item da refeição; editar ajusta pela diferença; trocar o item de um desperdício passa a ser recusado. O endpoint legado `POST /wastes` passa a usar a mesma regra de saldo do `POST /wastes/record`.
- **Gestão de usuários (RF01/RF03)**: listagem de todos os usuários para o administrador, desativação e reativação de contas, alteração de perfil (ADMIN/EMPLOYEE) e criação de usuário já ativo e com perfil escolhido pelo administrador. O administrador não pode desativar nem rebaixar a si mesmo, e o sistema nunca fica sem administrador ativo.
- **Cardápio semanal (RF20)**: cadastro de um cardápio por semana, associando refeições já cadastradas a cada dia (segunda a domingo), com consulta, edição e exclusão, e tela em grade. A tela de impressão de cardápio passa a aceitar como origem uma refeição ou um cardápio semanal, e o menu deixa claro o papel de cada tela ("Cardápio semanal" para montar e "Imprimir cardápio" para imprimir).
- **Rótulos de turno**: `AFTERNOON` passa a ser exibido como "Almoço" e `DINNER` como "Jantar" em todas as telas. O enum do banco não muda, para manter o diagrama de classes do TCC.
- **Script de criação de usuário**: novo comando `npm run user:create` que cria (ou redefine a senha de) um usuário ativo, ADMIN ou EMPLOYEE, diretamente no banco apontado por `DATABASE_URL`, sem exigir administrador prévio. Funciona de forma interativa e também por variáveis de ambiente (para shells não interativos, como o do Railway).
- **Testes E2E de interface**: testes Playwright cobrindo as três tarefas do protocolo de usabilidade do TCC (cadastros base, refeição e desperdício, consulta no dashboard), executados contra um ambiente local.
- **BREAKING (API)**: `PUT /wastes/:id` deixa de aceitar troca de `mealItemId` e passa a responder 409 quando a nova quantidade excede a sobra disponível.

## Capabilities

### New Capabilities

- `waste-tracking`: registro, edição e exclusão de desperdício mantendo coerente o saldo de quantidade consumida do item da refeição.
- `user-management`: ciclo de vida das contas (criação pelo administrador, ativação, desativação, perfis) e provisionamento de usuários por linha de comando.
- `weekly-menu`: cardápio semanal que associa refeições cadastradas aos dias da semana.
- `meal-turns`: apresentação dos turnos de refeição (almoço e jantar) na interface.

### Modified Capabilities

Nenhuma (ainda não existem specs publicadas em `openspec/specs/`).

## Impact

- **Backend (NestJS/DDD)**: novos casos de uso e controllers de usuários e cardápio semanal; alteração de `delete-waste`, `edit-waste`, `create-waste`, `WasteRecorder`/`PrismaWasteRecorder`; `UsersRepository` ganha listagem completa e contagem de administradores ativos.
- **Banco (PostgreSQL no Railway)**: nova migração Prisma com as tabelas `weekly_menus` e `weekly_menu_entries`. Precisa ser aplicada em produção com `npx prisma migrate deploy` (o deploy atual não aplica migrações automaticamente).
- **Frontend (React/Vercel)**: nova tela de usuários (substitui a tela `/cadastro`), nova tela de cardápio semanal, ajuste de rótulos de turno.
- **Scripts**: `backend/scripts/create-user.cjs` e o comando `user:create` na raiz.
- **Testes**: testes unitários e E2E de API novos; Playwright adicionado como dependência de desenvolvimento do frontend.
- **Texto do TCC**: não é alterado.
