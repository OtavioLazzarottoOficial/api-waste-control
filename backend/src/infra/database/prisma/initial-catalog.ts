import { PrismaClient } from '@prisma/client';

export const initialCatalog: Record<string, string[]> = {
  "Frutas": [
    "Abacate",
    "Abacaxi",
    "Banana",
    "Laranja",
    "Maçã",
    "Mamão",
    "Manga",
    "Melancia",
    "Melão",
    "Pera"
  ],
  "Vegetais e legumes": [
    "Abobrinha",
    "Berinjela",
    "Beterraba",
    "Cenoura",
    "Chuchu",
    "Pepino",
    "Pimentão",
    "Quiabo",
    "Tomate",
    "Abóbora"
  ],
  "Folhas e verduras": [
    "Alface",
    "Couve",
    "Espinafre",
    "Rúcula",
    "Agrião",
    "Acelga",
    "Repolho",
    "Almeirão",
    "Chicória",
    "Escarola"
  ],
  "Raízes e tubérculos": [
    "Batata inglesa",
    "Batata-doce",
    "Mandioca",
    "Mandioquinha",
    "Inhame",
    "Cará",
    "Rabanete",
    "Nabo",
    "Batata-baroa",
    "Jicama"
  ],
  "Cereais e grãos": [
    "Arroz branco",
    "Arroz integral",
    "Aveia",
    "Cevada",
    "Milho",
    "Quinoa",
    "Trigo",
    "Centeio",
    "Painço",
    "Arroz parboilizado"
  ],
  "Leguminosas": [
    "Feijão carioca",
    "Feijão preto",
    "Feijão branco",
    "Feijão fradinho",
    "Lentilha",
    "Grão-de-bico",
    "Ervilha",
    "Soja",
    "Fava",
    "Feijão vermelho"
  ],
  "Carnes bovinas": [
    "Acém",
    "Alcatra",
    "Coxão mole",
    "Coxão duro",
    "Patinho",
    "Músculo bovino",
    "Peito bovino",
    "Costela bovina",
    "Contra-filé",
    "Filé mignon"
  ],
  "Carnes suínas": [
    "Lombo suíno",
    "Pernil suíno",
    "Costela suína",
    "Bisteca suína",
    "Paleta suína",
    "Pancetta",
    "Filé mignon suíno",
    "Copa lombo",
    "Barriga suína",
    "Pé suíno"
  ],
  "Aves": [
    "Peito de frango",
    "Coxa de frango",
    "Sobrecoxa de frango",
    "Asa de frango",
    "Filé de frango",
    "Frango inteiro",
    "Peito de peru",
    "Coxa de peru",
    "Moela de frango",
    "Coração de frango"
  ],
  "Peixes e frutos do mar": [
    "Tilápia",
    "Sardinha",
    "Salmão",
    "Merluza",
    "Pescada",
    "Atum",
    "Bacalhau",
    "Camarão",
    "Lula",
    "Polvo"
  ],
  "Laticínios e ovos": [
    "Leite integral",
    "Leite desnatado",
    "Iogurte natural",
    "Queijo muçarela",
    "Queijo minas",
    "Queijo parmesão",
    "Ricota",
    "Manteiga",
    "Creme de leite",
    "Ovo de galinha"
  ],
  "Massas e farinhas": [
    "Macarrão espaguete",
    "Macarrão parafuso",
    "Macarrão penne",
    "Massa de lasanha",
    "Farinha de trigo",
    "Farinha de mandioca",
    "Farinha de milho",
    "Fubá",
    "Polvilho doce",
    "Tapioca"
  ],
  "Pães e panificados": [
    "Pão francês",
    "Pão de forma",
    "Pão integral",
    "Pão de queijo",
    "Bisnaguinha",
    "Pão sírio",
    "Pão de hambúrguer",
    "Pão de hot dog",
    "Torrada",
    "Biscoito água e sal"
  ],
  "Temperos e ervas": [
    "Alho",
    "Cebola",
    "Salsinha",
    "Cebolinha",
    "Coentro",
    "Manjericão",
    "Orégano",
    "Alecrim",
    "Louro",
    "Pimenta-do-reino"
  ],
  "Preparações prontas": [
    "Arroz temperado",
    "Feijão tropeiro",
    "Purê de batata",
    "Farofa",
    "Sopa de legumes",
    "Canja de galinha",
    "Lasanha à bolonhesa",
    "Estrogonofe de frango",
    "Salada de legumes",
    "Omelete"
  ]
};

export async function seedInitialCatalog(prisma: PrismaClient) {
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(73459108)`;
    const inserted = await tx.$executeRaw`
      INSERT INTO "initial_data_versions" ("name") VALUES ('catalog-v1')
      ON CONFLICT ("name") DO NOTHING
    `;
    if (inserted === 0) return;

    for (const [name, foods] of Object.entries(initialCatalog)) {
      await tx.category.createMany({ data: [{ name }], skipDuplicates: true });
      const category = await tx.category.findFirstOrThrow({ where: { name } });
      await tx.food.createMany({
        data: foods.map((food) => ({ name: food, categoryId: category.id })),
        skipDuplicates: true,
      });
    }
  }, { timeout: 30000 });
}
