# weekly-menu Specification

## Purpose

Permite cadastrar um cardápio semanal que associa refeições já cadastradas a dias específicos da semana, atendendo ao requisito RF20 do TCC e ao caso de uso "Gerar/Consultar cardápio".

## Requirements

### Requirement: Cadastro de cardápio semanal
O sistema SHALL permitir que um usuário autenticado ativo crie um cardápio semanal informando a data de início da semana (uma segunda-feira) e, opcionalmente, um título. MUST existir no máximo um cardápio por semana.

#### Scenario: Criar cardápio da semana
- **WHEN** o usuário cria um cardápio com início em 2026-12-07 (segunda-feira)
- **THEN** o cardápio é criado vazio para os dias de 07/12 a 13/12

#### Scenario: Data que não é segunda-feira
- **WHEN** o usuário informa 2026-12-09 como início
- **THEN** o sistema responde 400

#### Scenario: Semana duplicada
- **GIVEN** já existe cardápio para a semana de 2026-12-07
- **WHEN** o usuário cria outro para a mesma semana
- **THEN** o sistema responde 409

### Requirement: Associação de refeições aos dias da semana
O sistema SHALL permitir associar e desassociar refeições cadastradas a um dia (segunda a domingo) do cardápio. A refeição MUST ter a data igual à do dia escolhido, e a mesma refeição MUST aparecer no máximo uma vez no cardápio.

#### Scenario: Associar refeição ao dia
- **GIVEN** uma refeição de almoço em 2026-12-08
- **WHEN** o usuário a associa à terça-feira do cardápio da semana de 2026-12-07
- **THEN** a refeição aparece na terça-feira ao consultar o cardápio

#### Scenario: Data da refeição fora do dia
- **GIVEN** uma refeição em 2026-12-10
- **WHEN** o usuário tenta associá-la à terça-feira (2026-12-08)
- **THEN** o sistema responde 400

#### Scenario: Remover refeição do dia
- **WHEN** o usuário remove a associação
- **THEN** a refeição deixa de aparecer no cardápio e continua existindo no sistema

### Requirement: Consulta de cardápio semanal
O sistema SHALL listar os cardápios semanais e retornar um cardápio com os sete dias e, para cada dia, as refeições associadas com turno e alimentos servidos.

#### Scenario: Consultar cardápio
- **WHEN** o usuário consulta um cardápio existente
- **THEN** recebe os sete dias em ordem, cada um com suas refeições e alimentos

#### Scenario: Cardápio inexistente
- **WHEN** o usuário consulta um cardápio que não existe
- **THEN** o sistema responde 404

### Requirement: Edição e exclusão de cardápio semanal
O sistema SHALL permitir alterar o título e excluir um cardápio semanal. Excluir o cardápio MUST remover apenas as associações, nunca as refeições.

#### Scenario: Excluir cardápio
- **WHEN** o usuário exclui um cardápio com refeições associadas
- **THEN** o cardápio some e as refeições continuam cadastradas

### Requirement: Impressão do cardápio semanal
A tela de impressão de cardápio SHALL permitir escolher como origem uma refeição ou um cardápio semanal. Na origem semanal, MUST exibir e imprimir os dias com suas refeições (turno e alimentos), usando os mesmos estilos visuais e textos personalizáveis da impressão por refeição.

#### Scenario: Imprimir a semana
- **GIVEN** um cardápio semanal com refeições na segunda e na terça
- **WHEN** o usuário escolhe a origem "Cardápio semanal", seleciona essa semana e imprime
- **THEN** a prévia e a impressão mostram segunda e terça com o turno e os alimentos de cada refeição

#### Scenario: Abrir a impressão a partir do cardápio semanal
- **WHEN** o usuário clica em "Imprimir" na tela do cardápio semanal
- **THEN** a tela de impressão abre com a origem semanal e a semana já selecionadas

#### Scenario: Semana sem refeições
- **GIVEN** um cardápio semanal sem refeições associadas
- **WHEN** o usuário o seleciona na tela de impressão
- **THEN** a prévia informa que não há refeições e o botão de imprimir fica desabilitado
