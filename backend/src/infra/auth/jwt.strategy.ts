import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import z from 'zod';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { EnvService } from '../env/env.service';
import { UsersRepository } from '@/domain/application/repositories/users-repository';

const tokenPayloadSchema = z.object({
  sub: z.uuid(),
  exp: z.number(),
  name: z.string().optional(),
  role: z.string().optional(),
  roles: z.string().optional(),
});

export type UserPayload = z.infer<typeof tokenPayloadSchema>;

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: EnvService, private readonly users: UsersRepository) {
    const publicKey = config.get('JWT_PUBLIC_KEY');

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: Buffer.from(publicKey, 'base64'),
      algorithms: ['RS256'],
    });
  }

  async validate(payload: UserPayload) {
    const parsed = tokenPayloadSchema.safeParse(payload);
    if (!parsed.success) throw new UnauthorizedException();
    const user = await this.users.findById(parsed.data.sub);
    if (!user || !user.active) throw new UnauthorizedException();
    return { ...parsed.data, role: user.roles, roles: user.roles, name: user.name };
  }
}
