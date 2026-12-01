# Design

## Context

- Backend NestJS em camadas DDD (`domain/enterprise`, `domain/application`, `infra`), Prisma + PostgreSQL. Produção: API e banco no **Railway**, frontend React/Vite na **Vercel**, deploy disparado por push na branch `main` do GitHub. O comando de start (`start:prod`) **não** aplica migrações.
- O registro de desperdício (`PrismaWasteRecorder`) já faz, numa transação, `updateMany ... quantityConsumed >= quantidade` + `decrement`, e cria o `Waste`. O item nasce com consumido = servido (o frontend preenche assim), e cada desperdício reduz o consumido. `DeleteWasteUseCase` e `EditWasteUseCase` ignoram esse saldo, e `POST /wastes` cria desperdício sem mexer no saldo.
- A `JwtStrategy` já consulta o usuário a cada requisição e recusa conta inativa, e o `RolesGuard` usa o perfil atual do banco. Desativação e troca de perfil passam a valer na requisição seguinte, sem precisar revogar tokens.
- A entidade `User` já tem `disable()` e `activate()`. O script `backend/scripts/create-first-admin.cjs` (`npm run user`) só funciona quando não existe nenhum ADMIN e exige um TTY.
- O gerador de PDF já mapeia `AFTERNOON` → "Almoço" e `DINNER` → "Jantar". O frontend faz o contrário, então todas as refeições gravadas pela interface com o rótulo "Almoço" estão no banco como `DINNER`.

## Goals / Non-Goals

**Goals:**
- Corrigir o saldo de desperdício com garantia transacional no banco.
- Entregar RF01/RF03/RF20 respeitando a arquitetura existente (caso de uso + repositório abstrato + implementação Prisma + controller com Zod + testes).
- Permitir criar usuário em qualquer banco (vazio ou não) por linha de comando, inclusive no Railway.

**Non-Goals:**
- Mudar o enum `TurnsType` ou adicionar novos turnos (café da manhã etc.).
- Mover o cálculo do dashboard para o backend (fica como evolução futura).
- Revogação individual de tokens e logout no servidor.
- Rodar os testes Playwright no CI ou contra produção.

## Decisions

