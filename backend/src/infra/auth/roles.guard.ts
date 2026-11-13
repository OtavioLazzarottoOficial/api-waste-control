import { CanActivate, ExecutionContext, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from '@/domain/enterprise/entities/user';
import { UserPayload } from './jwt.strategy';

export const ROLES_KEY = 'requiredRoles';
export const RequireRoles = (...roles: Roles[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Roles[]>(ROLES_KEY, [
      context.getHandler(), context.getClass(),
    ]);
    if (!roles?.length) return true;
    const user = context.switchToHttp().getRequest<{ user?: UserPayload }>().user;
    return !!user && roles.some((role) => user.role === role || user.roles === role);
  }
}
