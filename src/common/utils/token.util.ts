import jwt from 'jsonwebtoken';

import { env } from '../../config';

export interface AccessTokenPayload {
  sub: string;
  email: string;
}

export const generateAccessToken = (payload: AccessTokenPayload): string =>
  jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: '7d'
  });
