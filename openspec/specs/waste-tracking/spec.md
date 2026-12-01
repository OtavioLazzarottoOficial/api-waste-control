# waste-tracking Specification

## Purpose

Garante que o registro, a edição e a exclusão de desperdícios mantenham coerente o saldo de quantidade consumida de cada item de refeição, para que o dashboard e os relatórios reflitam os dados reais.

## Requirements

### Requirement: Registro de desperdício limitado ao saldo do item
O sistema SHALL registrar um desperdício somente quando a quantidade informada for menor ou igual à quantidade consumida atual do item da refeição, reduzindo essa quantidade consumida no mesmo valor. A regra MUST valer para todos os endpoints que criam desperdício.

#### Scenario: Registro dentro do saldo
- **GIVEN** um item servido com 5000 g e consumido 5000 g
- **WHEN** o usuário registra 1200 g de desperdício por "sobra"
- **THEN** o desperdício é criado e o consumido do item passa a 3800 g

#### Scenario: Registro acima do saldo
- **GIVEN** um item com consumido de 500 g
- **WHEN** o usuário tenta registrar 800 g de desperdício
- **THEN** o sistema responde 409 e nenhum dado é alterado

#### Scenario: Endpoint legado aplica a mesma regra
- **WHEN** um cliente cria desperdício por `POST /wastes`
- **THEN** o consumido do item é reduzido exatamente como em `POST /wastes/record`

### Requirement: Exclusão de desperdício devolve a quantidade
Ao excluir um desperdício, o sistema SHALL somar a quantidade dele de volta à quantidade consumida do item da refeição, na mesma operação atômica.

#### Scenario: Excluir desperdício restaura o consumido
- **GIVEN** um item com consumido 3800 g e um desperdício de 1200 g
- **WHEN** o usuário exclui esse desperdício
- **THEN** o desperdício deixa de existir e o consumido do item volta a 5000 g

#### Scenario: Desperdício inexistente
- **WHEN** o usuário exclui um desperdício que não existe
- **THEN** o sistema responde 404 e nenhum item é alterado

### Requirement: Edição de quantidade ajusta o saldo pela diferença
Ao editar a quantidade de um desperdício, o sistema SHALL ajustar a quantidade consumida do item pela diferença entre a quantidade nova e a antiga, recusando a edição quando o aumento exceder o consumido disponível.

#### Scenario: Aumentar a quantidade dentro do saldo
- **GIVEN** um desperdício de 1200 g e o item com consumido 3800 g
- **WHEN** o usuário altera o desperdício para 1500 g
- **THEN** o desperdício passa a 1500 g e o consumido do item passa a 3500 g

#### Scenario: Diminuir a quantidade
- **GIVEN** um desperdício de 1200 g e o item com consumido 3800 g
- **WHEN** o usuário altera o desperdício para 1000 g
- **THEN** o consumido do item passa a 4000 g

#### Scenario: Aumento acima do saldo
- **GIVEN** um desperdício de 1200 g e o item com consumido 100 g
- **WHEN** o usuário altera o desperdício para 1500 g
- **THEN** o sistema responde 409 e nem o desperdício nem o item são alterados

#### Scenario: Alterar apenas o motivo
- **WHEN** o usuário altera somente o motivo do desperdício
- **THEN** o motivo é atualizado e o consumido do item não muda

### Requirement: Desperdício não muda de item
O sistema SHALL recusar a edição que tente associar um desperdício existente a outro item de refeição.

#### Scenario: Tentativa de trocar o item
- **WHEN** o usuário envia uma edição com `mealItemId` diferente do item atual
- **THEN** o sistema responde 400 e o desperdício não é alterado
