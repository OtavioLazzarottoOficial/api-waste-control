# Waste Control

O repositório contém `backend` (NestJS) e `frontend` (React/Vite). Os diretórios e os comandos das aplicações permanecem disponíveis para as hospedagens existentes. A raiz adiciona workspaces npm e tarefas Turborepo, seguindo a organização do Project Gym sem substituir as tecnologias do frontend.

Para desenvolvimento integrado, use Node.js 20.19 ou superior, execute `npm install` na raiz, configure `backend/.env` a partir de `backend/.env.example` e execute `npm run dev`. Também estão disponíveis `npm run build`, `npm run lint`, `npm test` e `npm run test:e2e`. Os testes E2E precisam de um banco de testes e das variáveis de ambiente do backend. Os comandos individuais continuam disponíveis nas respectivas pastas.

### Alternar entre local e API publicada

- `npm run dev`: inicia o backend e o frontend em desenvolvimento. O frontend acessa `http://localhost:3000`; mantenha `PORT=3000` no ambiente local do backend. Configure uma vez `backend/.env` com banco local e chaves JWT e inicie o PostgreSQL local (por exemplo, `docker compose -f backend/docker-compose.yml up -d`).
- `npm run prod`: compila o frontend e abre a prévia local do Vite usando a API publicada no Railway; não inicia o backend local. Este modo acessa os dados reais do ambiente publicado, inclusive ao criar, editar ou excluir registros. A API publicada precisa permitir a origem local da prévia no CORS.

Os comandos definem a URL apenas para os processos iniciados por eles, sem editar `.env` nem publicar alterações. O Vite informa no terminal o endereço local do frontend. Os comandos de build das hospedagens não foram alterados.

### Gerar chaves JWT

Execute `npm run jwt:keys` na raiz, ou copie `scripts/generate-jwt-keys.mjs` para outro projeto e execute `node generate-jwt-keys.mjs` em um terminal. Informe e confirme uma senha; o script gera um par RSA novo e imprime três variáveis para copiar no `.env` do backend. A chave privada é criptografada com a senha; `JWT_PRIVATE_KEY_PASSPHRASE` contém a senha em Base64 (codificação, não criptografia) e deve ser mantida em segredo junto com a chave privada. O backend deste projeto aceita chaves antigas sem senha. Outros projetos precisam decodificar essa variável e usá-la para abrir a chave privada criptografada antes de assinar tokens RS256. Gerar um novo par invalida tokens assinados com a chave anterior assim que a chave pública for substituída.

### Catálogo inicial

Após aplicar as migrações, a primeira inicialização da API cadastra automaticamente 15 categorias e 150 alimentos. A carga ocorre uma vez por banco, em uma transação; cadastros com nomes exatamente iguais são preservados, inclusive a categoria de alimentos existentes. Alterações e exclusões feitas depois não são desfeitas nas próximas inicializações. A lista completa está em `backend/src/infra/database/prisma/initial-catalog.ts`.

### Primeiro administrador

Com o PostgreSQL disponível, as migrações aplicadas e `DATABASE_URL` configurada em `backend/.env`, execute `npm run user` na raiz. O comando mostra o banco de destino sem credenciais, pede nome, e-mail e senha sem exibi-la e solicita confirmação antes de gravar. Ele cria um usuário ativo com papel `ADMIN` apenas se ainda não existir administrador nem usuário com o e-mail informado. A variável de ambiente `DATABASE_URL`, se já definida no terminal, tem prioridade sobre o arquivo `.env`; confira sempre o destino exibido antes de confirmar.

### Acesso e ativação de contas

