import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '@/infra/auth/current-user-decorator';
import type { UserPayload } from '@/infra/auth/jwt.strategy';

@Controller('/sessions')
@ApiTags('Authentication')
@ApiBearerAuth('access-token')
export class CurrentSessionController {
  @Get('me')
  handle(@CurrentUser() user: UserPayload) {
    return { id: user.sub, name: user.name, roles: user.roles };
  }
}