1. **Saldo de desperdício concentrado no serviço `WasteRecorder`.** A interface ganha `remove(wasteId)` e `changeQuantity(wasteId, quantity, reason?)`, com o mesmo padrão transacional e condicional do `record` (`increment` na exclusão; na edição, `updateMany` com `quantityConsumed >= delta` quando o delta for positivo). Os casos de uso `DeleteWaste`, `EditWaste` e `CreateWaste` passam a depender dele. *Alternativa:* ler o item, calcular e salvar nos casos de uso via repositórios — descartada porque abre condição de corrida entre requisições simultâneas, e o projeto já resolveu isso com a atualização condicional no banco. Um `InMemoryWasteRecorder` é criado para os testes unitários.
2. **`mealItemId` na edição de desperdício**: aceito apenas se for igual ao atual (compatibilidade com o frontend, que envia o campo); diferente → 400. Mais simples e seguro que mover saldo entre dois itens.
3. **Gestão de usuários em `/accounts`** (rotas só ADMIN): `GET /accounts?page=`, `POST /accounts/admin` (cria ativo com perfil), `PATCH /accounts/:id/deactivate`, `PATCH /accounts/:id/activate` (já existe), `PATCH /accounts/:id/role`. A regra do "último administrador" fica nos casos de uso, usando `UsersRepository.countActiveAdmins()`; a regra "não pode agir sobre si mesmo" usa o `sub` do usuário atual. `GET /accounts/pending` é mantido para compatibilidade. *Alternativa:* novo recurso `/users` — descartada para não duplicar o prefixo já documentado no Swagger.
4. **Cardápio semanal como duas tabelas novas**: `weekly_menus` (`id`, `week_start` DATE único, `title` opcional, `user_id`, timestamps) e `weekly_menu_entries` (`id`, `weekly_menu_id` com `ON DELETE CASCADE`, `meal_id` com `ON DELETE CASCADE`, `weekday` 0–6, único em `(weekly_menu_id, meal_id)`). A data da refeição é validada contra `week_start + weekday` no caso de uso. Apagar uma refeição remove a associação, sem bloquear a exclusão. Rotas: `GET/POST /weekly-menus`, `GET/PUT/DELETE /weekly-menus/:id`, `POST /weekly-menus/:id/entries`, `DELETE /weekly-menus/:id/entries/:entryId`. *Alternativa:* coluna "dia da semana" na própria `Meal` — descartada porque a refeição já tem data e o RF20 fala em associar refeições existentes.
5. **Turnos**: corrigir só os rótulos no frontend, centralizados num helper `turnLabel()` e numa lista de opções reutilizada pelos formulários, e incluir uma **migração de dados** que troca `AFTERNOON`↔`DINNER` nas refeições existentes. Assim, o que o usuário cadastrou como "Almoço" continua aparecendo como "Almoço" (e o PDF passa a coincidir com a tela). *Alternativa:* só trocar os rótulos — descartada porque inverteria o significado de todos os registros já existentes.
6. **Script `create-user.cjs`** novo, separado do `create-first-admin.cjs` (que continua com os testes atuais). Aceita entrada interativa ou variáveis `USER_NAME`, `USER_EMAIL`, `USER_PASSWORD`, `USER_ROLE` (padrão ADMIN) e `CONFIRM=SIM`. Faz upsert por e-mail numa transação com advisory lock, usando `bcryptjs` com o mesmo custo do backend. Exposto como `npm run user:create` (raiz e backend). A lógica fica em uma função exportada e testada com `node --test` e um Prisma falso, no mesmo padrão de `create-first-admin.test.cjs`.
7. **E2E de interface com Playwright** em `frontend/e2e/`, com `playwright.config.ts` usando `baseURL` local (Vite) e a API local. As três especificações seguem as Tarefas 1–3 do TCC. Credenciais de teste vêm de variáveis `E2E_EMAIL`/`E2E_PASSWORD`, criadas antes com o novo script. Script `npm run test:e2e:ui` no frontend; o `test:e2e` do Turbo não muda.

## Risks / Trade-offs

- [Migração aplicada fora do deploy] → O deploy do Railway não roda `prisma migrate deploy`. As telas de cardápio semanal falham, e os turnos ficam invertidos, até a migração ser aplicada. Mitigação: documentar o comando e executá-lo logo após o push; as demais funcionalidades não dependem das tabelas novas.
- [Troca de turnos em dados reais] → Se alguém tiver gravado turnos por outra via que não a interface (API direta, seed), esses registros também são invertidos. Mitigação: a migração é simétrica (rodar a mesma troca outra vez desfaz) e fica registrada isoladamente.
- [Edições antigas inconsistentes] → Desperdícios excluídos antes desta correção já deixaram itens com o consumido reduzido; a correção não recalcula o passado. Mitigação: fora do escopo; pode-se recalcular com `servido - soma(desperdícios)` se o usuário pedir.
- [Script com acesso total ao banco] → Quem tem `DATABASE_URL` cria administradores. Mitigação: exige confirmação explícita (`SIM`), mostra o host de destino antes e nunca imprime a senha.
- [Playwright depende de ambiente local com dados] → Os testes não rodam sozinhos no CI. Mitigação: documentar o pré-requisito; os testes criam os próprios dados com nomes únicos.

## Migration Plan

1. Push na `main` → Vercel publica o frontend e o Railway publica o backend.
2. Com a `DATABASE_URL` de produção (painel do Railway → Postgres → Connect), executar em `backend`: `npx prisma migrate deploy`. Isso cria as tabelas do cardápio semanal e troca os turnos.
3. Se precisar de usuário: `npm run user:create` com a mesma `DATABASE_URL`.
4. Rollback: reverter o commit. As tabelas novas podem ficar no banco sem impacto. Para desfazer a troca de turnos, executar o mesmo `UPDATE` simétrico.
