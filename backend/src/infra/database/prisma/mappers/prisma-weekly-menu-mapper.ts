import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  Weekday,
  WeeklyMenu,
  WeeklyMenuEntry,
} from '@/domain/enterprise/entities/weekly-menu';
import { Prisma, WeeklyMenu as PrismaWeeklyMenu } from '@prisma/client';
import { PrismaMealMapper } from './prisma-meal-mapper';

export const weeklyMenuDetailsInclude = {
  entries: {
    orderBy: [{ weekday: 'asc' }, { createdAt: 'asc' }],
    include: {
      meal: {
        include: {
          mealItems: { include: { food: { include: { category: true } } } },
        },
      },
    },
  },
} satisfies Prisma.WeeklyMenuInclude;

type PrismaWeeklyMenuDetails = Prisma.WeeklyMenuGetPayload<{
  include: typeof weeklyMenuDetailsInclude;
}>;

export class PrismaWeeklyMenuMapper {
  static toDomain(raw: PrismaWeeklyMenu | PrismaWeeklyMenuDetails): WeeklyMenu {
    const entries =
      'entries' in raw
        ? raw.entries.map((entry) =>
            WeeklyMenuEntry.create(
              {
                weeklyMenuId: new UniqueEntityID(entry.weeklyMenuId),
                mealId: new UniqueEntityID(entry.mealId),
                weekday: entry.weekday as Weekday,
                meal: PrismaMealMapper.toDomain(entry.meal),
                createdAt: entry.createdAt,
              },
              new UniqueEntityID(entry.id),
            ),
          )
        : [];
    return WeeklyMenu.create(
      {
        weekStart: raw.weekStart,
        title: raw.title,
        userId: new UniqueEntityID(raw.userId),
        entries,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(menu: WeeklyMenu): Prisma.WeeklyMenuUncheckedCreateInput {
    return {
      id: menu.id.toString(),
      weekStart: menu.weekStart,
      title: menu.title,
      userId: menu.userId.toString(),
      createdAt: menu.createdAt,
      updatedAt: menu.updatedAt,
    };
  }
}
