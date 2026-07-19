import { StatusCodes } from 'http-status-codes';
import { z } from 'zod';

import { AppError } from '../../common/exception';

export const registerInputSchema = z.object({
  userName: z.string().trim().min(2).max(50),
  email: z.email().transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password is too long')
});

export type RegisterInputDto = z.infer<typeof registerInputSchema>;

export const parseRegisterInput = (input: RegisterInputDto): RegisterInputDto => {
  const result = registerInputSchema.safeParse(input);

  if (!result.success) {
    throw new AppError(
      result.error.issues.map((issue) => issue.message).join(', '),
      StatusCodes.BAD_REQUEST,
      'VALIDATION_ERROR'
    );
  }

  return result.data;
};
