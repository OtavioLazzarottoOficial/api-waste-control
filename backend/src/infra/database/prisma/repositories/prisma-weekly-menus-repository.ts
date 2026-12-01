import { Injectable } from '@nestjs/common';
import { WeeklyMenusRepository } from '@/domain/application/repositories/weekly-menus-repository';
import {
  WeeklyMenu,
  WeeklyMenuEntry,
} from '@/domain/enterprise/entities/weekly-menu';
import { PrismaService } from '../prisma.service';
import {
  PrismaWeeklyMenuMapper,
  weeklyMenuDetailsInclude,
} from '../mappers/prisma-weekly-menu-mapper';

@Injectable()
export class PrismaWeeklyMenusRepository implements WeeklyMenusRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    const menu = await this.prisma.weeklyMenu.findUnique({
      where: { id },
      include: weeklyMenuDetailsInclude,
    });
    return menu ? PrismaWeeklyMenuMapper.toDomain(menu) : null;
  }

  async findByWeekStart(weekStart: Date) {
    const menu = await this.prisma.weeklyMenu.findUnique({
      where: { weekStart },
    });
    return menu ? PrismaWeeklyMenuMapper.toDomain(menu) : null;
  }

  async findMany(page: number) {
    const menus = await this.prisma.weeklyMenu.findMany({
      orderBy: [{ weekStart: 'desc' }, { id: 'asc' }],
      take: 20,
      skip: (page - 1) * 20,
    });
    return menus.map(PrismaWeeklyMenuMapper.toDomain);
  }

  async create(menu: WeeklyMenu) {
    await this.prisma.weeklyMenu.create({
      data: PrismaWeeklyMenuMapper.toPrisma(menu),
    });
  }

  async save(menu: WeeklyMenu) {
    await this.prisma.weeklyMenu.update({
      where: { id: menu.id.toString() },
      data: { title: menu.title },
    });
  }

  async delete(menu: WeeklyMenu) {
    await this.prisma.weeklyMenu.delete({ where: { id: menu.id.toString() } });
  }

  async hasMeal(weeklyMenuId: string, mealId: string) {
    return (
      (await this.prisma.weeklyMenuEntry.count({
        where: { weeklyMenuId, mealId },
      })) > 0
    );
  }

  async addEntry(entry: WeeklyMenuEntry) {
    await this.prisma.weeklyMenuEntry.create({
      data: {
        id: entry.id.toString(),
        weeklyMenuId: entry.weeklyMenuId.toString(),
        mealId: entry.mealId.toString(),
        weekday: entry.weekday,
        createdAt: entry.createdAt,
      },
    });
  }

  async removeEntry(weeklyMenuId: string, entryId: string) {
    const { count } = await this.prisma.weeklyMenuEntry.deleteMany({
      where: { id: entryId, weeklyMenuId },
    });
    return count > 0;
  }
}
