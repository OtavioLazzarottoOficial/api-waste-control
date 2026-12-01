import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { Weekday } from '@/domain/enterprise/entities/weekly-menu';
import {
  AddMealToWeeklyMenuUseCase,
  CreateWeeklyMenuUseCase,
  DeleteWeeklyMenuUseCase,
  EditWeeklyMenuUseCase,
  FetchWeeklyMenusUseCase,
  GetWeeklyMenuUseCase,
  RemoveMealFromWeeklyMenuUseCase,
} from '@/domain/application/use-cases/weekly-menu-use-cases';
import { WeeklyMenuAlreadyExistsError } from '@/domain/application/use-cases/errors/weekly-menu-already-exists-error';
import { MealAlreadyInMenuError } from '@/domain/application/use-cases/errors/meal-already-in-menu-error';
import { CurrentUser } from '@/infra/auth/current-user-decorator';
import type { UserPayload } from '@/infra/auth/jwt.strategy';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe';
import { WeeklyMenuPresenter } from '../presenters/weekly-menu-presenter';

const titleSchema = z.string().max(120).nullable().optional();
const createSchema = z.object({ weekStart: z.string(), title: titleSchema });
const editSchema = z.object({ title: titleSchema });
const entrySchema = z.object({
  mealId: z.uuid(),
  weekday: z.number().int().min(0).max(6),
});
const pageSchema = z.coerce.number().int().min(1).max(10000).default(1);

function toHttpError(error: Error): never {
  if (error instanceof ResourceNotFoundError)
    throw new NotFoundException(error.message);
  if (
    error instanceof WeeklyMenuAlreadyExistsError ||
    error instanceof MealAlreadyInMenuError
  ) {
    throw new ConflictException(error.message);
  }
  throw new BadRequestException(error.message);
}

@Controller('/weekly-menus')
@ApiTags('Weekly menus')
@ApiBearerAuth('access-token')
export class WeeklyMenusController {
  constructor(
    private readonly createMenu: CreateWeeklyMenuUseCase,
    private readonly fetchMenus: FetchWeeklyMenusUseCase,
    private readonly getMenu: GetWeeklyMenuUseCase,
    private readonly editMenu: EditWeeklyMenuUseCase,
    private readonly deleteMenu: DeleteWeeklyMenuUseCase,
    private readonly addMeal: AddMealToWeeklyMenuUseCase,
    private readonly removeMeal: RemoveMealFromWeeklyMenuUseCase,
  ) {}

  @Get()
  async list(@Query('page', new ZodValidationPipe(pageSchema)) page: number) {
    const menus = await this.fetchMenus.execute(page);
    return { weeklyMenus: menus.map(WeeklyMenuPresenter.summary) };
  }

  @Post()
  @HttpCode(201)
  async create(
    @Body(new ZodValidationPipe(createSchema))
    body: z.infer<typeof createSchema>,
    @CurrentUser() user: UserPayload,
  ) {
    const result = await this.createMenu.execute({
      weekStart: body.weekStart,
      title: body.title,
      userId: user.sub,
    });
    if (result.isLeft()) toHttpError(result.value);
    return { weeklyMenu: WeeklyMenuPresenter.summary(result.value.menu) };
  }

  @Get(':id')
  async show(@Param('id', ParseUUIDPipe) id: string) {
    const result = await this.getMenu.execute(id);
    if (result.isLeft()) toHttpError(result.value);
    return { weeklyMenu: WeeklyMenuPresenter.details(result.value.menu) };
  }

  @Put(':id')
  @HttpCode(204)
  async edit(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(editSchema)) body: z.infer<typeof editSchema>,
  ) {
    const result = await this.editMenu.execute(id, body.title ?? null);
    if (result.isLeft()) toHttpError(result.value);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const result = await this.deleteMenu.execute(id);
    if (result.isLeft()) toHttpError(result.value);
  }

  @Post(':id/entries')
  @HttpCode(201)
  async addEntry(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(entrySchema)) body: z.infer<typeof entrySchema>,
  ) {
    const result = await this.addMeal.execute({
      weeklyMenuId: id,
      mealId: body.mealId,
      weekday: body.weekday as Weekday,
    });
    if (result.isLeft()) toHttpError(result.value);
    return {
      entry: {
        id: result.value.entry.id.toString(),
        mealId: body.mealId,
        weekday: body.weekday,
      },
    };
  }

  @Delete(':id/entries/:entryId')
  @HttpCode(204)
  async removeEntry(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('entryId', ParseUUIDPipe) entryId: string,
  ) {
    const result = await this.removeMeal.execute(id, entryId);
    if (result.isLeft()) toHttpError(result.value);
  }
}
