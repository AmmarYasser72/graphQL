import { StatusCodes } from 'http-status-codes';

import { AppError } from '../../common/exception';
import { type AuthResult } from '../../common/interfaces';
import { toPublicUser } from '../../common/mappers';
import { generateAccessToken, hashPassword } from '../../common/utils';
import { userRepository } from '../../database';

import { parseRegisterInput, type RegisterInputDto } from './auth.dto';

class AuthService {
  constructor(private readonly users = userRepository) {}

  async register(input: RegisterInputDto): Promise<AuthResult> {
    const validatedInput = parseRegisterInput(input);

    const existingUser = await this.users.findByEmail(validatedInput.email);

    if (existingUser) {
      throw new AppError('Email already exists', StatusCodes.CONFLICT, 'EMAIL_ALREADY_EXISTS');
    }

    const hashedPassword = await hashPassword(validatedInput.password);
    const createdUser = await this.users.createUser({
      userName: validatedInput.userName,
      email: validatedInput.email,
      password: hashedPassword
    });

    const publicUser = toPublicUser(createdUser);

    return {
      token: generateAccessToken({
        sub: publicUser.id,
        email: publicUser.email
      }),
      user: publicUser
    };
  }
}

export const authService = new AuthService();
