# user-management Specification

## Purpose

Define o ciclo de vida das contas de usuário (criação, ativação, desativação e perfis de acesso) e o provisionamento de usuários por linha de comando, atendendo aos requisitos RF01 e RF03 do TCC.

## Requirements

### Requirement: Listagem de usuários para o administrador
O sistema SHALL permitir que um administrador ativo liste todos os usuários com nome, e-mail, perfil, situação (ativo/inativo) e data de criação, de forma paginada. Usuários sem perfil ADMIN MUST receber 403.

#### Scenario: Administrador lista usuários
- **WHEN** um administrador consulta `GET /accounts`
- **THEN** recebe a lista de usuários sem o hash de senha

#### Scenario: Funcionário tenta listar usuários
- **WHEN** um funcionário consulta `GET /accounts`
- **THEN** o sistema responde 403

### Requirement: Criação de usuário pelo administrador
O sistema SHALL permitir que um administrador crie um usuário informando nome, e-mail, senha e perfil (ADMIN ou EMPLOYEE). O usuário criado assim MUST nascer ativo. O cadastro público continua criando apenas funcionário inativo.

#### Scenario: Administrador cria outro administrador
- **WHEN** um administrador cria um usuário com perfil ADMIN
- **THEN** o usuário é criado ativo, com perfil ADMIN, e consegue autenticar

#### Scenario: E-mail já cadastrado
- **WHEN** o administrador cria um usuário com e-mail existente
- **THEN** o sistema responde 409

#### Scenario: Cadastro público não escolhe perfil
- **WHEN** alguém sem autenticação cria conta por `POST /accounts`
- **THEN** a conta é criada como EMPLOYEE e inativa

### Requirement: Desativação de usuário
O sistema SHALL permitir que um administrador desative um usuário. Um usuário desativado MUST ter o login recusado e os tokens já emitidos MUST deixar de ser aceitos na requisição seguinte.

#### Scenario: Desativar funcionário
- **GIVEN** um funcionário ativo autenticado
- **WHEN** um administrador o desativa
- **THEN** a próxima requisição do funcionário responde 401 e um novo login é recusado

#### Scenario: Reativar usuário
- **WHEN** um administrador ativa um usuário desativado
- **THEN** o usuário volta a conseguir autenticar

### Requirement: Alteração de perfil de acesso
O sistema SHALL permitir que um administrador altere o perfil de outro usuário entre ADMIN e EMPLOYEE, passando a valer na requisição seguinte desse usuário.

#### Scenario: Promover funcionário
- **WHEN** um administrador altera o perfil de um funcionário para ADMIN
- **THEN** esse usuário passa a acessar as rotas exclusivas de administrador

### Requirement: Proteção do último administrador
O sistema MUST recusar com 409 qualquer desativação ou rebaixamento que deixaria o sistema sem administrador ativo, e MUST recusar que um administrador desative ou rebaixe a própria conta.

#### Scenario: Administrador tenta se desativar
- **WHEN** um administrador tenta desativar a própria conta
- **THEN** o sistema responde 409 e a conta continua ativa

#### Scenario: Rebaixar o único administrador
- **GIVEN** um único administrador ativo
- **WHEN** outra operação tenta rebaixá-lo para EMPLOYEE
- **THEN** o sistema responde 409

### Requirement: Provisionamento de usuário por linha de comando
O projeto SHALL oferecer um comando que cria um usuário ativo (ADMIN ou EMPLOYEE) diretamente no banco configurado, sem exigir administrador existente, ou redefine a senha e reativa um usuário com o mesmo e-mail após confirmação explícita. A senha MUST ser armazenada com hash e nunca impressa.

#### Scenario: Banco vazio
- **GIVEN** um banco sem usuários
- **WHEN** o operador executa o comando informando nome, e-mail, senha e perfil ADMIN
- **THEN** o usuário é criado ativo e consegue autenticar no sistema

#### Scenario: E-mail existente
- **GIVEN** um usuário já cadastrado com o e-mail informado
- **WHEN** o operador executa o comando e confirma a redefinição
- **THEN** a senha é substituída, a conta é ativada e o perfil passa ao informado

#### Scenario: Execução não interativa
- **WHEN** o comando é executado com os dados em variáveis de ambiente e a confirmação explícita
- **THEN** o usuário é criado sem perguntas no terminal

#### Scenario: Dados inválidos
- **WHEN** a senha tem menos de 8 caracteres ou o e-mail é inválido
- **THEN** o comando termina com erro e nada é gravado
