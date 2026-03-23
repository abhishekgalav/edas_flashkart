import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor() {
    console.log('JWT SECRET:', process.env.JWT_SECRET);
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET || 'vOIlmzezunViPNyBUXm86O8hAIJPRuLkKJMs6Ae2bAmIvv0ReshfqJ2CeeS3MZhl',
    });
  }

  async validate(payload: any) {
    return {
      userId: payload.userId,
      name: payload.name,
      email: payload.email,
    };
  }
}