import 'reflect-metadata';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from '@/domain/enterprise/entities/user';
import { GenerateWasteReportController } from '../http/controllers/generate-waste-report.controller';
import { ActivateUserController } from '../http/controllers/activate-user.controller';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());
  const context = (role?: Roles) => ({
    getHandler: () => GenerateWasteReportController.prototype.handle,
    getClass: () => GenerateWasteReportController,
    switchToHttp: () => ({ getRequest: () => ({ user: role ? { role } : undefined }) }),
  }) as unknown as ExecutionContext;

  it('allows an administrator to access the report', () => {
    expect(guard.canActivate(context(Roles.ADMIN))).toBe(true);
  });

  it('denies employees and requests without a user', () => {
    expect(guard.canActivate(context(Roles.EMPLOYEE))).toBe(false);
    expect(guard.canActivate(context())).toBe(false);
  });

  it('reserves account activation for administrators', () => {
    const ctx = (role: Roles) => ({
      ...context(role), getHandler: () => ActivateUserController.prototype.handle,
      getClass: () => ActivateUserController,
    }) as ExecutionContext;
    expect(guard.canActivate(ctx(Roles.ADMIN))).toBe(true);
    expect(guard.canActivate(ctx(Roles.EMPLOYEE))).toBe(false);
  });
});
