# Tarefas de melhoria do backend

Lista baseada na análise do backend realizada em 12/11/2026. As tarefas estão ordenadas por prioridade e podem ser marcadas conforme forem concluídas. Antes de alterar comportamentos que dependem de regras de negócio, registre a decisão nos critérios da tarefa.

## Prioridade alta

### Segurança e controle de acesso

- [x] **Definir e aplicar permissões por rota** — concluída em 12/11/2026 às 19:14 (America/Sao_Paulo).
  - Inventariar as rotas públicas e definir quais operações cada papel pode executar.
  - Proteger as operações de criação, edição e exclusão de alimentos e categorias e revisar a exposição da listagem de refeições.
  - Centralizar a autorização por papel e adicionar testes para acesso anônimo e para cada papel relevante.
  - Conclusão: cada rota segue a matriz de permissões definida e acessos indevidos são negados.
  - Matriz adotada: cadastro e login são públicos; usuários autenticados ativos podem acessar as demais operações comuns; relatório e ativação de usuários são exclusivos de administradores.

- [x] **Corrigir cadastro e ativação de usuários** — concluída em 12/11/2026 às 19:14 (America/Sao_Paulo).
  - Impedir que o cadastro público atribua o papel de administrador e definir como administradores são criados.
  - Definir o fluxo de ativação e impedir autenticação de usuários inativos.
  - Alinhar os critérios de senha do cadastro e do login e testar os cenários de conta ativa e inativa.
  - Conclusão: ninguém consegue obter privilégios administrativos pelo cadastro público e somente contas autorizadas conseguem autenticar.
  - Fluxo adotado: cadastro público cria funcionário inativo; administrador ativa por `PATCH /accounts/:id/activate`; o primeiro administrador é criado pelo comando documentado na raiz.

- [x] **Definir expiração e revogação dos tokens** — concluída em 12/11/2026 às 19:14 (America/Sao_Paulo).
  - Configurar a validade do JWT e definir como alterações de papel, desativação e revogação afetam tokens emitidos.
  - Implementar a estratégia escolhida e testar token expirado, usuário desativado e mudança de permissão.
  - Conclusão: tokens têm duração limitada e seguem a política de acesso definida.
  - Política adotada: token válido por uma hora; a conta e o papel atuais são consultados em cada requisição. Enquanto a conta estiver inativa, seu acesso é bloqueado; após reativação, um token ainda válido pode voltar a funcionar. Não há revogação individual ou logout no servidor.

### Integridade e relatórios

- [x] **Validar quantidades na criação e na edição** — concluída em 12/11/2026 às 19:15 (America/Sao_Paulo).
  - Definir limites, precisão e quando zero é permitido para quantidades servidas, consumidas e desperdiçadas.
  - Garantir que a quantidade consumida não ultrapasse a servida também em edições parciais, considerando o estado final do item.
  - Corrigir atualizações que ignoram o valor zero e validar as regras no domínio e na entrada HTTP.
  - Conclusão: valores inválidos são rejeitados e os casos de zero e edição parcial têm testes.
  - Regra adotada: zero é permitido; valores devem ser não negativos, com até duas casas decimais e no máximo 99.999.999,99, conforme `Decimal(10, 2)`.

- [x] **Corrigir a seleção do período do relatório** — concluída em 12/11/2026 às 19:25 (America/Sao_Paulo).
  - Confirmar se o período corresponde à data da refeição ou à data de registro do desperdício e documentar o fuso horário.
  - Incluir todo o último dia no intervalo, usando início inclusivo e início do dia seguinte exclusivo quando a entrada representar datas.
  - Testar registros nos limites do período, inclusive no último dia, e intervalos inválidos.
  - Conclusão: o relatório apresenta os registros esperados para o período e fuso definidos.
  - Regra adotada: data de registro do desperdício em UTC, preservando o campo já utilizado pelo sistema; o dia final é incluído por completo. A escolha de UTC e da data de registro pode ser revista se a operação exigir outra regra.

## Prioridade média