Cadastro e login são públicos na API. O cadastro cria um funcionário inativo; o administrador pode consultar contas pendentes na tela de cadastro e ativá-las. A API disponibiliza `GET /accounts/pending` e `PATCH /accounts/{id}/activate` para esse fluxo. As operações comuns exigem conta ativa; o relatório, a listagem de contas pendentes e a ativação exigem papel `ADMIN`. Tokens duram uma hora e o estado e papel da conta são verificados em cada requisição; o frontend atualiza a sessão ao abrir a aplicação, ao retornar à janela e periodicamente. Uma conta inativa não tem acesso, mas um token ainda válido pode voltar a funcionar se a conta for reativada. Não há revogação individual de token nem logout no servidor. Tokens antigos sem expiração deixam de ser aceitos.

### Banco, relatórios e testes do backend

Configure `DATABASE_URL`, `JWT_PRIVATE_KEY` e `JWT_PUBLIC_KEY` no ambiente do backend; `JWT_PRIVATE_KEY_PASSPHRASE`, `PORT` e `CORS_ORIGINS` são opcionais. Em um banco descartável, aplique as migrações com `npx prisma migrate deploy`, a partir de `backend`. Antes de aplicar em um banco existente, confira o histórico e faça backup: a migração anterior `20261112021046_firste` contém um `DROP TABLE "users "` e pode apagar usuários se ainda não tiver sido aplicada. A nova migração não remove duplicatas automaticamente e falhará se categorias ou alimentos tiverem nomes exatamente iguais. Verifique-os com `SELECT name, count(*) FROM categories GROUP BY name HAVING count(*) > 1;` e a consulta equivalente em `foods`; resolva os conflitos conforme os dados e a regra do negócio antes de migrar.

Nomes de categoria e alimento são únicos por comparação exata, diferenciando maiúsculas e espaços; nomes vazios ou apenas com espaços são rejeitados pela API. Refeições com itens e itens com desperdícios não podem ser excluídos enquanto houver dependências. Os relatórios filtram pela data de registro do desperdício em UTC, aceitam datas `YYYY-MM-DD`, incluem o dia final inteiro e abrangem no máximo 366 dias e 10.000 registros. As listagens usam 20 itens por página, com limite de página 10.000 e ordenação por data e ID; como usam deslocamento, alterações simultâneas podem deslocar itens entre páginas.

Em `backend`, execute `npm test` para os testes unitários, `npm run test:admin` para o script de administrador e `npm run test:e2e` para os testes HTTP e de persistência. Os E2E exigem PostgreSQL **exclusivo para testes**, `DATABASE_URL` apontando para ele, as chaves JWT configuradas e permissão para criar e remover schemas; cada suíte aplica as migrações em um schema temporário. Nunca aponte os testes para produção. O Swagger continua disponível em `/api` sem gravar arquivo no início da aplicação.

O frontend usa `GET /sessions/me` para consultar o papel atual e `POST /wastes/record` para registrar um desperdício e reduzir a quantidade consumida na mesma transação. A quantidade registrada não pode ultrapassar o saldo disponível. Execute `npm test`, `npm run lint` e `npm run build` em `frontend` para verificar a aplicação. O frontend e o backend atualizados devem ser publicados em conjunto, pois o frontend depende dessas rotas novas. As listagens carregam as páginas existentes para não limitar os indicadores aos 20 primeiros resultados; para grandes volumes, substitua esse carregamento por consultas agregadas e paginação no servidor.

## Publicação existente

O frontend está configurado para usar a API em `api-waste-control-production.up.railway.app` por padrão. Antes de enviar estas alterações, confirme nos painéis da Vercel e do Railway que os diretórios raiz e comandos de instalação/build correspondem à configuração existente. Esses ajustes dos painéis não estão neste repositório; a presença de um `package.json` na raiz pode alterar a detecção automática da plataforma. Os lockfiles individuais foram mantidos para preservar os fluxos existentes.

No backend, `CORS_ORIGINS` aceita origens completas separadas por vírgulas, por exemplo `https://seu-frontend.vercel.app,http://localhost:5173`. Configure a origem real da Vercel no Railway antes de ativar a restrição. Para preservar a instalação existente, a ausência dessa variável mantém o CORS aberto; portanto, a configuração é necessária para restringi-lo em produção.
