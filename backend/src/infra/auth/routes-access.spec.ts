import 'reflect-metadata';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './public';
import { CreateCategoryController } from '../http/controllers/create-category.controller';
import { EditCategoryController } from '../http/controllers/edit-category.controller';
import { DeleteCategoryController } from '../http/controllers/delete-category.controller';
import { CreateFoodController } from '../http/controllers/create-food.controller';
import { EditFoodController } from '../http/controllers/edit-food.controller';
import { DeleteFoodController } from '../http/controllers/delete-food.controller';
import { FetchRecentCategoriesController } from '../http/controllers/fetch-recent-categories.controller';
import { FetchRecentFoodsController } from '../http/controllers/fetch-recent-foods.controller';
import { FetchRecentMealsController } from '../http/controllers/fetch-recent-meals.controller';

describe('Protected routes', () => {
  const reflector = new Reflector();
  it.each([
    CreateCategoryController, EditCategoryController, DeleteCategoryController,
    CreateFoodController, EditFoodController, DeleteFoodController,
    FetchRecentCategoriesController, FetchRecentFoodsController, FetchRecentMealsController,
  ])('requires authentication for %s', (controller) => {
    expect(reflector.getAllAndOverride(IS_PUBLIC_KEY, [controller.prototype.handle, controller])).not.toBe(true);
  });
});