- [ ] **Garantir unicidade no banco de dados**
  - Confirmar as regras de unicidade e normalização para nomes de categorias e alimentos.
  - Identificar e tratar possíveis duplicatas existentes antes de criar as restrições e a migração.
  - Converter violações de unicidade em respostas de conflito e testar requisições concorrentes ou violações equivalentes.
  - Conclusão: o banco impede duplicatas segundo as regras aprovadas e a API retorna erro compreensível.
  - Implementado e testado em banco isolado em 12/11/2026 às 19:25: unicidade por comparação exata, erro HTTP 409 e teste de gravações concorrentes. Pendente: identificar e tratar duplicatas no banco de destino antes de aplicar a migração; esse banco não foi acessado.

- [x] **Definir política de exclusão e preservação do histórico** — concluída em 12/11/2026 às 19:25 (America/Sao_Paulo).
  - Decidir se refeições, itens e desperdícios podem ser excluídos em cascata ou se devem ser preservados para relatórios e auditoria.
  - Implementar a política escolhida, incluindo migração se necessária, e testar seus efeitos sobre os registros relacionados.
  - Conclusão: exclusões obedecem à política documentada e não eliminam histórico indevidamente.
  - Política adotada: refeição com itens e item com desperdícios não podem ser excluídos; a exclusão explícita dos registros dependentes continua permitida. Testada no PostgreSQL isolado.

- [x] **Padronizar validação e erros HTTP** — concluída em 12/11/2026 às 19:25 (America/Sao_Paulo).
  - Validar IDs, páginas inteiras positivas, campos obrigatórios e limites coerentes em todas as rotas.
  - Mapear recursos inexistentes, conflitos e referências inválidas para respostas HTTP consistentes.
  - Testar entradas inválidas e erros de persistência relevantes sem expor detalhes internos.
  - Conclusão: respostas de erro são previsíveis e orientam o consumidor da API.

- [x] **Limitar e otimizar consultas e relatórios** — concluída em 12/11/2026 às 19:25 (America/Sao_Paulo).
  - Definir um intervalo máximo para relatórios e avaliar processamento em lotes ou geração assíncrona conforme o volume esperado.
  - Analisar consultas e índices necessários com dados representativos.
  - Tornar a ordenação das listagens determinística e validar a paginação.
  - Conclusão: os limites estão documentados e as consultas atendem ao volume esperado sem omissões na paginação.
  - Adotados limites de 366 dias e 10.000 registros por relatório, página máxima 10.000 e ordenação por data e ID. Em teste sintético com 100.000 registros, o PostgreSQL usou o índice para a consulta por período; falta medição com dados reais. A paginação por deslocamento pode mudar entre requisições concorrentes.

## Prioridade baixa

- [x] **Corrigir a execução dos testes automatizados** — concluída em 12/11/2026 às 19:25 (America/Sao_Paulo).
  - Separar o teste do script de administrador do conjunto executado pelo Vitest ou padronizar seu executor.
  - Garantir comandos claros para testes unitários e E2E e documentar os requisitos do banco de teste.
  - Conclusão: os comandos de teste retornam sucesso quando suas suítes passam e falha quando ocorre um erro.

- [x] **Ampliar a cobertura de cenários críticos** — concluída em 12/11/2026 às 19:25 (America/Sao_Paulo).
  - Complementar testes unitários e E2E para autorização, ciclo de vida de usuários, quantidades, limites de datas e integridade no banco.
  - Priorizar comportamentos e regressões das tarefas anteriores, incluindo casos de erro.
  - Conclusão: as regras críticas possuem testes automatizados significativos, executáveis no fluxo de integração contínua.

- [x] **Revisar a inicialização e a documentação operacional** — concluída em 12/11/2026 às 19:25 (America/Sao_Paulo).
  - Avaliar a geração do arquivo Swagger na inicialização e evitar dependência de escrita no diretório da aplicação em produção.
  - Documentar variáveis de ambiente, execução de migrações, criação do primeiro administrador e comandos de verificação.
  - Conclusão: o backend inicia no ambiente previsto e o procedimento de operação pode ser reproduzido pela equipe.

> Embora os ajustes da suíte estejam listados com prioridade baixa como melhoria de manutenção, corrija qualquer falha de teste que bloqueie a validação de uma tarefa antes de considerá-la concluída.

Validação final em 12/11/2026 às 19:25 (America/Sao_Paulo): build, 76 testes unitários, 36 testes E2E em PostgreSQL isolado e 3 testes do script de administrador aprovados. A aplicação das migrações e a verificação de duplicatas no banco de destino continuam pendentes; consulte os avisos no README antes de executá-las.
