# meal-turns Specification

## Purpose

Define como os turnos de refeição armazenados no sistema são apresentados ao usuário, garantindo que almoço e jantar correspondam ao significado dos valores gravados.

## Requirements

### Requirement: Rótulos de turno coerentes com o valor armazenado
A interface SHALL exibir o turno `AFTERNOON` como "Almoço" e o turno `DINNER` como "Jantar" em todas as telas (refeições, detalhes, desperdício, dashboard, cardápios e relatórios), e os formulários MUST gravar o valor correspondente ao rótulo escolhido.

#### Scenario: Cadastrar refeição de almoço
- **WHEN** o usuário cadastra uma refeição escolhendo "Almoço"
- **THEN** a refeição é gravada com turno `AFTERNOON` e exibida como "Almoço" em todas as telas

#### Scenario: Exibir refeição de jantar
- **GIVEN** uma refeição gravada com turno `DINNER`
- **WHEN** ela aparece no dashboard ou na lista de desperdícios
- **THEN** o rótulo exibido é "Jantar"
