-- Até esta versão, o frontend gravava "Almoço" como DINNER e "Jantar" como AFTERNOON
-- (o contrário do gerador de PDF e do significado dos valores). O frontend passou a
-- usar AFTERNOON = Almoço e DINNER = Jantar; esta migração troca os valores já
-- gravados para que cada refeição continue com o turno que o usuário escolheu.
-- A troca é simétrica: executar o mesmo UPDATE novamente desfaz a alteração.
UPDATE "meals"
SET "turn" = CASE "turn"
  WHEN 'AFTERNOON'::"TurnsType" THEN 'DINNER'::"TurnsType"
  WHEN 'DINNER'::"TurnsType" THEN 'AFTERNOON'::"TurnsType"
END;
