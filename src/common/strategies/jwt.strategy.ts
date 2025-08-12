import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: process.env.JWT_SECRET || 'secretoforte123',
            ignoreExpiration: false,
        });
    }

    async validate(payload: any) {
        // o retorno vira req.user
        return { userId: payload.sub, email: payload.username, role: payload.role };
    }
}
